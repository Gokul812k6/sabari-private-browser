import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import type { SabariApi, SabariEvents } from '../src/types';

// Sandboxed preloads can only require 'electron', so channel names live here as literals.
const EVENTS: ReadonlyArray<keyof SabariEvents> = [
  'browser:status',
  'diagnostics:update',
  'booking:update',
  'preferences:update',
  'reminders:update',
  'downloads:update',
  'verification:required',
];

const call = (channel: string, ...args: unknown[]) => ipcRenderer.invoke(channel, ...args);

const api: SabariApi = {
  platform: 'desktop',
  browser: {
    navigate: (url) => call('browser.navigate', url),
    home: () => call('browser.home'),
    goBack: () => call('browser.goBack'),
    goForward: () => call('browser.goForward'),
    reload: () => call('browser.reload'),
    stop: () => call('browser.stop'),
    getStatus: () => call('browser.getStatus'),
    openExternal: (target) => call('browser.openExternal', target),
    setZoom: (zoom) => call('browser.setZoom', zoom),
    setViewport: (viewport) => call('browser.setViewport', viewport),
    toggleFullScreen: () => call('browser.toggleFullScreen'),
    clearSession: () => call('browser.clearSession'),
  },
  diagnostics: {
    getSummary: () => call('diagnostics.getSummary'),
    getRecentEvents: (limit) => call('diagnostics.getRecentEvents', limit),
    clear: () => call('diagnostics.clear'),
    exportSanitized: () => call('diagnostics.exportSanitized'),
  },
  preferences: {
    get: () => call('preferences.get'),
    update: (patch) => call('preferences.update', patch),
  },
  booking: {
    getChecklist: () => call('booking.getChecklist'),
    updateChecklist: (patch) => call('booking.updateChecklist', patch),
    savePreferredDates: (dates) => call('booking.savePreferredDates', dates),
    saveConfirmation: (input) => call('booking.saveConfirmation', input),
    removeConfirmation: (id) => call('booking.removeConfirmation', id),
  },
  reminders: {
    list: () => call('reminders.list'),
    create: (input) => call('reminders.create', input),
    remove: (id) => call('reminders.remove', id),
  },
  downloads: {
    list: () => call('downloads.list'),
    open: (id) => call('downloads.open', id),
    showInFolder: (id) => call('downloads.showInFolder', id),
  },
  on(event, listener) {
    if (!EVENTS.includes(event)) throw new Error('Unknown event');
    const wrapped = (_e: IpcRendererEvent, payload: unknown) => listener(payload as never);
    ipcRenderer.on(event, wrapped);
    return () => {
      ipcRenderer.removeListener(event, wrapped);
    };
  },
};

contextBridge.exposeInMainWorld('sabari', api);
