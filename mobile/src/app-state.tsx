import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { LANGUAGES, type Language } from '../shared/src/types';
import { text, type TextKey } from './i18n';

interface AppValue {
  language: Language;
  t: (key: TextKey) => string;
}

const AppContext = createContext<AppValue | null>(null);

function phoneLanguage(): Language {
  const code = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2).toLowerCase();
  return (LANGUAGES as readonly string[]).includes(code) ? (code as Language) : 'en';
}

export function AppProvider({ children }: { children: ReactNode }) {
  const value = useMemo<AppValue>(() => {
    const language = phoneLanguage();
    return { language, t: (key) => text(language, key) };
  }, []);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
}
