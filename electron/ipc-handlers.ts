import fs from 'node:fs/promises';
import { app, dialog, ipcMain, type BrowserWindow, type IpcMainInvokeEvent } from 'electron';
import type { SabariEvents } from '../src/types';
import {
  externalTargetSchema,
  idSchema,
  navigateSchema,
  recentLimitSchema,
  viewportSchema,
  zoomSchema,
} from '../src/types/schemas';
import type { BookingStore, ReminderStore } from '../storage/booking';
import type { DiagnosticsLog } from '../storage/diagnostics';
import type { PreferencesStore } from '../storage/preferences';
import type { SiteBrowser } from './browser';
import type { DownloadManager } from './download-manager';
import { isTrustedAppUrl } from './security';

export interface IpcDeps {
  window: BrowserWindow;
  appUrl: string;
  browser: SiteBrowser;
  preferences: PreferencesStore;
  booking: BookingStore;
  reminders: ReminderStore;
  diagnostics: DiagnosticsLog;
  downloads: DownloadManager;
  clearSession(): Promise<void>;
  toggleFullScreen(): boolean;
  send<K extends keyof SabariEvents>(event: K, payload: SabariEvents[K]): void;
  onRemindersChanged(): void;
}

type Handler = (...args: unknown[]) => unknown;

export function registerIpc(deps: IpcDeps): void {
  const isTrustedSender = (event: IpcMainInvokeEvent) =>
    event.sender.id === deps.window.webContents.id &&
    !!event.senderFrame &&
    event.senderFrame === deps.window.webContents.mainFrame &&
    isTrustedAppUrl(event.senderFrame.url, deps.appUrl);

  const handle = (channel: string, handler: Handler) => {
    ipcMain.handle(channel, async (event, ...args) => {
      if (!isTrustedSender(event)) throw new Error('Untrusted sender');
      return handler(...args);
    });
  };

  const { browser, preferences, booking, reminders, diagnostics, downloads } = deps;

  handle('browser.navigate', (url) => browser.navigate(navigateSchema.parse(url)));
  handle('browser.home', () => browser.home());
  handle('browser.goBack', () => browser.goBack());
  handle('browser.goForward', () => browser.goForward());
  handle('browser.reload', () => browser.reload());
  handle('browser.stop', () => browser.stop());
  handle('browser.getStatus', () => browser.status());
  handle('browser.openExternal', (target) => browser.openExternal(externalTargetSchema.parse(target)));
  handle('browser.setZoom', (zoom) => {
    const value = browser.setZoom(zoomSchema.parse(zoom));
    deps.send('preferences:update', preferences.update({ zoom: value }));
    return value;
  });
  handle('browser.setViewport', (viewport) => browser.setViewport(viewportSchema.parse(viewport)));
  handle('browser.toggleFullScreen', () => deps.toggleFullScreen());
  handle('browser.clearSession', async () => {
    await deps.clearSession();
    diagnostics.clear();
    browser.home();
  });

  handle('diagnostics.getSummary', () => diagnostics.summary());
  handle('diagnostics.getRecentEvents', (limit) => diagnostics.recent(recentLimitSchema.parse(limit)));
  handle('diagnostics.clear', () => diagnostics.clear());
  handle('diagnostics.exportSanitized', async () => {
    const result = await dialog.showSaveDialog(deps.window, {
      title: 'Save diagnostics report',
      defaultPath: `sabari-diagnostics-${new Date().toISOString().slice(0, 10)}.json`,
      filters: [{ name: 'JSON', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePath) return { saved: false };
    await fs.writeFile(result.filePath, diagnostics.exportSanitized(app.getVersion()), 'utf8');
    return { saved: true };
  });

  handle('preferences.get', () => preferences.get());
  handle('preferences.update', (patch) => {
    const next = preferences.update(patch);
    deps.send('preferences:update', next);
    return next;
  });

  handle('booking.getChecklist', () => booking.get());
  handle('booking.updateChecklist', (patch) => booking.update(patch));
  handle('booking.savePreferredDates', (dates) => booking.savePreferredDates(dates));
  handle('booking.saveConfirmation', (input) => booking.saveConfirmation(input));
  handle('booking.removeConfirmation', (id) => booking.removeConfirmation(id));

  handle('reminders.list', () => reminders.list());
  handle('reminders.create', (input) => {
    const list = reminders.create(input);
    deps.onRemindersChanged();
    return list;
  });
  handle('reminders.remove', (id) => {
    const list = reminders.remove(id);
    deps.onRemindersChanged();
    return list;
  });

  handle('downloads.list', () => downloads.list());
  handle('downloads.open', (id) => downloads.open(idSchema.parse(id)));
  handle('downloads.showInFolder', (id) => downloads.showInFolder(idSchema.parse(id)));
}
