import { Box, Chip, Divider, LinearProgress, Stack, Typography } from '@mui/material';
import { checklistProgress } from '../types/booking';
import { useApp } from '../lib/app-state';
import { useLoadLevel } from '../lib/hooks';
import { CLASSIFICATION_INFO, LOAD_LEVEL_COLOR, formatMs } from './labels';

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between', py: 0.5 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {value}
      </Typography>
    </Stack>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="overline" color="text.secondary">
        {title}
      </Typography>
      {children}
    </Box>
  );
}

export function SidePanel() {
  const { summary, events, status, booking, t, setSection } = useApp();
  const { level, elapsedMs } = useLoadLevel();
  const verification = summary?.verification.required ?? 'none';
  const recent = events.filter((e) => e.official).slice(0, 8);
  const progress = booking ? checklistProgress(booking) : null;

  return (
    <Box
      component="aside"
      sx={{ width: 320, flexShrink: 0, borderLeft: 1, borderColor: 'divider', bgcolor: 'background.paper', overflowY: 'auto' }}
    >
      <Section title={t('diag.loading')}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', py: 0.5 }}>
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: LOAD_LEVEL_COLOR[level] }} />
          <Typography sx={{ fontWeight: 700 }}>{t(`load.${level}`)}</Typography>
        </Stack>
        <Row label={t('diag.lastLoad')} value={formatMs(elapsedMs ?? status?.lastLoadMs)} />
        <Row label={t('diag.avg')} value={formatMs(summary?.averageMs)} />
      </Section>
      <Divider />
      <Section title={t('diag.verification')}>
        <Chip
          sx={{ mt: 0.5 }}
          color={verification === 'none' ? 'success' : 'warning'}
          variant={verification === 'none' ? 'outlined' : 'filled'}
          label={verification === 'none' ? t('diag.verifyNone') : verification === 'human' ? t('verify.human') : t('verify.browser')}
        />
      </Section>
      <Divider />
      <Section title={t('diag.title')}>
        <Row label={t('diag.total')} value={summary?.total ?? 0} />
        <Row label={t('diag.pending')} value={summary?.pending ?? 0} />
        <Row label={t('diag.failed')} value={summary?.failed ?? 0} />
      </Section>
      <Divider />
      <Section title={t('diag.responses')}>
        {recent.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            {t('diag.empty')}
          </Typography>
        )}
        <Stack spacing={0.75} sx={{ mt: 0.5 }}>
          {recent.map((e) => {
            const info = CLASSIFICATION_INFO[e.classification];
            return (
              <Stack key={e.id} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Chip size="small" label={e.status ?? '—'} color={info.tone} variant="outlined" sx={{ minWidth: 48 }} />
                <Typography variant="caption" noWrap sx={{ flex: 1, minWidth: 0 }} title={e.path}>
                  {e.path}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatMs(e.durationMs)}
                </Typography>
              </Stack>
            );
          })}
        </Stack>
      </Section>
      <Divider />
      {progress && (
        <Section title={t('dash.checklist')}>
          <Stack
            spacing={1}
            onClick={() => setSection('booking')}
            sx={{ cursor: 'pointer', mt: 0.5, '&:hover .MuiLinearProgress-bar': { opacity: 0.8 } }}
          >
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {progress.done} / {progress.total}
            </Typography>
            <LinearProgress variant="determinate" color="success" value={(progress.done / progress.total) * 100} />
          </Stack>
        </Section>
      )}
    </Box>
  );
}
