import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import type { BookingData, Preferences, Reminder } from '../shared/src/types';
import { DEFAULT_BOOKING } from '../shared/src/types/booking';
import { bookingDataSchema, preferencesSchema, reminderSchema } from '../shared/src/types/schemas';
import { BookingStore, MAX_REMINDERS, ReminderStore } from '../shared/storage/booking';
import { DEFAULT_PREFERENCES, PreferencesStore } from '../shared/storage/preferences';
import type { ValueStore } from '../shared/storage/value-store';

/** Keeps the value in memory for the shared synchronous rules and saves each change to the phone in order. */
class PhoneStore<T> implements ValueStore<T> {
  private pending: Promise<void> = Promise.resolve();

  private constructor(
    private readonly key: string,
    private readonly schema: z.ZodType<T>,
    private value: T,
  ) {}

  static async load<T>(key: string, schema: z.ZodType<T>, fallback: T): Promise<PhoneStore<T>> {
    let value = fallback;
    try {
      const raw = await AsyncStorage.getItem(key);
      if (raw) {
        const parsed = schema.safeParse(JSON.parse(raw));
        if (parsed.success) value = parsed.data;
      }
    } catch {
      value = fallback;
    }
    return new PhoneStore(key, schema, value);
  }

  get(): T {
    return this.value;
  }

  set(next: T): T {
    const valid = this.schema.parse(next);
    this.value = valid;
    const json = JSON.stringify(valid);
    this.pending = this.pending
      .then(() => AsyncStorage.setItem(this.key, json))
      .catch((error: unknown) => console.warn(`Could not save ${this.key}`, error));
    return valid;
  }
}

export interface Stores {
  booking: BookingStore;
  reminders: ReminderStore;
  preferences: PreferencesStore;
}

export async function loadStores(): Promise<Stores> {
  const [booking, reminders, preferences] = await Promise.all([
    PhoneStore.load<BookingData>('sabari:booking', bookingDataSchema, DEFAULT_BOOKING),
    PhoneStore.load<Reminder[]>('sabari:reminders', z.array(reminderSchema).max(MAX_REMINDERS), []),
    PhoneStore.load<Preferences>('sabari:preferences', preferencesSchema, DEFAULT_PREFERENCES),
  ]);
  return {
    booking: new BookingStore(booking),
    reminders: new ReminderStore(reminders),
    preferences: new PreferencesStore(preferences),
  };
}
