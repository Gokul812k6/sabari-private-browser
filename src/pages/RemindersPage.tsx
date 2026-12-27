import AlarmAddRounded from '@mui/icons-material/AlarmAddRounded';
import AlarmOnRounded from '@mui/icons-material/AlarmOnRounded';
import AlarmRounded from '@mui/icons-material/AlarmRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import { Box, Button, Card, IconButton, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { PageBody, PageHeader } from '../components/PageHeader';
import { useApp } from '../lib/app-state';

function toLocalInput(ms: number) {
  const d = new Date(ms - new Date().getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
}

export function RemindersPage() {
  const { api, reminders, setReminders, preferences, t, notify } = useApp();
  const [title, setTitle] = useState('Sabarimala ticket booking');
  const [when, setWhen] = useState(() => toLocalInput(Date.now() + 60 * 60 * 1000));
  const at = new Date(when).getTime();
  const valid = title.trim().length > 0 && Number.isFinite(at) && at > Date.now();

  const add = async () => {
    try {
      setReminders(await api.reminders.create({ title: title.trim(), at }));
      notify(t('common.saved'));
    } catch {
      notify('Could not add the reminder. Choose a future time.');
    }
  };
  const remove = async (id: string) => {
    try {
      setReminders(await api.reminders.remove(id));
    } catch {
      notify('Could not delete.');
    }
  };

  const sorted = [...reminders].sort((a, b) => Number(a.fired) - Number(b.fired) || a.at - b.at);
  const locale = `${preferences.language}-IN`;

  return (
    <PageBody>
      <PageHeader title="rem.title" help="rem.help" />
      <Card sx={{ p: 3, mb: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'center' } }}>
          <TextField label={t('rem.what')} value={title} onChange={(e) => setTitle(e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} sx={{ flex: 1 }} />
          <TextField type="datetime-local" label={t('rem.when')} value={when} onChange={(e) => setWhen(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
          <Button variant="contained" color="secondary" size="large" startIcon={<AlarmAddRounded />} disabled={!valid} onClick={() => void add()}>
            {t('rem.add')}
          </Button>
        </Stack>
      </Card>
      <Card>
        {sorted.length === 0 && (
          <Typography color="text.secondary" sx={{ p: 3 }}>
            {t('rem.none')}
          </Typography>
        )}
        {sorted.map((r, i) => (
          <Stack
            key={r.id}
            direction="row"
           
            spacing={2}
            sx={{ alignItems: 'center', px: 3, py: 2, borderTop: i ? 1 : 0, borderColor: 'divider', opacity: r.fired ? 0.6 : 1 }}
          >
            {r.fired ? <AlarmOnRounded color="success" /> : <AlarmRounded color="secondary" />}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography noWrap sx={{ fontWeight: 600 }}>
                {r.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {new Date(r.at).toLocaleString(locale, { dateStyle: 'full', timeStyle: 'short' })} · {r.fired ? t('rem.done') : t('rem.upcoming')}
              </Typography>
            </Box>
            <IconButton aria-label={t('common.delete')} onClick={() => void remove(r.id)}>
              <DeleteOutlineRounded />
            </IconButton>
          </Stack>
        ))}
      </Card>
    </PageBody>
  );
}
