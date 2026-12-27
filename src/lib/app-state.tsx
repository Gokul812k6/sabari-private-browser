import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  BookingData,
  BrowserStatus,
  DiagnosticsSummary,
  DownloadInfo,
  NetworkEvent,
  Preferences,
  Reminder,
  SabariApi,
} from '../types';
import { translate, type StringKey } from '../i18n/strings';
import { speak } from './voice';

declare global {
  interface Window {
    sabari?: SabariApi;
  }
}

export type Section = 'browser' | 'dashboard' | 'booking' | 'reminders' | 'diagnostics' | 'settings';

interface AppState {
  api: SabariApi;
  section: Section;
  setSection(section: Section): void;
  preferences: Preferences;
  updatePreferences(patch: Partial<Preferences>): Promise<void>;
  status: BrowserStatus | null;
  summary: DiagnosticsSummary | null;
  events: NetworkEvent[];
  booking: BookingData | null;
  setBooking(data: BookingData): void;
  reminders: Reminder[];
  setReminders(list: Reminder[]): void;
  downloads: DownloadInfo[];
  message: string | null;
  notify(message: string | null): void;
  covered: boolean;
  setCovered(covered: boolean): void;
  t(key: StringKey): string;
  say(key: StringKey): void;
}

const AppContext = createContext<AppState | null>(null);

export function useApp(): AppState {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
}

export function AppProvider({ api, initial, children }: { api: SabariApi; initial: Preferences; children: ReactNode }) {
  const [section, setSection] = useState<Section>('browser');
  const [preferences, setPreferences] = useState(initial);
  const [status, setStatus] = useState<BrowserStatus | null>(null);
  const [summary, setSummary] = useState<DiagnosticsSummary | null>(null);
  const [events, setEvents] = useState<NetworkEvent[]>([]);
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [downloads, setDownloads] = useState<DownloadInfo[]>([]);
  const [message, notify] = useState<string | null>(null);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const offs = [
      api.on('browser:status', setStatus),
      api.on('diagnostics:update', (payload) => {
        setSummary(payload.summary);
        setEvents(payload.events);
      }),
      api.on('booking:update', setBooking),
      api.on('preferences:update', setPreferences),
      api.on('reminders:update', setReminders),
      api.on('downloads:update', setDownloads),
    ];
    const load = async () => {
      try {
        const [s, d, e, b, r, dl] = await Promise.all([
          api.browser.getStatus(),
          api.diagnostics.getSummary(),
          api.diagnostics.getRecentEvents(60),
          api.booking.getChecklist(),
          api.reminders.list(),
          api.downloads.list(),
        ]);
        setStatus(s);
        setSummary(d);
        setEvents(e);
        setBooking(b);
        setReminders(r);
        setDownloads(dl);
      } catch {
        notify('Could not load saved information. Please restart the app.');
      }
    };
    void load();
    return () => offs.forEach((off) => off());
  }, [api]);

  const updatePreferences = useCallback(
    async (patch: Partial<Preferences>) => {
      try {
        setPreferences(await api.preferences.update(patch));
      } catch {
        notify('Could not save this setting.');
      }
    },
    [api],
  );

  const t = useCallback((key: StringKey) => translate(preferences.language, key), [preferences.language]);
  const say = useCallback(
    (key: StringKey) => {
      if (preferences.voice) speak(preferences.language, key);
    },
    [preferences.language, preferences.voice],
  );

  const value = useMemo<AppState>(
    () => ({
      api,
      section,
      setSection,
      preferences,
      updatePreferences,
      status,
      summary,
      events,
      booking,
      setBooking,
      reminders,
      setReminders,
      downloads,
      message,
      notify,
      covered,
      setCovered,
      t,
      say,
    }),
    [api, section, preferences, updatePreferences, status, summary, events, booking, reminders, downloads, message, covered, t, say],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
