import type { Session } from 'electron';
import type { NetworkEvent } from '../src/types';
import type { DiagnosticsLog } from '../storage/diagnostics';
import { classifyNetError, classifyStatus, detectWaf, isWafSdkHost } from './error-classifier';
import { isOfficialHost, sanitizeUrl } from './security';

const URL_FILTER = { urls: ['http://*/*', 'https://*/*'] };
const MAX_PENDING = 1000;

export interface MonitorCallbacks {
  onChange(): void;
  onVerification(kind: 'browser' | 'human'): void;
  onMainFrame(event: NetworkEvent): void;
}

/**
 * Passive observer: only listeners that cannot alter or block requests are used
 * (onSendHeaders, onResponseStarted, onCompleted, onErrorOccurred). Headers are
 * inspected in memory for the WAF action header and never stored.
 */
export class NetworkMonitor {
  private readonly pending = new Map<number, NetworkEvent>();
  private sequence = 0;

  constructor(
    private readonly log: DiagnosticsLog,
    private readonly callbacks: MonitorCallbacks,
  ) {}

  attach(session: Session): void {
    const web = session.webRequest;

    web.onSendHeaders(URL_FILTER, (details) => {
      const { host, path } = sanitizeUrl(details.url);
      const event: NetworkEvent = {
        id: ++this.sequence,
        host,
        path,
        method: details.method,
        resourceType: details.resourceType,
        status: null,
        classification: 'PENDING',
        startedAt: Date.now(),
        durationMs: null,
        official: isOfficialHost(host),
        wafEvidence: isWafSdkHost(host) ? 'sdk' : undefined,
      };
      if (this.pending.size >= MAX_PENDING) {
        const oldest = this.pending.keys().next().value;
        if (oldest !== undefined) this.pending.delete(oldest);
      }
      this.pending.set(details.id, event);
      this.log.upsert(event);
      this.callbacks.onChange();
    });

    web.onResponseStarted(URL_FILTER, (details) => {
      const event = this.pending.get(details.id);
      if (!event) return;
      const waf = detectWaf(details.statusCode, details.responseHeaders);
      event.status = details.statusCode;
      event.classification = classifyStatus(details.statusCode, details.responseHeaders);
      if (waf) {
        event.wafEvidence = waf;
        this.log.setVerification(waf === 'captcha' ? 'human' : 'browser');
        this.callbacks.onVerification(waf === 'captcha' ? 'human' : 'browser');
      }
    });

    web.onCompleted(URL_FILTER, (details) => {
      const event = this.pending.get(details.id);
      if (!event) return;
      this.pending.delete(details.id);
      event.status = details.statusCode;
      if (event.classification === 'PENDING') event.classification = classifyStatus(details.statusCode);
      event.durationMs = Date.now() - event.startedAt;
      this.log.upsert({ ...event });
      this.log.setOnline(true);
      if (details.resourceType === 'mainFrame') {
        this.log.setMainFrame(event.status, event.classification);
        if (!event.wafEvidence || event.wafEvidence === 'sdk') this.clearVerificationIfResolved(event);
        this.callbacks.onMainFrame(event);
      }
      this.callbacks.onChange();
    });

    web.onErrorOccurred(URL_FILTER, (details) => {
      const event = this.pending.get(details.id);
      if (!event) return;
      this.pending.delete(details.id);
      event.classification = classifyNetError(details.error);
      event.error = details.error;
      event.durationMs = Date.now() - event.startedAt;
      this.log.upsert({ ...event });
      if (event.classification === 'NETWORK_UNAVAILABLE') this.log.setOnline(false);
      if (details.resourceType === 'mainFrame' && event.classification !== 'CANCELLED') {
        this.log.setMainFrame(null, event.classification);
        this.callbacks.onMainFrame(event);
      }
      this.callbacks.onChange();
    });
  }

  private clearVerificationIfResolved(event: NetworkEvent): void {
    if (event.official && event.classification === 'SUCCESS') this.log.setVerification('none');
  }

  pendingCount(): number {
    return this.pending.size;
  }
}
