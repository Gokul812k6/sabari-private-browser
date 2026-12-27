import { Box, Button, ButtonBase, Card, Dialog, DialogActions, DialogContent, DialogTitle, Slider, Stack, Switch, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { LANGUAGES, type Language, type Preferences } from '../types';
import { LANGUAGE_NAMES } from '../i18n/strings';
import { PageBody, PageHeader } from '../components/PageHeader';
import { useApp } from '../lib/app-state';
import { speak } from '../lib/voice';

export function LanguagePicker({ onPick }: { onPick?(language: Language): void }) {
  const { preferences, updatePreferences } = useApp();
  return (
    <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr)' } }}>
      {LANGUAGES.map((lang) => {
        const active = preferences.language === lang;
        return (
          <ButtonBase
            key={lang}
            onClick={() => {
              void updatePreferences({ language: lang });
              if (preferences.voice) speak(lang, 'lang.choose');
              onPick?.(lang);
            }}
            aria-pressed={active}
            sx={{
              py: 2.5,
              borderRadius: 2,
              border: 2,
              borderColor: active ? 'secondary.main' : 'divider',
              bgcolor: active ? 'action.selected' : 'transparent',
              transition: 'border-color 150ms',
              '&:hover': { borderColor: active ? 'secondary.main' : 'text.secondary' },
            }}
          >
            <Typography variant="h6">{LANGUAGE_NAMES[lang]}</Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
}

function Setting({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'center' }, justifyContent: 'space-between', py: 2 }}>
      <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
      <Box>{children}</Box>
    </Stack>
  );
}

export function SettingsPage() {
  const { api, preferences, updatePreferences, status, t, notify } = useApp();
  const web = api.platform === 'web';
  const [confirmClear, setConfirmClear] = useState(false);
  const toggle = (key: keyof Preferences) => (
    <Switch checked={Boolean(preferences[key])} onChange={(e) => void updatePreferences({ [key]: e.target.checked })} color="secondary" />
  );

  const clear = async () => {
    setConfirmClear(false);
    try {
      await api.browser.clearSession();
      notify(t('set.clearDone'));
    } catch {
      notify('Could not clear website data.');
    }
  };

  return (
    <PageBody>
      <PageHeader title="set.title" />
      <Card sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {t('set.language')}
        </Typography>
        <LanguagePicker />
        {preferences.language !== 'en' && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Some advanced screens are shown in English.
          </Typography>
        )}
      </Card>
      <Card sx={{ px: 3, py: 1, mb: 3 }}>
        <Setting title={t('set.simple')}>{toggle('simpleMode')}</Setting>
        <Setting title={t('set.voice')}>{toggle('voice')}</Setting>
        <Setting title={t('set.notifications')}>{toggle('notifications')}</Setting>
        <Setting title={t('set.theme')}>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={preferences.theme}
            onChange={(_, v: Preferences['theme'] | null) => v && void updatePreferences({ theme: v })}
          >
            <ToggleButton value="light">{t('set.light')}</ToggleButton>
            <ToggleButton value="dark">{t('set.dark')}</ToggleButton>
            <ToggleButton value="system">{t('set.system')}</ToggleButton>
          </ToggleButtonGroup>
        </Setting>
        <Setting title={t('set.textSize')}>
          <Slider
            sx={{ width: 240 }}
            color="secondary"
            min={0.9}
            max={1.6}
            step={0.1}
            marks
            value={preferences.textScale}
            valueLabelDisplay="auto"
            valueLabelFormat={(v) => `${Math.round(v * 100)}%`}
            onChangeCommitted={(_, v) => void updatePreferences({ textScale: v as number })}
          />
        </Setting>
        {!web && (
        <Setting title={t('set.zoom')}>
          <Slider
            sx={{ width: 240 }}
            color="secondary"
            min={0.5}
            max={2}
            step={0.1}
            marks
            defaultValue={status?.zoom ?? preferences.zoom}
            valueLabelDisplay="auto"
            valueLabelFormat={(v) => `${Math.round(v * 100)}%`}
            onChangeCommitted={(_, v) => void api.browser.setZoom(v as number)}
          />
        </Setting>
        )}
      </Card>
      {!web && (
      <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          {t('set.privacy')}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {t('status.private')}
        </Typography>
        <Button variant="outlined" color="error" onClick={() => setConfirmClear(true)}>
          {t('set.clear')}
        </Button>
      </Card>
      )}
      <Dialog open={confirmClear} onClose={() => setConfirmClear(false)} maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 700 }}>{t('set.clear')}</DialogTitle>
        <DialogContent>
          <Typography>{t('set.clearConfirm')}</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmClear(false)}>{t('common.cancel')}</Button>
          <Button variant="contained" color="error" onClick={() => void clear()}>
            {t('set.clear')}
          </Button>
        </DialogActions>
      </Dialog>
    </PageBody>
  );
}
