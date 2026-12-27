import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useRef, useState, type ComponentType, type Ref } from 'react';
import { AppState, BackHandler, Linking, StyleSheet, View } from 'react-native';
import WebViewBase, { type WebViewNavigation } from 'react-native-webview';
import type { AndroidWebViewProps } from 'react-native-webview/lib/WebViewTypes';
import { OFFICIAL_HOME } from '../../shared/electron/security';
import type { BrowserErrorKind } from '../../shared/src/types';
import { loadLevel } from '../../shared/src/types/loading';
import { useApp } from '../app-state';
import { BigButton, IconButton, Notice, Txt } from '../components';
import type { TextKey } from '../i18n';
import {
  decideLink,
  errorKindFromCode,
  intentToAppUrl,
  pageIssueFromStatus,
  siteKind,
  type PageIssue,
} from '../site-rules';
import { colors, palette } from '../theme';

// The package's default typing merges iOS, Android and Windows props into an unusable type; this app is Android-only.
const WebView = WebViewBase as unknown as ComponentType<AndroidWebViewProps & { ref?: Ref<WebViewBase> }>;

const ISSUE_TEXT: Record<PageIssue, TextKey> = {
  human: 'verify.human',
  signIn: 'm.signIn',
  badRequest: 'm.badRequest',
  refused: 'm.refused',
  busy: 'm.busy',
  gatewayTimeout: 'err.timeout',
};

// Refreshing quickly again and again looks like a bot to the site's firewall and can get the phone blocked.
const REFRESH_REST_MS = 5_000;
const BUSY_REST_MS = 30_000;
const AUTO_RETRY_MS = 8_000;

const ERROR_TEXT: Record<BrowserErrorKind, TextKey> = {
  offline: 'err.offline',
  timeout: 'err.timeout',
  dns: 'err.dns',
  certificate: 'err.certificate',
  blocked: 'err.blocked',
  crashed: 'err.crashed',
  other: 'err.other',
};

/** The official website, shown inside the app with simple controls and plain-language status messages. */
export function SiteScreen() {
  const { t } = useApp();
  const web = useRef<WebViewBase>(null);
  const [nav, setNav] = useState({ url: OFFICIAL_HOME, canGoBack: false, canGoForward: false });
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [issue, setIssue] = useState<PageIssue | null>(null);
  const [error, setError] = useState<BrowserErrorKind | null>(null);
  const [notice, setNotice] = useState<TextKey | null>(null);
  const [homeKey, setHomeKey] = useState(0);
  const [restUntil, setRestUntil] = useState(0);
  const [autoRetried, setAutoRetried] = useState(false);

  const resting = now < restUntil;
  useEffect(() => {
    if (!loading && !resting) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [loading, resting]);

  // One quiet automatic retry after a dropped connection; after that only the person can retry.
  useEffect(() => {
    if (autoRetried || (error !== 'offline' && error !== 'dns' && error !== 'timeout')) return;
    const timer = setTimeout(() => {
      setAutoRetried(true);
      setError(null);
      web.current?.reload();
    }, AUTO_RETRY_MS);
    return () => clearTimeout(timer);
  }, [error, autoRetried]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!nav.canGoBack) return false;
      web.current?.goBack();
      return true;
    });
    return () => sub.remove();
  }, [nav.canGoBack]);

  // One reload when the person comes back to the app after the connection failed (for example after turning on data).
  useEffect(() => {
    if (error !== 'offline' && error !== 'dns' && error !== 'timeout') return;
    const sub = AppState.addEventListener('change', (next) => {
      if (next !== 'active') return;
      setError(null);
      web.current?.reload();
    });
    return () => sub.remove();
  }, [error]);

  const kind = siteKind(nav.url);
  const level = loadLevel(loading && startedAt ? now - startedAt : null, issue === 'gatewayTimeout' ? 504 : null);
  let host = '';
  try {
    host = new URL(nav.url).hostname;
  } catch {
    host = nav.url;
  }

  const onNavigation = (state: WebViewNavigation) => {
    setNav({ url: state.url, canGoBack: state.canGoBack, canGoForward: state.canGoForward });
  };

  const openInApp = (url: string) => {
    const target = intentToAppUrl(url);
    if (!target) {
      setNotice('m.noApp');
      return;
    }
    Linking.openURL(target).catch(() => setNotice('m.noApp'));
  };

  // Navigating inside the same page window keeps the site's own sign-in; rebuilding it would log the person out.
  const goHome = () => {
    setError(null);
    setAutoRetried(false);
    setIssue(null);
    web.current?.injectJavaScript(`window.location.assign(${JSON.stringify(OFFICIAL_HOME)}); true;`);
  };

  const openNetworkSettings = () => {
    Linking.sendIntent('android.settings.WIRELESS_SETTINGS').catch(() => setNotice('m.noApp'));
  };

  const tryAgain = () => {
    if (Date.now() < restUntil) {
      setNotice('m.cooldown');
      return;
    }
    setError(null);
    setAutoRetried(false);
    web.current?.reload();
  };

  const siteBadge =
    kind === 'official'
      ? { icon: 'verified-user' as const, color: colors.green700, label: t('tb.officialSite') }
      : kind === 'payment'
        ? { icon: 'lock' as const, color: colors.blue700, label: t('m.payment') }
        : { icon: 'warning' as const, color: colors.amber700, label: t('tb.notOfficial') };

  return (
    <View style={styles.flex}>
      <View style={styles.toolbar}>
        <IconButton icon="arrow-back" label={t('tb.back')} disabled={!nav.canGoBack} onPress={() => web.current?.goBack()} />
        <IconButton
          icon="arrow-forward"
          label={t('tb.forward')}
          disabled={!nav.canGoForward}
          onPress={() => web.current?.goForward()}
        />
        {loading ? (
          <IconButton icon="close" label={t('tb.stop')} onPress={() => web.current?.stopLoading()} />
        ) : (
          <IconButton icon="refresh" label={t('tb.reload')} disabled={resting} onPress={tryAgain} />
        )}
        <IconButton icon="home" label={t('tb.home')} onPress={goHome} />
        <View style={styles.address} accessibilityLabel={`${siteBadge.label}: ${host}`}>
          <MaterialIcons name={siteBadge.icon} size={20} color={siteBadge.color} />
          <View style={styles.flex}>
            <Txt size={12} weight="bold" color={siteBadge.color} lines={1}>
              {siteBadge.label}
            </Txt>
            <Txt size={12} color={palette.textMuted} lines={1}>
              {host}
            </Txt>
          </View>
        </View>
      </View>
      {loading && <View style={[styles.progress, { width: `${Math.max(progress, 0.05) * 100}%` }]} />}

      <View style={styles.banners}>
        {issue && <Notice textKey={ISSUE_TEXT[issue]} tone={issue === 'human' ? 'info' : 'warning'} icon={issue === 'human' ? 'extension' : 'error-outline'} />}
        {issue === 'human' && <Notice textKey="verify.hint" tone="info" icon="shield" />}
        {(level === 'SLOW' || level === 'EXTENDED') && <Notice textKey="m.waitHint" tone="warning" icon="hourglass-top" />}
        {level === 'WAITING' && <Notice textKey="load.WAITING" tone="info" icon="hourglass-empty" />}
        {resting && !loading && (
          <Txt size={14} weight="bold" color={palette.textMuted}>
            {t('m.refreshReady')} {Math.max(1, Math.ceil((restUntil - now) / 1000))}s
          </Txt>
        )}
        {error && !autoRetried && error !== 'certificate' && error !== 'other' && (
          <Notice textKey="m.autoRetry" tone="info" icon="autorenew" />
        )}
        {notice && <Notice textKey={notice} tone="warning" />}
      </View>

      <View style={styles.flex}>
        <WebView
          key={homeKey}
          ref={web}
          source={{ uri: OFFICIAL_HOME }}
          style={styles.flex}
          originWhitelist={['https://*', 'about:*', 'blob:*', 'data:*']}
          onShouldStartLoadWithRequest={(request) => {
            const decision = decideLink(request.url, request.isTopFrame, kind);
            if (decision === 'external') openInApp(request.url);
            if (decision === 'block' && request.isTopFrame) setNotice('m.oneSite');
            return decision === 'load';
          }}
          onNavigationStateChange={onNavigation}
          onLoadStart={() => {
            setLoading(true);
            setStartedAt(Date.now());
            setNow(Date.now());
            setIssue(null);
            setNotice(null);
          }}
          onLoadProgress={(e) => setProgress(e.nativeEvent.progress)}
          onLoadEnd={() => {
            setLoading(false);
            setStartedAt(null);
            setRestUntil((until) => Math.max(until, Date.now() + REFRESH_REST_MS));
            setNow(Date.now());
          }}
          onHttpError={(e) => {
            const found = pageIssueFromStatus(e.nativeEvent.statusCode, siteKind(e.nativeEvent.url) === 'official');
            setIssue(found);
            if (found === 'busy' || found === 'gatewayTimeout') setRestUntil(Date.now() + BUSY_REST_MS);
          }}
          onError={(e) => setError(errorKindFromCode(e.nativeEvent.code))}
          onRenderProcessGone={() => {
            setLoading(false);
            setError('crashed');
            setHomeKey((k) => k + 1);
          }}
          renderError={() => <View />}
          setSupportMultipleWindows={false}
          javaScriptEnabled
          domStorageEnabled
          thirdPartyCookiesEnabled
          allowFileAccess={false}
          allowFileAccessFromFileURLs={false}
          allowUniversalAccessFromFileURLs={false}
          mixedContentMode="never"
          geolocationEnabled={false}
          mediaPlaybackRequiresUserAction
          setBuiltInZoomControls
          setDisplayZoomControls={false}
          cacheEnabled
          cacheMode="LOAD_DEFAULT"
          androidLayerType="hardware"
          overScrollMode="never"
        />
        {error && (
          <View style={styles.errorCover}>
            <MaterialIcons name={error === 'offline' ? 'wifi-off' : 'error-outline'} size={64} color={colors.red500} />
            <Notice textKey={ERROR_TEXT[error]} tone="error" />
            <BigButton label={t('act.tryAgain')} icon="refresh" onPress={tryAgain} style={{ alignSelf: 'stretch' }} />
            <BigButton label={t('tb.home')} icon="home" tone="outline" onPress={goHome} style={{ alignSelf: 'stretch' }} />
            {(error === 'dns' || error === 'offline' || error === 'timeout') && (
              <>
                <Notice textKey="m.dnsTip" tone="info" icon="dns" />
                <BigButton label={t('m.netSettings')} icon="settings" tone="outline" onPress={openNetworkSettings} style={{ alignSelf: 'stretch' }} />
              </>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingVertical: 4,
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderColor: palette.border,
  },
  address: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: palette.background,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginHorizontal: 4,
  },
  progress: { height: 3, backgroundColor: palette.accent },
  banners: { gap: 8, paddingHorizontal: 12, paddingTop: 8 },
  errorCover: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: palette.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
});
