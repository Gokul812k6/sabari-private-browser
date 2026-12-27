import { Menu, WebContentsView, shell, type BaseWindow, type Session } from 'electron';
import type { BrowserStatus, NavigateResult, Viewport } from '../src/types';
import { classifyLoadFailure } from './error-classifier';
import { OFFICIAL_HOME, checkNavigation, isOfficialHost, normalizeTypedAddress } from './security';

export interface SiteBrowserOptions {
  window: BaseWindow;
  session: Session;
  devOrigins: string[];
  homeUrl: string;
  zoom: number;
  devTools: boolean;
  onStatus(status: BrowserStatus): void;
  onToggleFullScreen(): void;
}

/** The official website, shown in its own sandboxed Chromium view with no app privileges. */
export class SiteBrowser {
  readonly view: WebContentsView;
  private loadStartedAt: number | null = null;
  private lastLoadMs: number | null = null;
  private error: BrowserStatus['error'] = null;
  private zoom: number;

  constructor(private readonly options: SiteBrowserOptions) {
    this.zoom = options.zoom;
    this.view = new WebContentsView({
      webPreferences: {
        session: options.session,
        contextIsolation: true,
        sandbox: true,
        nodeIntegration: false,
        nodeIntegrationInSubFrames: false,
        webSecurity: true,
        allowRunningInsecureContent: false,
        webviewTag: false,
        navigateOnDragDrop: false,
        safeDialogs: true,
        spellcheck: false,
        devTools: options.devTools,
      },
    });
    this.view.setVisible(false);
    options.window.contentView.addChildView(this.view);
    this.wire();
  }

  private get wc() {
    return this.view.webContents;
  }

  private wire(): void {
    const { devOrigins } = this.options;
    const guard = (event: { preventDefault(): void }, url: string) => {
      if (!checkNavigation(url, { typed: false, devOrigins }).allow) event.preventDefault();
    };
    this.wc.on('will-navigate', (event) => guard(event, event.url));
    this.wc.on('will-redirect', (event) => guard(event, event.url));
    this.wc.on('will-frame-navigate', (event) => {
      if (!/^(https:|about:blank|about:srcdoc|blob:|data:)/.test(event.url) &&
          !checkNavigation(event.url, { typed: false, devOrigins }).allow) {
        event.preventDefault();
      }
    });

    this.wc.setWindowOpenHandler(({ url }) => {
      if (checkNavigation(url, { typed: false, devOrigins }).allow) void this.wc.loadURL(url);
      return { action: 'deny' };
    });

    this.wc.on('did-start-loading', () => {
      this.loadStartedAt = Date.now();
      this.error = null;
      this.emit();
    });
    this.wc.on('did-stop-loading', () => {
      if (this.loadStartedAt) this.lastLoadMs = Date.now() - this.loadStartedAt;
      this.loadStartedAt = null;
      this.emit();
    });
    this.wc.on('did-fail-load', (_e, code, _desc, _url, isMainFrame) => {
      if (!isMainFrame || code === -3) return;
      this.error = { kind: classifyLoadFailure(code), code, at: Date.now() };
      this.emit();
    });
    this.wc.on('render-process-gone', (_e, details) => {
      if (details.reason === 'clean-exit') return;
      this.error = { kind: 'crashed', code: details.exitCode, at: Date.now() };
      this.emit();
    });
    this.wc.on('unresponsive', () => {
      this.error = { kind: 'timeout', code: 0, at: Date.now() };
      this.emit();
    });
    this.wc.on('responsive', () => {
      if (this.error?.kind === 'timeout' && this.error.code === 0) this.error = null;
      this.emit();
    });
    for (const name of ['did-navigate', 'did-navigate-in-page', 'page-title-updated'] as const) {
      this.wc.on(name as 'did-navigate', () => this.emit());
    }
    this.wc.on('enter-html-full-screen', () => this.emit());
    this.wc.on('leave-html-full-screen', () => this.emit());
    this.wc.on('context-menu', (_e, params) => this.showContextMenu(params));
    this.wc.on('before-input-event', (event, input) => {
      if (input.type !== 'keyDown') return;
      const handled = this.handleShortcut(input.key, input.control || input.meta, input.alt);
      if (handled) event.preventDefault();
    });
  }

  private handleShortcut(key: string, ctrl: boolean, alt: boolean): boolean {
    if (alt && key === 'ArrowLeft') return this.goBack(), true;
    if (alt && key === 'ArrowRight') return this.goForward(), true;
    if (key === 'F5' || (ctrl && key.toLowerCase() === 'r')) return this.reload(), true;
    if (key === 'Escape' && this.wc.isLoading()) return this.stop(), true;
    if (key === 'F11') return this.options.onToggleFullScreen(), true;
    if (ctrl && (key === '=' || key === '+')) return this.setZoom(this.zoom + 0.1), true;
    if (ctrl && key === '-') return this.setZoom(this.zoom - 0.1), true;
    if (ctrl && key === '0') return this.setZoom(1), true;
    return false;
  }

  private showContextMenu(params: Electron.ContextMenuParams): void {
    const items: Electron.MenuItemConstructorOptions[] = [];
    if (params.isEditable) {
      items.push(
        { role: 'cut', enabled: params.editFlags.canCut },
        { role: 'copy', enabled: params.editFlags.canCopy },
        { role: 'paste', enabled: params.editFlags.canPaste },
        { type: 'separator' },
        { role: 'selectAll' },
      );
    } else if (params.selectionText) {
      items.push({ role: 'copy' });
    }
    if (items.length) items.push({ type: 'separator' });
    items.push(
      { label: 'Back', enabled: this.wc.navigationHistory.canGoBack(), click: () => this.goBack() },
      { label: 'Forward', enabled: this.wc.navigationHistory.canGoForward(), click: () => this.goForward() },
      { label: 'Reload', click: () => this.reload() },
    );
    if (this.options.devTools) items.push({ type: 'separator' }, { label: 'Inspect', click: () => this.wc.inspectElement(params.x, params.y) });
    Menu.buildFromTemplate(items).popup();
  }

  start(): void {
    void this.load(this.options.homeUrl);
  }

  private async load(url: string): Promise<void> {
    try {
      await this.wc.loadURL(url);
    } catch {
      // Load failures are reported through did-fail-load.
    }
  }

  navigate(input: string): NavigateResult {
    const url = normalizeTypedAddress(input);
    const decision = checkNavigation(url, { typed: true, devOrigins: this.options.devOrigins });
    if (!decision.allow) return { ok: false, reason: decision.kind === 'not-allowed' ? 'not-allowed' : 'invalid' };
    void this.load(url);
    return { ok: true };
  }

  home(): void {
    void this.load(this.options.homeUrl);
  }

  goBack(): void {
    if (this.wc.navigationHistory.canGoBack()) this.wc.navigationHistory.goBack();
  }

  goForward(): void {
    if (this.wc.navigationHistory.canGoForward()) this.wc.navigationHistory.goForward();
  }

  reload(): void {
    this.error = null;
    if (!this.wc.getURL()) this.home();
    else this.wc.reload();
  }

  stop(): void {
    this.wc.stop();
  }

  setZoom(zoom: number): number {
    this.zoom = Math.round(Math.min(3, Math.max(0.5, zoom)) * 10) / 10;
    this.wc.setZoomFactor(this.zoom);
    this.emit();
    return this.zoom;
  }

  setViewport(viewport: Viewport): void {
    this.view.setVisible(viewport.visible && viewport.width > 0 && viewport.height > 0);
    if (viewport.visible) {
      this.view.setBounds({ x: viewport.x, y: viewport.y, width: viewport.width, height: viewport.height });
    }
  }

  /** Opens the current official page (or the home page) in the user's own browser. */
  async openExternal(target: 'default' | 'edge'): Promise<boolean> {
    const current = this.wc.getURL();
    const url = current && checkNavigation(current, { typed: true, devOrigins: [] }).allow ? current : OFFICIAL_HOME;
    try {
      await shell.openExternal(target === 'edge' ? `microsoft-edge:${url}` : url);
      return true;
    } catch {
      return false;
    }
  }

  status(): BrowserStatus {
    const url = this.wc.getURL();
    let host = '';
    let secure = false;
    try {
      const parsed = new URL(url);
      host = parsed.hostname;
      secure = parsed.protocol === 'https:';
    } catch {
      // Blank page before first load.
    }
    return {
      url,
      title: this.wc.getTitle(),
      canGoBack: this.wc.navigationHistory.canGoBack(),
      canGoForward: this.wc.navigationHistory.canGoForward(),
      isLoading: this.wc.isLoading(),
      loadStartedAt: this.loadStartedAt,
      lastLoadMs: this.lastLoadMs,
      zoom: this.zoom,
      official: isOfficialHost(host),
      secure,
      fullScreen: this.options.window.isFullScreen(),
      error: this.error,
    };
  }

  emit(): void {
    if (!this.wc.isDestroyed()) this.options.onStatus(this.status());
  }

  applyInitialZoom(): void {
    this.wc.on('did-finish-load', () => this.wc.setZoomFactor(this.zoom));
  }
}
