import type { Classification, DiagnosticsSummary, NetworkEvent } from '../src/types';

export const MAX_EVENTS = 500;

const FAILURE_CLASSES: Classification[] = [
  'AUTH_ISSUE',
  'ACCESS_RESTRICTED',
  'RATE_LIMITED',
  'SERVER_ERROR',
  'GATEWAY_ERROR',
  'SERVICE_UNAVAILABLE',
  'GATEWAY_TIMEOUT',
  'CLIENT_ERROR',
  'NETWORK_UNAVAILABLE',
  'TIMEOUT',
];

/** Bounded in-memory log of already-sanitized network events. Nothing is written to disk. */
export class DiagnosticsLog {
  private events: NetworkEvent[] = [];
  private verification: DiagnosticsSummary['verification'] = { required: 'none', at: null };
  private lastMainFrame: DiagnosticsSummary['lastMainFrame'] = null;
  private online = true;

  constructor(private readonly max = MAX_EVENTS) {}

  upsert(event: NetworkEvent): void {
    const index = this.events.findIndex((e) => e.id === event.id);
    if (index >= 0) this.events[index] = event;
    else {
      this.events.push(event);
      if (this.events.length > this.max) this.events.splice(0, this.events.length - this.max);
    }
  }

  setVerification(required: DiagnosticsSummary['verification']['required'], at = Date.now()): void {
    this.verification = { required, at: required === 'none' ? this.verification.at : at };
  }

  setMainFrame(status: number | null, classification: Classification, at = Date.now()): void {
    this.lastMainFrame = { status, classification, at };
  }

  setOnline(online: boolean): void {
    this.online = online;
  }

  recent(limit = 100): NetworkEvent[] {
    return this.events.slice(-limit).reverse();
  }

  clear(): void {
    this.events = [];
    this.verification = { required: 'none', at: null };
    this.lastMainFrame = null;
  }

  summary(): DiagnosticsSummary {
    const byClassification: DiagnosticsSummary['byClassification'] = {};
    const durations: number[] = [];
    let pending = 0;
    let succeeded = 0;
    let failed = 0;
    let verificationEvents = 0;
    for (const event of this.events) {
      byClassification[event.classification] = (byClassification[event.classification] ?? 0) + 1;
      if (event.classification === 'PENDING') pending += 1;
      else if (event.classification === 'SUCCESS' || event.classification === 'REDIRECT') succeeded += 1;
      if (FAILURE_CLASSES.includes(event.classification)) failed += 1;
      if (event.wafEvidence === 'challenge' || event.wafEvidence === 'captcha') verificationEvents += 1;
      if (event.durationMs !== null) durations.push(event.durationMs);
    }
    return {
      total: this.events.length,
      pending,
      succeeded,
      failed,
      verificationEvents,
      averageMs: durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : null,
      slowestMs: durations.length ? Math.max(...durations) : null,
      byClassification,
      verification: this.verification,
      lastMainFrame: this.lastMainFrame,
      online: this.online,
    };
  }

  exportSanitized(appVersion: string): string {
    return JSON.stringify(
      {
        app: 'Sabari Private Browser',
        version: appVersion,
        exportedAt: new Date().toISOString(),
        note: 'Contains only host, path shape, status, timing and classification. No cookies, headers, bodies or query values.',
        summary: this.summary(),
        events: this.events,
      },
      null,
      2,
    );
  }
}
