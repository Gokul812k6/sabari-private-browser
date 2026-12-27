import { checkNavigation, isOfficialHost, isPaymentHost } from '../shared/electron/security';
import type { BrowserErrorKind } from '../shared/src/types';

export type LinkDecision = 'load' | 'external' | 'block';

const APP_SCHEMES = /^(upi|tel|mailto|phonepe|paytmmp|tez|gpay|bhim|credpay):/i;

/**
 * Only the official site is browsed. The official site may hand over to a payment gateway, and
 * once on a payment page the bank's own secure pages (OTP, 3-D Secure) are allowed so payment can
 * finish. Embedded frames may use any HTTPS page because the site's security checks run in them.
 * Everything else, plain HTTP and unknown schemes are blocked; UPI links open the phone's apps.
 */
export function decideLink(url: string, topFrame: boolean, current: SiteKind): LinkDecision {
  if (/^(about:blank|about:srcdoc|blob:|data:)/i.test(url)) return 'load';
  if (APP_SCHEMES.test(url) || /^intent:/i.test(url)) return 'external';
  if (!/^https:/i.test(url)) return 'block';
  if (!checkNavigation(url, { typed: false, devOrigins: [] }).allow) return 'block';
  if (!topFrame) return 'load';
  const target = siteKind(url);
  if (target !== 'other') return 'load';
  return current === 'official' ? 'block' : 'load';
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

export type PageIssue = 'human' | 'signIn' | 'refused' | 'badRequest' | 'busy' | 'gatewayTimeout';

/**
 * Only the status code is visible to the app. AWS WAF shows its picture puzzle with 405, so
 * a 405 on the official site is explained as a human check; the person solves it on the page.
 */
export function pageIssueFromStatus(status: number, official: boolean): PageIssue | null {
  if (status === 405 && official) return 'human';
  if (status === 400) return 'badRequest';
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
