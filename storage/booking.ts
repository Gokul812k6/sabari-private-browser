import type { BookingData, Reminder } from '../src/types';
import { canSetStage, normalizeDates } from '../src/types/booking';
import {
  bookingPatchSchema,
  confirmationInputSchema,
  idSchema,
  preferredDatesSchema,
  reminderInputSchema,
} from '../src/types/schemas';
import type { ValueStore } from './value-store';

export class BookingStore {
  constructor(private readonly store: ValueStore<BookingData>) {}

  get(): BookingData {
    return this.store.get();
  }

  update(input: unknown): BookingData {
    const patch = bookingPatchSchema.parse(input);
    const current = this.store.get();
    const next: BookingData = {
      ...current,
      pilgrims: patch.pilgrims ?? current.pilgrims,
      checklist: { ...current.checklist, ...patch.checklist },
    };
    if (patch.stage && patch.stage !== current.stage) {
      if (!canSetStage(current, patch.stage)) {
        throw new Error('Save the official booking reference before marking the booking as confirmed.');
      }
      next.stage = patch.stage;
      next.stageUpdatedAt = Date.now();
    }
    return this.store.set(next);
  }

  savePreferredDates(input: unknown): BookingData {
    const { preferred, alternative } = preferredDatesSchema.parse(input);
    const preferredSorted = normalizeDates(preferred);
    return this.store.set({
      ...this.store.get(),
      preferredDates: preferredSorted,
      alternativeDates: normalizeDates(alternative).filter((d) => !preferredSorted.includes(d)),
    });
  }

  saveConfirmation(input: unknown): { ok: true; data: BookingData } | { ok: false; error: string } {
    const parsed = confirmationInputSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid details' };
    const current = this.store.get();
    const reference = parsed.data.reference.toUpperCase();
    if (current.confirmations.some((c) => c.reference === reference)) {
      return { ok: false, error: 'This booking reference is already saved' };
    }
    const data = this.store.set({
      ...current,
      stage: 'CONFIRMED',
      stageUpdatedAt: Date.now(),
      confirmations: [
        {
          id: crypto.randomUUID(),
          reference,
          darshanDate: parsed.data.darshanDate,
          pilgrims: parsed.data.pilgrims,
          note: parsed.data.note,
          savedAt: Date.now(),
        },
        ...current.confirmations,
      ].slice(0, 100),
    });
    return { ok: true, data };
  }

  removeConfirmation(id: unknown): BookingData {
    const valid = idSchema.parse(id);
    const current = this.store.get();
    const confirmations = current.confirmations.filter((c) => c.id !== valid);
    const stage = current.stage === 'CONFIRMED' && confirmations.length === 0 ? 'UNKNOWN' : current.stage;
    return this.store.set({ ...current, confirmations, stage });
  }
}

export const MAX_REMINDERS = 50;

export class ReminderStore {
  constructor(private readonly store: ValueStore<Reminder[]>) {}

  list(): Reminder[] {
    return this.store.get();
  }

  create(input: unknown, now = Date.now()): Reminder[] {
    const { title, at } = reminderInputSchema.parse(input);
    if (at <= now) throw new Error('Choose a time in the future');
    const current = this.store.get();
    if (current.length >= MAX_REMINDERS) throw new Error('Too many reminders');
    const next = [...current, { id: crypto.randomUUID(), title, at, fired: false }].sort((a, b) => a.at - b.at);
    return this.store.set(next);
  }

  remove(id: unknown): Reminder[] {
    const valid = idSchema.parse(id);
    return this.store.set(this.store.get().filter((r) => r.id !== valid));
  }

  markFired(ids: string[]): Reminder[] {
    return this.store.set(this.store.get().map((r) => (ids.includes(r.id) ? { ...r, fired: true } : r)));
  }
}
