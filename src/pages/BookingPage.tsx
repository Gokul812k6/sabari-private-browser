import AddRounded from '@mui/icons-material/AddRounded';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import FolderOpenRounded from '@mui/icons-material/FolderOpenRounded';
import RadioButtonUncheckedRounded from '@mui/icons-material/RadioButtonUncheckedRounded';
import RemoveRounded from '@mui/icons-material/RemoveRounded';
import {
  Box,
  Button,
  ButtonBase,
  Card,
  Chip,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { BOOKING_STAGES, CHECKLIST_KEYS, type BookingData, type ChecklistKey } from '../types';
import { normalizeDates } from '../types/booking';
import { MAX_PILGRIMS } from '../types/schemas';
import { PageBody, PageHeader } from '../components/PageHeader';
import { SpeakButton } from '../components/SpeakButton';
import { useApp } from '../lib/app-state';
import { ConfirmationDialog } from './ConfirmationDialog';

function DateList({ label, dates, onChange }: { label: string; dates: string[]; onChange(dates: string[]): void }) {
  const { t } = useApp();
  const [draft, setDraft] = useState('');
  const today = new Date().toISOString().slice(0, 10);
  return (
    <Box>
      <Typography sx={{ fontWeight: 600, mb: 1 }}>
        {label}
      </Typography>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb: 1.5, minHeight: 32 }}>
        {dates.map((d) => (
          <Chip key={d} label={d} onDelete={() => onChange(dates.filter((x) => x !== d))} />
        ))}
      </Stack>
      <Stack direction="row" spacing={1}>
        <TextField type="date" value={draft} onChange={(e) => setDraft(e.target.value)} slotProps={{ htmlInput: { min: today } }} />
        <Button
          variant="outlined"
          startIcon={<AddRounded />}
          disabled={!draft || dates.length >= 10}
          onClick={() => {
            onChange(normalizeDates([...dates, draft]));
            setDraft('');
          }}
        >
          {t('book.addDate')}
        </Button>
      </Stack>
    </Box>
  );
}

function Prepare({ booking }: { booking: BookingData }) {
  const { api, setBooking, t, notify, preferences } = useApp();
  const save = async (action: () => Promise<BookingData>) => {
    try {
      setBooking(await action());
    } catch {
      notify('Could not save. Please try again.');
    }
  };
  const toggle = (key: ChecklistKey) =>
    void save(() => api.booking.updateChecklist({ checklist: { [key]: !booking.checklist[key] } }));
  const setPilgrims = (n: number) => void save(() => api.booking.updateChecklist({ pilgrims: Math.min(MAX_PILGRIMS, Math.max(1, n)) }));

  return (
    <Stack spacing={3}>
      <Card sx={{ p: 3 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">{t('book.checklist')}</Typography>
          <SpeakButton textKey="book.checklist" size="small" />
        </Stack>
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          {CHECKLIST_KEYS.map((key) => {
            const done = booking.checklist[key];
            return (
              <Stack key={key} direction="row" sx={{ alignItems: 'center' }}>
                <ButtonBase
                  onClick={() => toggle(key)}
                  aria-pressed={done}
                  sx={{
                    flex: 1,
                    justifyContent: 'flex-start',
                    gap: 1.5,
                    p: preferences.simpleMode ? 2 : 1.5,
                    borderRadius: 2,
                    border: 1,
                    borderColor: done ? 'success.main' : 'divider',
                    color: done ? 'success.main' : 'text.primary',
                    textAlign: 'left',
                    transition: 'border-color 150ms, color 150ms',
                    '&:hover': { borderColor: done ? 'success.main' : 'text.secondary' },
                  }}
                >
                  {done ? <CheckCircleRounded /> : <RadioButtonUncheckedRounded color="disabled" />}
                  <Typography color="inherit" sx={{ fontWeight: 600 }}>
                    {t(`check.${key}`)}
                  </Typography>
                </ButtonBase>
                <SpeakButton textKey={`check.${key}`} size="small" />
              </Stack>
            );
          })}
        </Box>
      </Card>

      <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {t('book.pilgrims')}
        </Typography>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <IconButton size="large" sx={{ border: 1, borderColor: 'divider' }} onClick={() => setPilgrims(booking.pilgrims - 1)} disabled={booking.pilgrims <= 1} aria-label="-">
            <RemoveRounded />
          </IconButton>
          <Typography variant="h4" sx={{ minWidth: 48, textAlign: 'center' }}>
            {booking.pilgrims}
          </Typography>
          <IconButton size="large" sx={{ border: 1, borderColor: 'divider' }} onClick={() => setPilgrims(booking.pilgrims + 1)} disabled={booking.pilgrims >= MAX_PILGRIMS} aria-label="+">
            <AddRounded />
          </IconButton>
        </Stack>
      </Card>

      <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {t('book.dates')}
        </Typography>
        <Stack spacing={3}>
          <DateList
            label={t('book.preferred')}
            dates={booking.preferredDates}
            onChange={(preferred) => void save(() => api.booking.savePreferredDates({ preferred, alternative: booking.alternativeDates }))}
          />
          <DateList
            label={t('book.alternative')}
            dates={booking.alternativeDates}
            onChange={(alternative) => void save(() => api.booking.savePreferredDates({ preferred: booking.preferredDates, alternative }))}
          />
        </Stack>
      </Card>

      {!preferences.simpleMode && (
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            {t('dash.stage')}
          </Typography>
          <Select
            size="small"
            value={booking.stage}
            onChange={(e) => void save(() => api.booking.updateChecklist({ stage: e.target.value as BookingData['stage'] }))}
            sx={{ minWidth: 260 }}
          >
            {BOOKING_STAGES.map((stage) => (
              <MenuItem key={stage} value={stage} disabled={stage === 'CONFIRMED' && !booking.confirmations.length}>
                {t(`stage.${stage}`)}
              </MenuItem>
            ))}
          </Select>
        </Card>
      )}
    </Stack>
  );
}

function Tickets({ booking }: { booking: BookingData }) {
  const { api, setBooking, downloads, t, notify } = useApp();
  const [open, setOpen] = useState(false);
  const remove = async (id: string) => {
    try {
      setBooking(await api.booking.removeConfirmation(id));
    } catch {
      notify('Could not delete.');
    }
  };

  return (
    <Stack spacing={3}>
      <Card sx={{ p: 3 }}>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">{t('book.saved')}</Typography>
          <Button variant="contained" color="secondary" startIcon={<AddRounded />} onClick={() => setOpen(true)}>
            {t('book.confirm.title')}
          </Button>
        </Stack>
        {booking.confirmations.length === 0 && <Typography color="text.secondary">{t('dash.noTickets')}</Typography>}
        <Stack spacing={1.5}>
          {booking.confirmations.map((c) => (
            <Stack key={c.id} direction="row" spacing={2} sx={{ alignItems: 'center', p: 2, border: 1, borderColor: 'success.main', borderRadius: 2 }}>
              <CheckCircleRounded color="success" />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700 }}>{c.reference}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {c.darshanDate} · {c.pilgrims} {t('book.pilgrims').toLowerCase()}
                  {c.note && ` · ${c.note}`}
                </Typography>
              </Box>
              <IconButton aria-label={t('common.delete')} onClick={() => void remove(c.id)}>
                <DeleteOutlineRounded />
              </IconButton>
            </Stack>
          ))}
        </Stack>
      </Card>

      {api.platform === 'desktop' && (
      <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {t('book.downloads')}
        </Typography>
        {downloads.length === 0 && <Typography color="text.secondary">{t('book.noDownloads')}</Typography>}
        <Stack spacing={1}>
          {downloads.map((d) => (
            <Stack key={d.id} direction="row" spacing={2} sx={{ alignItems: 'center', py: 1 }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ fontWeight: 600 }}>
                  {d.fileName}
                </Typography>
                <Typography variant="caption" color={d.state === 'blocked' ? 'error.main' : 'text.secondary'}>
                  {d.state === 'blocked' ? t('book.blocked') : d.state === 'progressing' ? `${Math.round(d.receivedBytes / 1024)} KB` : d.state}
                </Typography>
              </Box>
              {d.state === 'completed' && (
                <>
                  <Button variant="outlined" onClick={() => void api.downloads.open(d.id)}>
                    {t('book.open')}
                  </Button>
                  <IconButton aria-label={t('book.folder')} title={t('book.folder')} onClick={() => void api.downloads.showInFolder(d.id)}>
                    <FolderOpenRounded />
                  </IconButton>
                </>
              )}
            </Stack>
          ))}
        </Stack>
      </Card>
      )}
      {open && <ConfirmationDialog open={open} onClose={() => setOpen(false)} />}
    </Stack>
  );
}

export function BookingPage() {
  const { booking, t } = useApp();
  const [tab, setTab] = useState(0);
  return (
    <PageBody>
      <PageHeader title="nav.booking" help="dash.subtitle" />
      <Tabs value={tab} onChange={(_, v: number) => setTab(v)} textColor="inherit" indicatorColor="secondary" sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Tab label={t('book.checklist')} />
        <Tab label={t('dash.tickets')} />
      </Tabs>
      {!booking ? null : tab === 0 ? <Prepare booking={booking} /> : <Tickets booking={booking} />}
    </PageBody>
  );
}
