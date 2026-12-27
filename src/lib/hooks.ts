import { useEffect, useRef, useState } from 'react';
import type { LoadLevel } from '../types';
import { loadLevel } from '../types/loading';
import type { StringKey } from '../i18n/strings';
import { useApp } from './app-state';

export function useLoadLevel(): { level: LoadLevel; elapsedMs: number | null } {
  const { status, summary } = useApp();
  const [now, setNow] = useState(() => Date.now());
  const loading = Boolean(status?.isLoading && status.loadStartedAt);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [loading]);

  const elapsedMs = loading && status?.loadStartedAt ? Math.max(0, now - status.loadStartedAt) : null;
  return { level: loadLevel(elapsedMs, summary?.lastMainFrame?.status), elapsedMs };
}

/** In simple mode, resting the pointer on a control reads its label aloud. */
export function useHoverSpeech(key: StringKey) {
  const { preferences, say } = useApp();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  if (!preferences.simpleMode || !preferences.voice) return {};
  return {
    onMouseEnter: () => {
      timer.current = setTimeout(() => say(key), 700);
    },
    onMouseLeave: () => {
      if (timer.current) clearTimeout(timer.current);
    },
  };
}
