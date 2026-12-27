import { z } from 'zod';
import { OFFICIAL_HOME, checkNavigation, normalizeTypedAddress } from '../../electron/security';
import { BookingStore, MAX_REMINDERS, ReminderStore } from '../../storage/booking';
import { DEFAULT_PREFERENCES, PreferencesStore } from '../../storage/preferences';
import type { ValueStore } from '../../storage/value-store';
import type { BrowserStatus, DiagnosticsSummary, SabariApi, SabariEvents } from '../types';
import { DEFAULT_BOOKING } from '../types/booking';
import { bookingDataSchema, preferencesSchema, reminderSchema } from '../types/schemas';

const REMINDER_CHECK_MS = 30_000;

function localStore<T>(key: string, schema: z.ZodType<T>, defaults: T): ValueStore<T> {
  const storageKey = `sabari:${key}`;
  let value = defaults;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const json: unknown = JSON.parse(raw);
      const merged = json && typeof json === 'object' && !Array.isArray(json) && !Array.isArray(defaults) ? { ...defaults, ...json } : json;
      const parsed = schema.safeParse(merged);
      if (parsed.success) value = parsed.data;
    }
  } catch {
    value = defaults;
  }
  return {
    get: () => value,
    set(next) {
      value = schema.parse(next);
      localStorage.setItem(storageKey, JSON.stringify(value));
      return value;
    },
  };
}

type Listener = (payload: never) => void;

/** Same features as the desktop app, minus what a web page cannot do: embed or watch the official site. */
export function createWebApi(): SabariApi {
  const preferences = new PreferencesStore(localStore('preferences', preferencesSchema, DEFAULT_PREFERENCES));
  const booking = new BookingStore(localStore('booking', bookingDataSchema, DEFAULT_BOOKING));
  const reminders = new ReminderStore(localStore('reminders', z.array(reminderSchema).max(MAX_REMINDERS), []));
  const listeners = new Map<keyof SabariEvents, Set<Listener>>();
  const emit = <K extends keyof SabariEvents>(event: K, payload: SabariEvents[K]) =>
    listeners.get(event)?.forEach((listener) => (listener as (p: SabariEvents[K]) => void)(payload));

  const status = (): BrowserStatus => ({
    url: OFFICIAL_HOME,
    title: 'Sabarimala Online',
    canGoBack: false,
    canGoForward: false,
    isLoading: false,
    loadStartedAt: null,
    lastLoadMs: null,
    zoom: 1,
    official: true,
    secure: true,
    fullScreen: false,
    error: null,
  });

  const summary = (): DiagnosticsSummary => ({
    total: 0,
    pending: 0,
    succeeded: 0,
    failed: 0,
    verificationEvents: 0,
    averageMs: null,
    slowestMs: null,
    byClassification: {},
    verification: { required: 'none', at: null },
    lastMainFrame: null,
    online: navigator.onLine,
  });

  const openOfficial = (url = OFFICIAL_HOME) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const checkReminders = () => {
    const due = reminders.list().filter((r) => !r.fired && r.at <= Date.now());
    if (!due.length) return;
    if (preferences.get().notifications && 'Notification' in window && Notification.permission === 'granted') {
      for (const reminder of due) new Notification('Sabari reminder', { body: reminder.title });
    }
    emit('reminders:update', reminders.markFired(due.map((r) => r.id)));
  };
  setInterval(checkReminders, REMINDER_CHECK_MS);
  checkReminders();

  const onlineChanged = () => emit('diagnostics:update', { summary: summary(), events: [] });
  window.addEventListener('online', onlineChanged);
  window.addEventListener('offline', onlineChanged);

  const none = async () => {};

  return {
    platform: 'web',
    browser: {
      async navigate(raw) {
        const url = normalizeTypedAddress(raw);
        const decision = checkNavigation(url, { typed: true, devOrigins: [] });
        if (!decision.allow) return { ok: false, reason: decision.kind === 'not-allowed' ? 'not-allowed' : 'invalid' };
        openOfficial(url);
        return { ok: true };
      },
      home: async () => openOfficial(),
      goBack: none,
      goForward: none,
      reload: none,
      stop: none,
      getStatus: async () => status(),
      openExternal: async () => {
        openOfficial();
        return true;
      },
      setZoom: async () => 1,
      setViewport: none,
      toggleFullScreen: async () => false,
      clearSession: none,
    },
    diagnostics: {
      getSummary: async () => summary(),
      getRecentEvents: async () => [],
      clear: none,
      exportSanitized: async () => ({ saved: false }),
    },
    preferences: {
      get: async () => preferences.get(),
      update: async (patch) => preferences.update(patch),
    },
    booking: {
      getChecklist: async () => booking.get(),
      updateChecklist: async (patch) => booking.update(patch),
      savePreferredDates: async (dates) => booking.savePreferredDates(dates),
      saveConfirmation: async (input) => booking.saveConfirmation(input),
      removeConfirmation: async (id) => booking.removeConfirmation(id),
    },
    reminders: {
      list: async () => reminders.list(),
      async create(input) {
        const list = reminders.create(input);
        if (preferences.get().notifications && 'Notification' in window && Notification.permission === 'default') {
          void Notification.requestPermission();
        }
        return list;
      },
      remove: async (id) => reminders.remove(id),
    },
    downloads: {
      list: async () => [],
      open: async () => false,
      showInFolder: async () => false,
    },
    on(event, listener) {
      const set = listeners.get(event) ?? new Set<Listener>();
      set.add(listener as Listener);
      listeners.set(event, set);
      return () => set.delete(listener as Listener);
    },
  };
}
