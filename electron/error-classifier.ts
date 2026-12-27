import type { Classification, WafEvidence } from '../src/types';

type HeaderMap = Record<string, string | string[]> | undefined;

export function getHeader(headers: HeaderMap, name: string): string | undefined {
  if (!headers) return undefined;
  const wanted = name.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === wanted) return Array.isArray(value) ? value[0] : value;
  }
  return undefined;
}

/**
 * AWS WAF answers a Challenge action with 202 and a CAPTCHA action with 405, both
 * carrying `x-amzn-waf-action`. A bare 202 or 405 is not treated as WAF evidence.
 */
export function detectWaf(status: number, headers: HeaderMap): WafEvidence | undefined {
  const action = getHeader(headers, 'x-amzn-waf-action')?.trim().toLowerCase();
  if (status === 202 && action === 'challenge') return 'challenge';
  if (status === 405 && action === 'captcha') return 'captcha';
  return undefined;
}

/** Hosts serving the AWS WAF challenge/CAPTCHA JavaScript integration. */
export function isWafSdkHost(host: string): boolean {
  return host === 'awswaf.com' || host.endsWith('.awswaf.com');
}

export function classifyStatus(status: number, headers?: HeaderMap): Classification {
  const waf = detectWaf(status, headers);
  if (waf === 'challenge') return 'BROWSER_VERIFICATION';
  if (waf === 'captcha') return 'HUMAN_VERIFICATION';
  if (status >= 200 && status < 300) return 'SUCCESS';
  if (status >= 300 && status < 400) return 'REDIRECT';
  switch (status) {
    case 401:
      return 'AUTH_ISSUE';
    case 403:
      return 'ACCESS_RESTRICTED';
    case 429:
      return 'RATE_LIMITED';
    case 500:
      return 'SERVER_ERROR';
    case 502:
      return 'GATEWAY_ERROR';
    case 503:
      return 'SERVICE_UNAVAILABLE';
    case 504:
      return 'GATEWAY_TIMEOUT';
  }
  if (status >= 400 && status < 500) return 'CLIENT_ERROR';
  if (status >= 500) return 'SERVER_ERROR';
  return 'OTHER';
}

const NETWORK_ERRORS = new Set([
  'net::ERR_INTERNET_DISCONNECTED',
  'net::ERR_NETWORK_CHANGED',
  'net::ERR_NAME_NOT_RESOLVED',
  'net::ERR_NAME_RESOLUTION_FAILED',
  'net::ERR_ADDRESS_UNREACHABLE',
  'net::ERR_CONNECTION_REFUSED',
  'net::ERR_CONNECTION_RESET',
  'net::ERR_CONNECTION_CLOSED',
  'net::ERR_CONNECTION_FAILED',
  'net::ERR_PROXY_CONNECTION_FAILED',
  'ECONNREFUSED',
  'ENOTFOUND',
  'ECONNRESET',
]);

const TIMEOUT_ERRORS = new Set(['net::ERR_TIMED_OUT', 'net::ERR_CONNECTION_TIMED_OUT', 'ETIMEDOUT']);

export function classifyNetError(error: string): Classification {
  if (error === 'net::ERR_ABORTED' || error === 'net::ERR_BLOCKED_BY_CLIENT') return 'CANCELLED';
  if (NETWORK_ERRORS.has(error)) return 'NETWORK_UNAVAILABLE';
  if (TIMEOUT_ERRORS.has(error)) return 'TIMEOUT';
  return 'OTHER';
}

export function isFailure(classification: Classification): boolean {
  return ![
    'SUCCESS',
    'REDIRECT',
    'PENDING',
    'CANCELLED',
    'BROWSER_VERIFICATION',
    'HUMAN_VERIFICATION',
  ].includes(classification);
}

/** Chromium load-failure codes (negative net error numbers) mapped to user-facing kinds. */
export function classifyLoadFailure(code: number): 'offline' | 'timeout' | 'dns' | 'certificate' | 'other' {
  if (code === -106 || code === -21 || code === -109 || code === -102 || code === -101) return 'offline';
  if (code === -7 || code === -118) return 'timeout';
  if (code === -105 || code === -137) return 'dns';
  if (code <= -200 && code > -300) return 'certificate';
  return 'other';
}
