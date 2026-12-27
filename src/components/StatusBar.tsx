import ShieldRounded from '@mui/icons-material/ShieldRounded';
import { Box, Stack, Typography } from '@mui/material';
import { useApp } from '../lib/app-state';
import { useLoadLevel } from '../lib/hooks';
import { LOAD_LEVEL_COLOR } from '../diagnostics/labels';

function Dot({ color }: { color: string }) {
  return <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />;
}

export function StatusBar() {
  const { api, summary, status, t } = useApp();
  const web = api.platform === 'web';
  const { level, elapsedMs } = useLoadLevel();
  const online = summary?.online ?? navigator.onLine;
  return (
    <Stack
      direction="row"
     
      spacing={3}
      sx={{ alignItems: 'center', px: 2, height: 32, borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Dot color={online ? 'success.main' : 'error.main'} />
        <Typography variant="caption" sx={{ fontWeight: 600 }}>
          {online ? t('status.online') : t('status.offline')}
        </Typography>
      </Stack>
      {!web && (
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Dot color={LOAD_LEVEL_COLOR[level]} />
        <Typography variant="caption">
          {t(`load.${level}`)}
          {elapsedMs !== null && ` · ${(elapsedMs / 1000).toFixed(0)}s`}
          {elapsedMs === null && status?.lastLoadMs ? ` · ${(status.lastLoadMs / 1000).toFixed(1)}s` : ''}
        </Typography>
      </Stack>
      )}
      <Box sx={{ flex: 1 }} />
      <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
        <ShieldRounded sx={{ fontSize: 16 }} color="success" />
        <Typography variant="caption" color="text.secondary">
          {t(web ? 'web.private' : 'status.private')}
        </Typography>
      </Stack>
    </Stack>
  );
}
