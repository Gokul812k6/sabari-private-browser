import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { BrowserWindow, Menu, Notification, app, nativeTheme, type WebContents } from 'electron';
import { z } from 'zod';
import type { BookingStage, SabariEvents } from '../src/types';
import { DEFAULT_BOOKING, suggestStageFromNetwork } from '../src/types/booking';
import { bookingDataSchema, preferencesSchema, reminderSchema } from '../src/types/schemas';
import { BookingStore, MAX_REMINDERS, ReminderStore } from '../storage/booking';
import { DiagnosticsLog } from '../storage/diagnostics';
import { JsonStore } from '../storage/json-store';
import { DEFAULT_PREFERENCES, PreferencesStore } from '../storage/preferences';
import { SiteBrowser } from './browser';
import { DownloadManager } from './download-manager';
import { registerIpc } from './ipc-handlers';
import { NetworkMonitor } from './network-monitor';
import { OFFICIAL_HOME, isTrustedAppUrl } from './security';
import { clearSiteSession, getSiteSession } from './session-manager';

const DEV_URL = process.env.VITE_DEV_SERVER_URL;
const MOCK_URL = !app.isPackaged ? process.env.SABARI_MOCK_URL : undefined;
const DEV_ORIGINS = MOCK_URL ? [new URL(MOCK_URL).origin] : [];
const REMINDER_CHECK_MS = 30_000;

app.enableSandbox();
app.setAppUserModelId('org.sabari.privatebrowser');

if (!app.requestSingleInstanceLock()) app.quit();

app.on('certificate-error', (event, _wc, _url, _error, _cert, callback) => {
  event.preventDefault();
  callback(false);
});

app.on('web-contents-created', (_event, contents: WebContents) => {
  contents.on('will-attach-webview', (e) => e.preventDefault());
});

function createWindow(): void {
  const dataDir = app.getPath('userData');
  const file = (name: string) => path.join(dataDir, name);
  const preferences = new PreferencesStore(new JsonStore(file('preferences.json'), preferencesSchema, DEFAULT_PREFERENCES));
  const booking = new BookingStore(new JsonStore(file('booking.json'), bookingDataSchema, DEFAULT_BOOKING));
  const reminders = new ReminderStore(new JsonStore(file('reminders.json'), z.array(reminderSchema).max(MAX_REMINDERS), []));
  const diagnostics = new DiagnosticsLog();
  const prefs = preferences.get();
  nativeTheme.themeSource = prefs.theme;

  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    show: false,
    title: 'Sabari Private Browser',
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#141414' : '#ffffff',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      allowRunningInsecureContent: false,
      webviewTag: false,
      spellcheck: false,
      devTools: !app.isPackaged,
    },
  });
  Menu.setApplicationMenu(null);

  const appUrl = DEV_URL ?? pathToFileURL(path.join(__dirname, '..', '..', 'dist', 'index.html')).href;
  window.webContents.on('will-navigate', (event) => {
    if (!isTrustedAppUrl(event.url, appUrl)) event.preventDefault();
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  const send = <K extends keyof SabariEvents>(event: K, payload: SabariEvents[K]) => {
    if (!window.isDestroyed()) window.webContents.send(event, payload);
  };

  let diagTimer: NodeJS.Timeout | null = null;
  const pushDiagnostics = () => {
    if (diagTimer) return;
    diagTimer = setTimeout(() => {
      diagTimer = null;
      send('diagnostics:update', { summary: diagnostics.summary(), events: diagnostics.recent(60) });
    }, 300);
  };

  const setSuggestedStage = (stage: BookingStage | null) => {
    if (!stage) return;
    try {
      send('booking:update', booking.update({ stage }));
    } catch {
      // Stage changes that are not allowed are ignored.
    }
  };

  const notify = (title: string, body: string) => {
    if (!preferences.get().notifications || !Notification.isSupported()) return;
    new Notification({ title, body, silent: false }).show();
  };

  const site = getSiteSession();
  let browser: SiteBrowser | null = null;

  const monitor = new NetworkMonitor(diagnostics, {
    onChange: pushDiagnostics,
    onVerification: (kind) => {
      send('verification:required', { kind });
      if (kind === 'human') {
        setSuggestedStage(suggestStageFromNetwork(booking.get().stage, 'HUMAN_VERIFICATION'));
        if (!window.isFocused()) {
          window.flashFrame(true);
          notify('Verification needed', 'Please complete the check shown on the Sabarimala website.');
        }
      }
    },
    onMainFrame: (event) => {
      if (event.official) setSuggestedStage(suggestStageFromNetwork(booking.get().stage, event.classification));
      browser?.emit();
    },
  });
  monitor.attach(site);

  const downloads = new DownloadManager(DEV_ORIGINS, (list) => {
    send('downloads:update', list);
    const done = list[0];
    if (done?.state === 'completed') notify('Download complete', done.fileName);
  });
  downloads.attach(site);

  const toggleFullScreen = () => {
    const next = !window.isFullScreen();
    window.setFullScreen(next);
    return next;
  };

  browser = new SiteBrowser({
    window,
    session: site,
    devOrigins: DEV_ORIGINS,
    homeUrl: MOCK_URL ?? OFFICIAL_HOME,
    zoom: prefs.zoom,
    devTools: !app.isPackaged,
    onStatus: (status) => send('browser:status', status),
    onToggleFullScreen: toggleFullScreen,
  });
  browser.applyInitialZoom();

  const checkReminders = () => {
    const due = reminders.list().filter((r) => !r.fired && r.at <= Date.now());
    if (!due.length) return;
    for (const reminder of due) notify('Sabari reminder', reminder.title);
    send('reminders:update', reminders.markFired(due.map((r) => r.id)));
    window.flashFrame(true);
  };
  const reminderTimer = setInterval(checkReminders, REMINDER_CHECK_MS);

  registerIpc({
    window,
    appUrl,
    browser,
    preferences,
    booking,
    reminders,
    diagnostics,
    downloads,
    clearSession: () => clearSiteSession(site),
    toggleFullScreen,
    send: (event, payload) => {
      if (event === 'preferences:update') nativeTheme.themeSource = (payload as SabariEvents['preferences:update']).theme;
      send(event, payload);
    },
    onRemindersChanged: checkReminders,
  });

  window.on('enter-full-screen', () => browser?.emit());
  window.on('leave-full-screen', () => browser?.emit());
  window.on('focus', () => window.flashFrame(false));
  window.on('closed', () => clearInterval(reminderTimer));
  window.once('ready-to-show', () => {
    window.show();
    browser?.start();
    checkReminders();
  });

  void window.loadURL(appUrl);
}

app.on('second-instance', () => {
  const [window] = BrowserWindow.getAllWindows();
  if (window) {
    if (window.isMinimized()) window.restore();
    window.focus();
  }
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
