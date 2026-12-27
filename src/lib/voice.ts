import type { Language } from '../types';
import { SPEECH_LOCALES, english, hasTranslation, translate, type StringKey } from '../i18n/strings';

function findVoice(locale: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const lang = locale.split('-')[0];
  return voices.find((v) => v.lang === locale) ?? voices.find((v) => v.lang.startsWith(lang));
}

/** Reads a label aloud in the chosen language, falling back to English when Windows has no voice for it. */
export function speak(language: Language, key: StringKey): void {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const localVoice = findVoice(SPEECH_LOCALES[language]);
  const useLocal = localVoice && hasTranslation(language, key);
  const utterance = new SpeechSynthesisUtterance(useLocal ? translate(language, key) : english(key));
  const voice = useLocal ? localVoice : findVoice('en-IN') ?? findVoice('en-US');
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang ?? 'en-IN';
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}
