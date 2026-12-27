import type { BookingData, BookingStage, Classification } from './index';
import { CHECKLIST_KEYS } from './index';

export const DEFAULT_BOOKING: BookingData = {
  stage: 'NOT_STARTED',
  stageUpdatedAt: 0,
  preferredDates: [],
  alternativeDates: [],
  pilgrims: 1,
  checklist: Object.fromEntries(CHECKLIST_KEYS.map((key) => [key, false])) as BookingData['checklist'],
  confirmations: [],
};

/** Stages the person walks through on the official site, in order. */
export const GUIDED_STAGES: BookingStage[] = [
  'LOGIN_REQUIRED',
  'VERIFICATION_REQUIRED',
  'DATE_SELECTION',
  'SLOT_SELECTION',
  'PILGRIM_SELECTION',
  'REVIEW',
  'CONFIRMATION_PENDING',
  'CONFIRMED',
];

/**
 * Network evidence may only suggest that the person needs to sign in or solve a
 * verification. It never moves a booking forward, and never to CONFIRMED.
 */
export function suggestStageFromNetwork(
  current: BookingStage,
  classification: Classification,
): BookingStage | null {
  if (current === 'CONFIRMED') return null;
  if (classification === 'HUMAN_VERIFICATION' || classification === 'BROWSER_VERIFICATION') {
    return current === 'VERIFICATION_REQUIRED' ? null : 'VERIFICATION_REQUIRED';
  }
  if (classification === 'AUTH_ISSUE') {
    return current === 'LOGIN_REQUIRED' ? null : 'LOGIN_REQUIRED';
  }
  return null;
}

/** CONFIRMED can only be set after the person saves an official booking reference. */
export function canSetStage(data: BookingData, stage: BookingStage): boolean {
  if (stage === 'CONFIRMED') return data.confirmations.length > 0;
  return true;
}

export function checklistProgress(data: BookingData): { done: number; total: number } {
  const values = Object.values(data.checklist);
  return { done: values.filter(Boolean).length, total: values.length };
}

export function normalizeDates(dates: string[]): string[] {
  return Array.from(new Set(dates)).sort();
}
