import type { LoadLevel } from './index';

/** Local diagnostic thresholds only; these are not the server's own timeout settings. */
export const LOAD_THRESHOLDS = { waiting: 3000, slow: 10000, extended: 20000 } as const;

export function loadLevel(elapsedMs: number | null, lastMainFrameStatus?: number | null): LoadLevel {
  if (lastMainFrameStatus === 504) return 'GATEWAY_TIMEOUT';
  if (elapsedMs === null) return 'IDLE';
  if (elapsedMs < LOAD_THRESHOLDS.waiting) return 'NORMAL';
  if (elapsedMs < LOAD_THRESHOLDS.slow) return 'WAITING';
  if (elapsedMs < LOAD_THRESHOLDS.extended) return 'SLOW';
  return 'EXTENDED';
}
