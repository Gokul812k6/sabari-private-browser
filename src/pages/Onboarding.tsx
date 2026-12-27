import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { Box, Button, Stack, Typography } from '@mui/material';
import { SpeakButton } from '../components/SpeakButton';
import { useApp } from '../lib/app-state';
import { LanguagePicker } from './SettingsPage';

export function Onboarding() {
  const { updatePreferences, setSection, t } = useApp();
  return (
    <Stack sx={{ alignItems: 'center', justifyContent: 'center', flex: 1, overflowY: 'auto', p: 4 }}>
      <Box sx={{ width: '100%', maxWidth: 720 }}>
        <Typography variant="h4" color="secondary.main" sx={{ textAlign: 'center' }}>
          {t('dash.welcome')}
        </Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'center', mt: 2, mb: 4 }}>
          <Typography variant="h5">{t('lang.choose')}</Typography>
          <SpeakButton textKey="lang.choose" />
        </Stack>
        <LanguagePicker />
        <Stack sx={{ alignItems: 'center', mt: 5 }}>
          <Button
            variant="contained"
            color="secondary"
            size="large"
            endIcon={<ArrowForwardRounded />}
            sx={{ px: 6, py: 1.5, fontSize: '1.1em' }}
            onClick={() => {
              void updatePreferences({ onboarded: true });
              setSection('dashboard');
            }}
          >
            {t('onboard.continue')}
          </Button>
        </Stack>
      </Box>
    </Stack>
  );
}
