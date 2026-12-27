import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { app, shell, type DownloadItem, type Session } from 'electron';
import type { DownloadInfo } from '../src/types';
import { OPENABLE_EXTENSIONS, checkNavigation, safeDownloadName } from './security';

interface Tracked {
  info: DownloadInfo;
  savePath: string | null;
}

const MAX_TRACKED = 50;

function uniquePath(dir: string, name: string): string {
  const ext = path.extname(name);
  const stem = path.basename(name, ext);
  let candidate = path.join(dir, name);
  for (let i = 1; fs.existsSync(candidate) && i < 1000; i += 1) {
    candidate = path.join(dir, `${stem} (${i})${ext}`);
  }
  return candidate;
}

/** Saves tickets into Downloads/Sabari Tickets, blocking executable file types. */
export class DownloadManager {
  private readonly items = new Map<string, Tracked>();

  constructor(
    private readonly devOrigins: string[],
    private readonly onChange: (list: DownloadInfo[]) => void,
  ) {}

  attach(site: Session): void {
    site.on('will-download', (_event, item) => this.handle(item));
  }

  private handle(item: DownloadItem): void {
    const id = randomUUID();
    const name = safeDownloadName(item.getFilename());
    const decision = checkNavigation(item.getURL(), { typed: false, devOrigins: this.devOrigins });
    const sourceAllowed = decision.allow || item.getURL().startsWith('blob:') || item.getURL().startsWith('data:');
    const info: DownloadInfo = {
      id,
      fileName: name ?? item.getFilename().slice(0, 150),
      state: 'progressing',
      receivedBytes: 0,
      totalBytes: item.getTotalBytes(),
      startedAt: Date.now(),
    };
    this.track(id, { info, savePath: null });

    if (!name || !sourceAllowed) {
      item.cancel();
      info.state = 'blocked';
      this.emit();
      return;
    }

    const dir = path.join(app.getPath('downloads'), 'Sabari Tickets');
    fs.mkdirSync(dir, { recursive: true });
    const savePath = uniquePath(dir, name);
    item.setSavePath(savePath);
    this.items.get(id)!.savePath = savePath;
    info.fileName = path.basename(savePath);

    item.on('updated', (_e, state) => {
      info.state = state === 'interrupted' ? 'interrupted' : 'progressing';
      info.receivedBytes = item.getReceivedBytes();
      info.totalBytes = item.getTotalBytes();
      this.emit();
    });
    item.once('done', (_e, state) => {
      info.state = state;
      info.receivedBytes = item.getReceivedBytes();
      this.emit();
    });
    this.emit();
  }

  private track(id: string, entry: Tracked): void {
    this.items.set(id, entry);
    while (this.items.size > MAX_TRACKED) {
      const oldest = this.items.keys().next().value;
      if (oldest === undefined) break;
      this.items.delete(oldest);
    }
  }

  private emit(): void {
    this.onChange(this.list());
  }

  list(): DownloadInfo[] {
    return Array.from(this.items.values())
      .map((t) => ({ ...t.info }))
      .reverse();
  }

  private completedPath(id: string): string | null {
    const entry = this.items.get(id);
    if (!entry || entry.info.state !== 'completed' || !entry.savePath) return null;
    return fs.existsSync(entry.savePath) ? entry.savePath : null;
  }

  async open(id: string): Promise<boolean> {
    const file = this.completedPath(id);
    if (!file) return false;
    const ext = path.extname(file).slice(1).toLowerCase();
    if (!OPENABLE_EXTENSIONS.has(ext)) {
      shell.showItemInFolder(file);
      return true;
    }
    return (await shell.openPath(file)) === '';
  }

  showInFolder(id: string): boolean {
    const file = this.completedPath(id);
    if (!file) return false;
    shell.showItemInFolder(file);
    return true;
  }
}
