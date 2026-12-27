import { checkNavigation, isOfficialHost, isPaymentHost } from '../shared/electron/security';
import type { BrowserErrorKind } from '../shared/src/types';

export type LinkDecision = 'load' | 'external' | 'block';

const APP_SCHEMES = /^(upi|tel|mailto|phonepe|paytmmp|tez|gpay|bhim|credpay):/i;

/**
 * Pages may move between any HTTPS sites (bank pages, payment gateways); plain HTTP and
 * unknown schemes are blocked. UPI and phone links are handed to the phone's own apps.
 */
export function decideLink(url: string): LinkDecision {
  if (/^(about:blank|about:srcdoc|blob:|data:)/i.test(url)) return 'load';
  if (/^https:/i.test(url)) return checkNavigation(url, { typed: false, devOrigins: [] }).allow ? 'load' : 'block';
  if (APP_SCHEMES.test(url) || /^intent:/i.test(url)) return 'external';
  return 'block';
}

/** Turns an Android "intent://" payment link into the plain app link it describes (for example upi://pay?...). */
export function intentToAppUrl(url: string): string | null {
  const match = /^intent:\/\/([^#]*)#Intent;(.*)end;?$/i.exec(url);
  if (!match) return APP_SCHEMES.test(url) ? url : null;
  const scheme = /(?:^|;)scheme=([a-z][a-z0-9+.-]*)/i.exec(match[2])?.[1];
  if (!scheme || !APP_SCHEMES.test(`${scheme}:`)) return null;
  return `${scheme}://${match[1]}`;
}

export type SiteKind = 'official' | 'payment' | 'other';

export function siteKind(url: string): SiteKind {
  try {
    const host = new URL(url).hostname;
    if (isOfficialHost(host)) return 'official';
    if (isPaymentHost(host)) return 'payment';
  } catch {
    return 'other';
  }
  return 'other';
}

export type PageIssue = 'human' | 'signIn' | 'refused' | 'busy' | 'gatewayTimeout';

/**
 * Only the status code is visible to the app. AWS WAF shows its picture puzzle with 405, so
 * a 405 on the official site is explained as a human check; the person solves it on the page.
 */
export function pageIssueFromStatus(status: number, official: boolean): PageIssue | null {
  if (status === 405 && official) return 'human';
  if (status === 401) return 'signIn';
  if (status === 403) return 'refused';
  if (status === 504) return 'gatewayTimeout';
  if (status === 429 || status === 500 || status === 502 || status === 503) return 'busy';
  return null;
}

/** Android WebView error codes (WebViewClient.ERROR_*). */
export function errorKindFromCode(code: number): BrowserErrorKind {
  if (code === -2 || code === -6 || code === -7) return 'offline';
  if (code === -8) return 'timeout';
  if (code === -11) return 'certificate';
  return 'other';
}
