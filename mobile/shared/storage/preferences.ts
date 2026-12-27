import type { Preferences } from '../src/types';
import { preferencesPatchSchema } from '../src/types/schemas';
import type { ValueStore } from './value-store';

export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'light',
  language: 'en',
  simpleMode: true,
  voice: true,
  textScale: 1.1,
  zoom: 1,
  panelOpen: true,
  notifications: true,
  onboarded: false,
};

export class PreferencesStore {
  constructor(private readonly store: ValueStore<Preferences>) {}

  get(): Preferences {
    return this.store.get();
  }

  update(patch: unknown): Preferences {
    const valid = preferencesPatchSchema.parse(patch);
    return this.store.set({ ...this.store.get(), ...valid });
  }
}
