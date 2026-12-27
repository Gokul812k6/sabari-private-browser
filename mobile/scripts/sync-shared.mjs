// Copies the booking rules, languages and site-safety rules from the desktop app so the
// phone app enforces exactly the same rules. The copies are kept in the repo so the
// mobile folder can be built on its own (cloud builds upload only this folder).
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const mobileRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = join(mobileRoot, '..');

const FILES = [
  'src/types/index.ts',
  'src/types/booking.ts',
  'src/types/loading.ts',
  'src/types/schemas.ts',
  'src/i18n/strings.ts',
  'storage/booking.ts',
  'storage/preferences.ts',
  'storage/value-store.ts',
  'electron/security.ts',
];

for (const file of FILES) {
  const target = join(mobileRoot, 'shared', file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(join(repoRoot, file), target);
  console.log(`synced ${file}`);
}
