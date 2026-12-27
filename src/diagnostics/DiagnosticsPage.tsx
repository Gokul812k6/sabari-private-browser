import DeleteSweepRounded from '@mui/icons-material/DeleteSweepRounded';
import SaveAltRounded from '@mui/icons-material/SaveAltRounded';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useApp } from '../lib/app-state';
import { CLASSIFICATION_INFO, formatMs } from './labels';

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card sx={{ p: 2, flex: 1, minWidth: 140 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h5" sx={{ mt: 0.5 }}>
        {value}
      </Typography>
    </Card>
  );
}

export function DiagnosticsPage() {
  const { api, summary, events, t, notify } = useApp();

  const exportReport = async () => {
    try {
      const { saved } = await api.diagnostics.exportSanitized();
      if (saved) notify(t('common.saved'));
    } catch {
      notify('Could not save the report.');
    }
  };

  return (
    <Box sx={{ flex: 1, overflowY: 'auto', p: { xs: 2, md: 4 } }}>
      <Stack direction="row" spacing={2} useFlexGap sx={{ alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h4">{t('diag.title')}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            {t('diag.help')}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<DeleteSweepRounded />} onClick={() => void api.diagnostics.clear()}>
            {t('diag.clear')}
          </Button>
          <Button variant="contained" startIcon={<SaveAltRounded />} onClick={() => void exportReport()}>
            {t('diag.export')}
          </Button>
        </Stack>
      </Stack>

      <Alert severity="info" sx={{ mt: 3 }}>
        {t('diag.notice')}
      </Alert>

      <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', mt: 3 }} useFlexGap>
        <Stat label={t('diag.total')} value={summary?.total ?? 0} />
        <Stat label={t('diag.pending')} value={summary?.pending ?? 0} />
        <Stat label={t('diag.failed')} value={summary?.failed ?? 0} />
        <Stat label={t('diag.avg')} value={formatMs(summary?.averageMs)} />
        <Stat label={t('diag.verification')} value={summary?.verificationEvents ?? 0} />
      </Stack>

      <Typography variant="h6" sx={{ mt: 4, mb: 1.5 }}>
        {t('diag.responses')}
      </Typography>
      <TableContainer component={Card}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Status</TableCell>
              <TableCell>Meaning</TableCell>
              <TableCell>Address</TableCell>
              <TableCell>Type</TableCell>
              <TableCell align="right">Time</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {events.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography color="text.secondary" sx={{ py: 2 }}>
                    {t('diag.empty')}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {events.map((e) => {
              const info = CLASSIFICATION_INFO[e.classification];
              return (
                <TableRow key={e.id} hover>
                  <TableCell>{e.status ?? '—'}</TableCell>
                  <TableCell>
                    <Chip size="small" color={info.tone} variant="outlined" label={info.label} />
                  </TableCell>
                  <TableCell sx={{ maxWidth: 420 }}>
                    <Typography variant="body2" noWrap title={`${e.host}${e.path}`}>
                      <Box component="span" sx={{ color: e.official ? 'text.primary' : 'text.secondary', fontWeight: 600 }}>
                        {e.host}
                      </Box>
                      {e.path}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {e.method} · {e.resourceType}
                  </TableCell>
                  <TableCell align="right">{formatMs(e.durationMs)}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
