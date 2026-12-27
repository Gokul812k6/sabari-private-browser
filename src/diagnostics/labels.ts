import type { Classification, LoadLevel } from '../types';

type Tone = 'success' | 'info' | 'warning' | 'error' | 'default';

export const CLASSIFICATION_INFO: Record<Classification, { label: string; tone: Tone }> = {
  SUCCESS: { label: 'OK', tone: 'success' },
  REDIRECT: { label: 'Redirect', tone: 'info' },
  BROWSER_VERIFICATION: { label: 'Browser check', tone: 'warning' },
  HUMAN_VERIFICATION: { label: 'Puzzle needed', tone: 'warning' },
  AUTH_ISSUE: { label: 'Sign-in needed', tone: 'warning' },
  ACCESS_RESTRICTED: { label: 'Access restricted', tone: 'error' },
  RATE_LIMITED: { label: 'Too many requests', tone: 'warning' },
  SERVER_ERROR: { label: 'Server error', tone: 'error' },
  GATEWAY_ERROR: { label: 'Gateway error', tone: 'error' },
  SERVICE_UNAVAILABLE: { label: 'Service busy', tone: 'error' },
  GATEWAY_TIMEOUT: { label: 'Gateway timeout', tone: 'error' },
  CLIENT_ERROR: { label: 'Request error', tone: 'warning' },
  PENDING: { label: 'Waiting', tone: 'default' },
  NETWORK_UNAVAILABLE: { label: 'No network', tone: 'error' },
  TIMEOUT: { label: 'Timed out', tone: 'error' },
  CANCELLED: { label: 'Cancelled', tone: 'default' },
  OTHER: { label: 'Other', tone: 'default' },
};

export const LOAD_LEVEL_COLOR: Record<LoadLevel, string> = {
  IDLE: 'text.disabled',
  NORMAL: 'success.main',
  WAITING: 'info.main',
  SLOW: 'warning.main',
  EXTENDED: 'error.main',
  GATEWAY_TIMEOUT: 'error.main',
};

export function formatMs(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return '—';
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;
}
