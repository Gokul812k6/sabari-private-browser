import fs from 'node:fs';
import path from 'node:path';
import type { z } from 'zod';
import type { ValueStore } from './value-store';

/** Small validated JSON file store. Invalid or missing files fall back to defaults. */
export class JsonStore<T> implements ValueStore<T> {
  private value: T;

  constructor(
    private readonly filePath: string,
    private readonly schema: z.ZodType<T>,
    defaults: T,
  ) {
    this.value = this.load(defaults);
  }

  private load(defaults: T): T {
    try {
      const raw = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
      const merged = typeof raw === 'object' && raw && !Array.isArray(raw) && typeof defaults === 'object' && !Array.isArray(defaults)
        ? { ...defaults, ...raw }
        : raw;
      const parsed = this.schema.safeParse(merged);
      return parsed.success ? parsed.data : defaults;
    } catch {
      return defaults;
    }
  }

  get(): T {
    return this.value;
  }

  set(next: T): T {
    this.value = this.schema.parse(next);
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.value, null, 2), 'utf8');
    fs.renameSync(tmp, this.filePath);
    return this.value;
  }
}
