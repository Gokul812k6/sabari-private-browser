import * as Speech from 'expo-speech';
import type { Language } from '../shared/src/types';
import { SPEECH_LOCALES } from '../shared/src/i18n/strings';
import { englishText, isTranslated, text, type TextKey } from './i18n';

let installedLanguages: Promise<Set<string>> | null = null;

function voiceLanguages(): Promise<Set<string>> {
  installedLanguages ??= Speech.getAvailableVoicesAsync()
    .then((voices) => new Set(voices.map((v) => v.language.replace('_', '-').split('-')[0].toLowerCase())))
    .catch(() => new Set<string>());
  return installedLanguages;
}

/** Reads a label aloud in the chosen language, or in Indian English when the phone has no voice for it. */
export async function speak(language: Language, key: TextKey): Promise<void> {
  Speech.stop();
  const available = await voiceLanguages();
  const useLocal = available.has(language) && isTranslated(language, key);
  Speech.speak(useLocal ? text(language, key) : englishText(key), {
    language: useLocal ? SPEECH_LOCALES[language] : 'en-IN',
    rate: 0.9,
  });
}
