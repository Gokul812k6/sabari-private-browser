import CloudOffRounded from '@mui/icons-material/CloudOffRounded';
import ExtensionRounded from '@mui/icons-material/ExtensionRounded';
import HourglassTopRounded from '@mui/icons-material/HourglassTopRounded';
import { Alert, AlertTitle, Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import { useEffect } from 'react';
import type { BrowserErrorKind } from '../types';
import type { StringKey } from '../i18n/strings';
import { SpeakButton } from '../components/SpeakButton';
import { useApp } from '../lib/app-state';
import { useLoadLevel } from '../lib/hooks';
import { SiteViewport } from './SiteViewport';
import { StepGuide } from './StepGuide';

function VerificationBanner({ kind }: { kind: 'browser' | 'human' }) {
  const { t } = useApp();
  const key: StringKey = kind === 'human' ? 'verify.human' : 'verify.browser';
  return (
    <Alert
      severity={kind === 'human' ? 'warning' : 'info'}
      icon={kind === 'human' ? <ExtensionRounded /> : <HourglassTopRounded />}
      action={<SpeakButton textKey={key} />}
      sx={{ borderRadius: 0, borderBottom: 1, borderColor: 'divider', alignItems: 'center' }}
    >
      <AlertTitle sx={{ fontWeight: 700, mb: 0 }}>{t(key)}</AlertTitle>
      <Typography variant="body2">{t('verify.hint')}</Typography>
    </Alert>
  );
}

function PageProblem({ kind }: { kind: BrowserErrorKind }) {
  const { api, t } = useApp();
  const key = `err.${kind}` as StringKey;
  return (
    <Stack spacing={2} sx={{ alignItems: 'center', justifyContent: 'center', position: 'absolute', inset: 0, p: 4, textAlign: 'center' }}>
      <CloudOffRounded sx={{ fontSize: 72, color: 'text.disabled' }} />
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Typography variant="h5">{t(key)}</Typography>
        <SpeakButton textKey={key} />
      </Stack>
      <Stack direction="row" spacing={2}>
        <Button variant="contained" size="large" onClick={() => void api.browser.reload()}>
          {t('act.tryAgain')}
        </Button>
        <Button variant="outlined" size="large" onClick={() => void api.browser.home()}>
          {t('tb.home')}
        </Button>
      </Stack>
    </Stack>
  );
}

export function BrowserScreen() {
  const { api, status, summary, preferences, covered, say } = useApp();
  const { level } = useLoadLevel();
  const verification = summary?.verification.required ?? 'none';
  const error = status?.error ?? null;

  useEffect(
    () =>
      api.on('verification:required', ({ kind }) => say(kind === 'human' ? 'verify.human' : 'verify.browser')),
    [api, say],
  );

  const barColor = level === 'SLOW' ? 'warning' : level === 'EXTENDED' || level === 'GATEWAY_TIMEOUT' ? 'error' : 'secondary';

  return (
    <Stack sx={{ flex: 1, minWidth: 0, minHeight: 0 }}>
      {verification !== 'none' && <VerificationBanner kind={verification} />}
      {preferences.simpleMode && <StepGuide />}
      <Box sx={{ height: 3, flexShrink: 0 }}>
        {status?.isLoading && <LinearProgress color={barColor} sx={{ height: 3 }} />}
      </Box>
      <Box sx={{ flex: 1, position: 'relative', minHeight: 0 }}>
        <SiteViewport visible={!error && !covered} />
        {error && <PageProblem kind={error.kind} />}
      </Box>
    </Stack>
  );
}
