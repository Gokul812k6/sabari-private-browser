import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { BookingData, Preferences, Reminder } from '../shared/src/types';
import { text, type TextKey } from './i18n';
import type { Stores } from './storage';
import { speak } from './voice';

export type Tab = 'site' | 'booking' | 'reminders' | 'settings';

interface AppValue {
  stores: Stores;
  preferences: Preferences;
  booking: BookingData;
  reminders: Reminder[];
  tab: Tab;
  setTab: (tab: Tab) => void;
  t: (key: TextKey) => string;
  say: (key: TextKey) => void;
  size: (base: number) => number;
  updatePreferences: (patch: Partial<Preferences>) => void;
  setBooking: (data: BookingData) => void;
  setReminders: (list: Reminder[]) => void;
  savingTicket: boolean;
  setSavingTicket: (open: boolean) => void;
}

const AppContext = createContext<AppValue | null>(null);

export function AppProvider({ stores, children }: { stores: Stores; children: ReactNode }) {
  const [preferences, setPreferences] = useState(() => stores.preferences.get());
  const [booking, setBooking] = useState(() => stores.booking.get());
  const [reminders, setReminders] = useState(() => stores.reminders.list());
  const [tab, setTab] = useState<Tab>('site');
  const [savingTicket, setSavingTicket] = useState(false);

  const t = useCallback((key: TextKey) => text(preferences.language, key), [preferences.language]);
  const say = useCallback(
    (key: TextKey) => {
      if (preferences.voice) void speak(preferences.language, key);
    },
    [preferences.language, preferences.voice],
  );
  const size = useCallback((base: number) => Math.round(base * preferences.textScale), [preferences.textScale]);
  const updatePreferences = useCallback(
    (patch: Partial<Preferences>) => setPreferences(stores.preferences.update(patch)),
    [stores],
  );

  const value = useMemo<AppValue>(
    () => ({
      stores,
      preferences,
      booking,
      reminders,
      tab,
      setTab,
      t,
      say,
      size,
      updatePreferences,
      setBooking,
      setReminders,
      savingTicket,
      setSavingTicket,
    }),
    [stores, preferences, booking, reminders, tab, t, say, size, updatePreferences, savingTicket],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
}
