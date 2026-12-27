export const OFFICIAL_HOST = 'sabarimalaonline.org';
export const OFFICIAL_HOME = 'https://sabarimalaonline.org/';

/** Payment gateways the official site may hand off to; typed navigation is allowed to these. */
export const PAYMENT_HOST_SUFFIXES = [
  'billdesk.com',
  'payu.in',
  'razorpay.com',
  'ccavenue.com',
  'paytm.com',
  'paytm.in',
  'phonepe.com',
  'cashfree.com',
  'sbi.co.in',
  'onlinesbi.sbi',
  'sbiepay.sbi',
  'npci.org.in',
];

function hostMatches(host: string, suffix: string): boolean {
  return host === suffix || host.endsWith(`.${suffix}`);
}

export function isOfficialHost(host: string): boolean {
  return hostMatches(host.toLowerCase(), OFFICIAL_HOST);
}

export function isPaymentHost(host: string): boolean {
  const lower = host.toLowerCase();
  return PAYMENT_HOST_SUFFIXES.some((suffix) => hostMatches(lower, suffix));
}

function parse(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

export function isDevOrigin(url: URL, devOrigins: string[]): boolean {
  return devOrigins.includes(url.origin);
}

export type NavigationDecision =
  | { allow: true; kind: 'official' | 'payment' | 'other-https' | 'dev' }
  | { allow: false; kind: 'insecure' | 'invalid' | 'not-allowed' };

/**
 * Page-initiated navigation (links, redirects, bank 3-D Secure pages) may go to any
 * HTTPS host; the address bar shows when the page is outside the official site.
 * Typed addresses are limited to the official site and known payment gateways.
 */
export function checkNavigation(
  rawUrl: string,
  options: { typed: boolean; devOrigins: string[] },
): NavigationDecision {
  const url = parse(rawUrl.trim());
  if (!url) return { allow: false, kind: 'invalid' };
  if (isDevOrigin(url, options.devOrigins)) return { allow: true, kind: 'dev' };
  if (url.protocol !== 'https:') return { allow: false, kind: 'insecure' };
  if (url.username || url.password) return { allow: false, kind: 'invalid' };
  if (isOfficialHost(url.hostname)) return { allow: true, kind: 'official' };
  if (isPaymentHost(url.hostname)) return { allow: true, kind: 'payment' };
  if (options.typed) return { allow: false, kind: 'not-allowed' };
  return { allow: true, kind: 'other-https' };
}

/** Turns "sabarimalaonline.org/login" style input into a full official URL. */
export function normalizeTypedAddress(input: string): string {
  const value = input.trim();
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return value;
  return `https://${value}`;
}

const SENSITIVE_SEGMENT = [
  /^\d{4,}$/,
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  /^[A-Za-z0-9_\-.~%+=]{20,}$/,
  /@/,
];

/** Keeps host and path shape only: no query, fragment, credentials or ID-like segments. */
export function sanitizeUrl(rawUrl: string): { host: string; path: string } {
  const url = parse(rawUrl);
  if (!url) return { host: 'invalid', path: '' };
  const segments = url.pathname
    .split('/')
    .map((segment) => (SENSITIVE_SEGMENT.some((pattern) => pattern.test(segment)) ? ':id' : segment));
  const path = segments.join('/').slice(0, 160) || '/';
  return { host: url.hostname, path: url.search ? `${path}?…` : path };
}

const BLOCKED_EXTENSIONS = new Set([
  'exe', 'msi', 'bat', 'cmd', 'com', 'scr', 'ps1', 'vbs', 'vbe', 'js', 'jse', 'wsf', 'wsh',
  'hta', 'lnk', 'dll', 'jar', 'reg', 'cpl', 'msc', 'pif', 'appx', 'msix', 'iso', 'img',
]);
const RESERVED_NAMES = /^(con|prn|aux|nul|com\d|lpt\d)$/i;

/** Returns a safe base file name for a download, or null when the file type is not allowed. */
export function safeDownloadName(rawName: string): string | null {
  const base = rawName.split(/[\\/]/).pop() ?? '';
  // eslint-disable-next-line no-control-regex
  let name = base.replace(/[\u0000-\u001f<>:"|?*]/g, '_').replace(/^[.\s]+|[.\s]+$/g, '');
  if (!name) name = 'download';
  const dot = name.lastIndexOf('.');
  const stem = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
  if (BLOCKED_EXTENSIONS.has(ext)) return null;
  if (RESERVED_NAMES.test(stem)) name = `_${name}`;
  return name.slice(0, 150);
}

export const OPENABLE_EXTENSIONS = new Set(['pdf', 'png', 'jpg', 'jpeg']);

/** Permissions the official site may use; everything else is denied. */
export const ALLOWED_PERMISSIONS = new Set(['fullscreen', 'clipboard-sanitized-write']);

export function isAllowedPermission(permission: string): boolean {
  return ALLOWED_PERMISSIONS.has(permission);
}

/** True only for the app's own UI document (dev server or packaged file). */
export function isTrustedAppUrl(rawUrl: string, appUrl: string): boolean {
  const url = parse(rawUrl);
  const app = parse(appUrl);
  if (!url || !app) return false;
  if (app.protocol === 'file:') return url.protocol === 'file:' && url.pathname === app.pathname;
  return url.origin === app.origin;
}
