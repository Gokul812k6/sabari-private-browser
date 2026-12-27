export const BOOKING_STAGES = [
  'NOT_STARTED',
  'LOGIN_REQUIRED',
  'VERIFICATION_REQUIRED',
  'READY',
  'DATE_SELECTION',
  'SLOT_SELECTION',
  'PILGRIM_SELECTION',
  'REVIEW',
  'CONFIRMATION_PENDING',
  'CONFIRMED',
  'FAILED',
  'UNKNOWN',
] as const;
export type BookingStage = (typeof BOOKING_STAGES)[number];

export const CHECKLIST_KEYS = [
  'photoId',
  'photo',
  'mobile',
  'email',
  'pilgrimDetails',
  'payment',
  'dates',
] as const;
export type ChecklistKey = (typeof CHECKLIST_KEYS)[number];

export const LANGUAGES = ['en', 'ml', 'ta', 'te', 'kn', 'hi'] as const;
export type Language = (typeof LANGUAGES)[number];

export type Classification =
  | 'SUCCESS'
  | 'REDIRECT'
  | 'BROWSER_VERIFICATION'
  | 'HUMAN_VERIFICATION'
  | 'AUTH_ISSUE'
  | 'ACCESS_RESTRICTED'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR'
  | 'GATEWAY_ERROR'
  | 'SERVICE_UNAVAILABLE'
  | 'GATEWAY_TIMEOUT'
  | 'CLIENT_ERROR'
  | 'PENDING'
  | 'NETWORK_UNAVAILABLE'
  | 'TIMEOUT'
  | 'CANCELLED'
  | 'OTHER';

export type WafEvidence = 'challenge' | 'captcha' | 'sdk';

export type LoadLevel = 'IDLE' | 'NORMAL' | 'WAITING' | 'SLOW' | 'EXTENDED' | 'GATEWAY_TIMEOUT';

export interface NetworkEvent {
  id: number;
  host: string;
  path: string;
  method: string;
  resourceType: string;
  status: number | null;
  classification: Classification;
  startedAt: number;
  durationMs: number | null;
  official: boolean;
  wafEvidence?: WafEvidence;
  error?: string;
}

export interface DiagnosticsSummary {
  total: number;
  pending: number;
  succeeded: number;
  failed: number;
  verificationEvents: number;
  averageMs: number | null;
  slowestMs: number | null;
  byClassification: Partial<Record<Classification, number>>;
  verification: { required: 'none' | 'browser' | 'human'; at: number | null };
  lastMainFrame: { status: number | null; classification: Classification; at: number } | null;
  online: boolean;
}

export type BrowserErrorKind = 'offline' | 'timeout' | 'dns' | 'certificate' | 'blocked' | 'crashed' | 'other';

export interface BrowserStatus {
  url: string;
  title: string;
  canGoBack: boolean;
  canGoForward: boolean;
  isLoading: boolean;
  loadStartedAt: number | null;
  lastLoadMs: number | null;
  zoom: number;
  official: boolean;
  secure: boolean;
  fullScreen: boolean;
  error: { kind: BrowserErrorKind; code: number; at: number } | null;
}

export interface Preferences {
  theme: 'light' | 'dark' | 'system';
  language: Language;
  simpleMode: boolean;
  voice: boolean;
  textScale: number;
  zoom: number;
  panelOpen: boolean;
  notifications: boolean;
  onboarded: boolean;
}

export interface Confirmation {
  id: string;
  reference: string;
  darshanDate: string;
  pilgrims: number;
  note: string;
  savedAt: number;
}

export interface BookingData {
  stage: BookingStage;
  stageUpdatedAt: number;
  preferredDates: string[];
  alternativeDates: string[];
  pilgrims: number;
  checklist: Record<ChecklistKey, boolean>;
  confirmations: Confirmation[];
}

export interface Reminder {
  id: string;
  title: string;
  at: number;
  fired: boolean;
}

export type DownloadState = 'progressing' | 'completed' | 'cancelled' | 'interrupted' | 'blocked';

export interface DownloadInfo {
  id: string;
  fileName: string;
  state: DownloadState;
  receivedBytes: number;
  totalBytes: number;
  startedAt: number;
}

export type NavigateResult = { ok: true } | { ok: false; reason: 'not-allowed' | 'invalid' };

export interface SabariEvents {
  'browser:status': BrowserStatus;
  'diagnostics:update': { summary: DiagnosticsSummary; events: NetworkEvent[] };
  'booking:update': BookingData;
  'preferences:update': Preferences;
  'reminders:update': Reminder[];
  'downloads:update': DownloadInfo[];
  'verification:required': { kind: 'browser' | 'human' };
}

export interface Viewport {
  visible: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SabariApi {
  platform: 'desktop' | 'web';
  browser: {
    navigate(url: string): Promise<NavigateResult>;
    home(): Promise<void>;
    goBack(): Promise<void>;
    goForward(): Promise<void>;
    reload(): Promise<void>;
    stop(): Promise<void>;
    getStatus(): Promise<BrowserStatus>;
    openExternal(target: 'default' | 'edge'): Promise<boolean>;
    setZoom(zoom: number): Promise<number>;
    setViewport(viewport: Viewport): Promise<void>;
    toggleFullScreen(): Promise<boolean>;
    clearSession(): Promise<void>;
  };
  diagnostics: {
    getSummary(): Promise<DiagnosticsSummary>;
    getRecentEvents(limit?: number): Promise<NetworkEvent[]>;
    clear(): Promise<void>;
    exportSanitized(): Promise<{ saved: boolean }>;
  };
  preferences: {
    get(): Promise<Preferences>;
    update(patch: Partial<Preferences>): Promise<Preferences>;
  };
  booking: {
    getChecklist(): Promise<BookingData>;
    updateChecklist(patch: {
      stage?: BookingStage;
      pilgrims?: number;
      checklist?: Partial<Record<ChecklistKey, boolean>>;
    }): Promise<BookingData>;
    savePreferredDates(dates: { preferred: string[]; alternative: string[] }): Promise<BookingData>;
    saveConfirmation(input: {
      reference: string;
      darshanDate: string;
      pilgrims: number;
      note: string;
      officialSeen: boolean;
    }): Promise<{ ok: true; data: BookingData } | { ok: false; error: string }>;
    removeConfirmation(id: string): Promise<BookingData>;
  };
  reminders: {
    list(): Promise<Reminder[]>;
    create(input: { title: string; at: number }): Promise<Reminder[]>;
    remove(id: string): Promise<Reminder[]>;
  };
  downloads: {
    list(): Promise<DownloadInfo[]>;
    open(id: string): Promise<boolean>;
    showInFolder(id: string): Promise<boolean>;
  };
  on<K extends keyof SabariEvents>(event: K, listener: (payload: SabariEvents[K]) => void): () => void;
}
