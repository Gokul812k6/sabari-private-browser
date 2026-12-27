import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import type { Classification } from '../src/types';
import { DEFAULT_BOOKING, suggestStageFromNetwork } from '../src/types/booking';
import { bookingDataSchema, reminderSchema } from '../src/types/schemas';
import { BookingStore as CoreBookingStore, ReminderStore as CoreReminderStore } from '../storage/booking';
import { JsonStore } from '../storage/json-store';

class BookingStore extends CoreBookingStore {
  constructor(dir: string) {
    super(new JsonStore(path.join(dir, 'booking.json'), bookingDataSchema, DEFAULT_BOOKING));
  }
}

class ReminderStore extends CoreReminderStore {
  constructor(dir: string) {
    super(new JsonStore(path.join(dir, 'reminders.json'), z.array(reminderSchema), []));
  }
}

let dir: string;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sabari-test-'));
});
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

const CLASSIFICATIONS: Classification[] = [
  'SUCCESS', 'REDIRECT', 'BROWSER_VERIFICATION', 'HUMAN_VERIFICATION', 'AUTH_ISSUE', 'ACCESS_RESTRICTED',
  'RATE_LIMITED', 'SERVER_ERROR', 'GATEWAY_ERROR', 'SERVICE_UNAVAILABLE', 'GATEWAY_TIMEOUT', 'CLIENT_ERROR',
  'PENDING', 'NETWORK_UNAVAILABLE', 'TIMEOUT', 'CANCELLED', 'OTHER',
];

const confirmation = { reference: 'sb-2025-001234', darshanDate: '2030-11-20', pilgrims: 2, note: '', officialSeen: true };

describe('BookingStore', () => {
  it('refuses CONFIRMED without a saved reference', () => {
    const store = new BookingStore(dir);
    expect(() => store.update({ stage: 'CONFIRMED' })).toThrow();
    expect(store.update({ stage: 'DATE_SELECTION' }).stage).toBe('DATE_SELECTION');
  });

  it('requires the official-confirmation checkbox', () => {
    const store = new BookingStore(dir);
    expect(store.saveConfirmation({ ...confirmation, officialSeen: false }).ok).toBe(false);
    expect(store.saveConfirmation({ ...confirmation, reference: '!!' }).ok).toBe(false);
    expect(store.get().stage).not.toBe('CONFIRMED');
  });

  it('saves a confirmation, rejects duplicates and persists to disk', () => {
    const store = new BookingStore(dir);
    const saved = store.saveConfirmation(confirmation);
    expect(saved.ok).toBe(true);
    if (!saved.ok) return;
    expect(saved.data.stage).toBe('CONFIRMED');
    expect(saved.data.confirmations[0].reference).toBe('SB-2025-001234');
    expect(store.saveConfirmation({ ...confirmation, reference: 'SB-2025-001234' }).ok).toBe(false);
    expect(new BookingStore(dir).get().confirmations).toHaveLength(1);
  });

  it('falls back to UNKNOWN when the last confirmation is removed', () => {
    const store = new BookingStore(dir);
    const saved = store.saveConfirmation(confirmation);
    if (!saved.ok) throw new Error('save failed');
    expect(store.removeConfirmation(saved.data.confirmations[0].id).stage).toBe('UNKNOWN');
  });

  it('dedupes and sorts dates, keeping backups distinct', () => {
    const data = new BookingStore(dir).savePreferredDates({
      preferred: ['2030-11-21', '2030-11-20', '2030-11-21'],
      alternative: ['2030-11-20', '2030-11-25'],
    });
    expect(data.preferredDates).toEqual(['2030-11-20', '2030-11-21']);
    expect(data.alternativeDates).toEqual(['2030-11-25']);
  });

  it('recovers from a corrupted file', () => {
    fs.writeFileSync(path.join(dir, 'booking.json'), '{broken');
    expect(new BookingStore(dir).get().stage).toBe('NOT_STARTED');
  });
});

describe('suggestStageFromNetwork', () => {
  it('never suggests CONFIRMED and never overrides CONFIRMED', () => {
    for (const c of CLASSIFICATIONS) {
      expect(suggestStageFromNetwork('REVIEW', c)).not.toBe('CONFIRMED');
      expect(suggestStageFromNetwork('CONFIRMED', c)).toBeNull();
    }
    expect(suggestStageFromNetwork('REVIEW', 'SUCCESS')).toBeNull();
    expect(suggestStageFromNetwork('REVIEW', 'HUMAN_VERIFICATION')).toBe('VERIFICATION_REQUIRED');
    expect(suggestStageFromNetwork('REVIEW', 'AUTH_ISSUE')).toBe('LOGIN_REQUIRED');
  });
});

describe('ReminderStore', () => {
  it('creates future reminders only and removes them', () => {
    const store = new ReminderStore(dir);
    const now = Date.now();
    expect(() => store.create({ title: 'Book', at: now - 1000 }, now)).toThrow();
    const list = store.create({ title: ' Book ticket ', at: now + 60000 }, now);
    expect(list).toHaveLength(1);
    expect(list[0].title).toBe('Book ticket');
    expect(store.markFired([list[0].id])[0].fired).toBe(true);
    expect(store.remove(list[0].id)).toHaveLength(0);
  });
});
