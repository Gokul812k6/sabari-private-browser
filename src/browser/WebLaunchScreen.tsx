import ExtensionRounded from '@mui/icons-material/ExtensionRounded';
import OpenInNewRounded from '@mui/icons-material/OpenInNewRounded';
import { Alert, AlertTitle, Box, Button, Card, Stack, Typography } from '@mui/material';
import { PageBody } from '../components/PageHeader';
import { SpeakButton } from '../components/SpeakButton';
import { useApp } from '../lib/app-state';
import { StepGuide } from './StepGuide';

/** Web pages cannot show another site inside them, so the official site opens in its own tab. */
export function WebLaunchScreen() {
  const { api, t, say } = useApp();
  const open = () => {
    void api.browser.home();
    say('web.open');
  };

  return (
    <Stack sx={{ flex: 1, minWidth: 0, minHeight: 0 }}>
      <StepGuide />
      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        <PageBody>
          <Card sx={{ p: { xs: 3, md: 5 }, mt: { xs: 1, md: 3 }, textAlign: 'center' }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'center' }}>
              <Typography variant="h4">{t('web.title')}</Typography>
              <SpeakButton textKey="web.title" />
            </Stack>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'center', mt: 1.5 }}>
              <Typography color="text.secondary" sx={{ maxWidth: 560 }}>
                {t('web.body')}
              </Typography>
              <SpeakButton textKey="web.body" size="small" />
            </Stack>
            <Button
              variant="contained"
              color="secondary"
              size="large"
              endIcon={<OpenInNewRounded />}
              onClick={open}
              sx={{ mt: 4, px: 5, py: 2, fontSize: '1.2em', transition: 'transform 150ms', '&:hover': { transform: 'translateY(-1px)' } }}
            >
              {t('web.open')}
            </Button>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              sabarimalaonline.org
            </Typography>
          </Card>
          <Alert
            severity="info"
            icon={<ExtensionRounded />}
            action={<SpeakButton textKey="web.verifyBody" />}
            sx={{ mt: 3, alignItems: 'center' }}
          >
            <AlertTitle sx={{ fontWeight: 700 }}>{t('web.verifyTitle')}</AlertTitle>
            {t('web.verifyBody')}
          </Alert>
        </PageBody>
      </Box>
    </Stack>
  );
}
