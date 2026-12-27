import AlarmRounded from '@mui/icons-material/AlarmRounded';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import CalendarMonthRounded from '@mui/icons-material/CalendarMonthRounded';
import ChecklistRounded from '@mui/icons-material/ChecklistRounded';
import ConfirmationNumberRounded from '@mui/icons-material/ConfirmationNumberRounded';
import FlagRounded from '@mui/icons-material/FlagRounded';
import { Box, Button, Card, CardActionArea, LinearProgress, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { checklistProgress } from '../types/booking';
import { PageBody } from '../components/PageHeader';
import { SpeakButton } from '../components/SpeakButton';
import { useApp, type Section } from '../lib/app-state';

function Tile({ icon, title, children, to }: { icon: ReactNode; title: string; children: ReactNode; to: Section }) {
  const { setSection } = useApp();
  return (
    <Card sx={{ transition: 'border-color 150ms', '&:hover': { borderColor: 'text.secondary' } }}>
      <CardActionArea onClick={() => setSection(to)} sx={{ p: 2.5, height: '100%', alignItems: 'flex-start' }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'text.secondary', mb: 1.5 }}>
          {icon}
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
        </Stack>
        {children}
      </CardActionArea>
    </Card>
  );
}

function formatDate(iso: string, language: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(`${language}-IN`, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function Dashboard() {
  const { api, booking, reminders, preferences, setSection, t } = useApp();
  const progress = booking ? checklistProgress(booking) : { done: 0, total: 7 };
  const next = reminders.filter((r) => !r.fired && r.at > Date.now()).sort((a, b) => a.at - b.at)[0];
  const lang = preferences.language;

  const start = () => {
    setSection('browser');
    void api.browser.home();
  };

  return (
    <PageBody>
      <Box sx={{ py: { xs: 2, md: 4 } }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography variant="h4" color="secondary.main">
            {t('dash.welcome')}
          </Typography>
          <SpeakButton textKey="dash.welcome" />
        </Stack>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          {t('dash.subtitle')}
        </Typography>
        <Button
          size="large"
          variant="contained"
          color="secondary"
          endIcon={<ArrowForwardRounded />}
          onClick={start}
          sx={{ mt: 3, px: 4, py: 1.5, fontSize: '1.1em' }}
        >
          {t('dash.start')}
        </Button>
      </Box>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3, 1fr)' } }}>
        <Tile icon={<FlagRounded />} title={t('dash.stage')} to="browser">
          <Typography variant="h6">{t(`stage.${booking?.stage ?? 'NOT_STARTED'}`)}</Typography>
        </Tile>
        <Tile icon={<ChecklistRounded />} title={t('dash.checklist')} to="booking">
          <Typography variant="h6">
            {progress.done} / {progress.total}
          </Typography>
          <LinearProgress variant="determinate" color="success" value={(progress.done / progress.total) * 100} sx={{ mt: 1.5, height: 6, borderRadius: 3, width: '100%' }} />
        </Tile>
        <Tile icon={<CalendarMonthRounded />} title={t('dash.dates')} to="booking">
          <Typography variant="h6">
            {booking?.preferredDates.length ? booking.preferredDates.map((d) => formatDate(d, lang)).join(', ') : t('dash.noDates')}
          </Typography>
        </Tile>
        <Tile icon={<AlarmRounded />} title={t('dash.nextReminder')} to="reminders">
          <Typography variant="h6">{next ? next.title : t('dash.noReminder')}</Typography>
          {next && (
            <Typography variant="body2" color="text.secondary">
              {new Date(next.at).toLocaleString(`${lang}-IN`, { dateStyle: 'medium', timeStyle: 'short' })}
            </Typography>
          )}
        </Tile>
        <Tile icon={<ConfirmationNumberRounded />} title={t('dash.tickets')} to="booking">
          {booking?.confirmations.length ? (
            booking.confirmations.slice(0, 3).map((c) => (
              <Typography key={c.id} variant="h6">
                {c.reference}
              </Typography>
            ))
          ) : (
            <Typography variant="h6">{t('dash.noTickets')}</Typography>
          )}
        </Tile>
      </Box>
    </PageBody>
  );
}
