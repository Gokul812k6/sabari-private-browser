import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useRef, useState, type ComponentType, type Ref } from 'react';
import { ActivityIndicator, BackHandler, Linking, StyleSheet, View } from 'react-native';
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
import { StepStrip } from './StepStrip';

// The package's default typing merges iOS, Android and Windows props into an unusable type; this app is Android-only.
const WebView = WebViewBase as unknown as ComponentType<AndroidWebViewProps & { ref?: Ref<WebViewBase> }>;

const ISSUE_TEXT: Record<PageIssue, TextKey> = {
  human: 'verify.human',
  signIn: 'm.signIn',
  refused: 'm.refused',
  busy: 'm.busy',
  gatewayTimeout: 'err.timeout',
};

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
export function SiteScreen({ active }: { active: boolean }) {
  const { t, say, preferences } = useApp();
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

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    if (!active) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!nav.canGoBack) return false;
      web.current?.goBack();
      return true;
    });
    return () => sub.remove();
  }, [active, nav.canGoBack]);

  useEffect(() => {
    if (issue) say(ISSUE_TEXT[issue]);
  }, [issue, say]);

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

  const goHome = () => {
    setError(null);
    setIssue(null);
    setNav({ url: OFFICIAL_HOME, canGoBack: false, canGoForward: false });
    setHomeKey((k) => k + 1);
  };

  const tryAgain = () => {
    setError(null);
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
          <IconButton icon="refresh" label={t('tb.reload')} onPress={tryAgain} />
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
        <IconButton icon="open-in-browser" label={t('tb.external')} onPress={() => void Linking.openURL(nav.url)} />
      </View>
      {loading && <View style={[styles.progress, { width: `${Math.max(progress, 0.05) * 100}%` }]} />}

      <StepStrip />

      <View style={styles.banners}>
        {issue && <Notice textKey={ISSUE_TEXT[issue]} tone={issue === 'human' ? 'info' : 'warning'} icon={issue === 'human' ? 'extension' : 'error-outline'} />}
        {issue === 'human' && <Notice textKey="verify.hint" tone="info" icon="shield" />}
        {(level === 'SLOW' || level === 'EXTENDED') && <Notice textKey="m.waitHint" tone="warning" icon="hourglass-top" />}
        {level === 'WAITING' && <Notice textKey="load.WAITING" tone="info" icon="hourglass-empty" />}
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
            const decision = decideLink(request.url);
            if (decision === 'external') openInApp(request.url);
            if (decision === 'block' && request.isTopFrame) setNotice('err.blocked');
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
          }}
          onHttpError={(e) => setIssue(pageIssueFromStatus(e.nativeEvent.statusCode, siteKind(e.nativeEvent.url) === 'official'))}
          onError={(e) => setError(errorKindFromCode(e.nativeEvent.code))}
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
          textZoom={Math.round(preferences.textScale * 100)}
          startInLoadingState
          renderLoading={() => (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color={palette.accent} />
            </View>
          )}
        />
        {error && (
          <View style={styles.errorCover}>
            <MaterialIcons name={error === 'offline' ? 'wifi-off' : 'error-outline'} size={64} color={colors.red500} />
            <Notice textKey={ERROR_TEXT[error]} tone="error" />
            <BigButton label={t('act.tryAgain')} icon="refresh" onPress={tryAgain} style={{ alignSelf: 'stretch' }} />
            <BigButton label={t('tb.home')} icon="home" tone="outline" onPress={goHome} style={{ alignSelf: 'stretch' }} />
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
  loading: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.background },
  errorCover: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: palette.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
});
