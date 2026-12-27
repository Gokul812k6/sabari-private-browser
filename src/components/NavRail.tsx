import AlarmRounded from '@mui/icons-material/AlarmRounded';
import ConfirmationNumberRounded from '@mui/icons-material/ConfirmationNumberRounded';
import DashboardRounded from '@mui/icons-material/DashboardRounded';
import LanguageRounded from '@mui/icons-material/LanguageRounded';
import NetworkCheckRounded from '@mui/icons-material/NetworkCheckRounded';
import SettingsRounded from '@mui/icons-material/SettingsRounded';
import { ButtonBase, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import type { StringKey } from '../i18n/strings';
import { useApp, type Section } from '../lib/app-state';
import { useHoverSpeech } from '../lib/hooks';

const ITEMS: { section: Section; label: StringKey; icon: ReactNode; advanced?: boolean; desktopOnly?: boolean }[] = [
  { section: 'browser', label: 'nav.browser', icon: <LanguageRounded /> },
  { section: 'dashboard', label: 'nav.dashboard', icon: <DashboardRounded /> },
  { section: 'booking', label: 'nav.booking', icon: <ConfirmationNumberRounded /> },
  { section: 'reminders', label: 'nav.reminders', icon: <AlarmRounded /> },
  { section: 'diagnostics', label: 'nav.diagnostics', icon: <NetworkCheckRounded />, advanced: true, desktopOnly: true },
  { section: 'settings', label: 'nav.settings', icon: <SettingsRounded /> },
];

function NavItem({ item }: { item: (typeof ITEMS)[number] }) {
  const { section, setSection, t, say, preferences } = useApp();
  const speech = useHoverSpeech(item.label);
  const active = section === item.section;
  return (
    <ButtonBase
      onClick={() => {
        setSection(item.section);
        if (preferences.simpleMode) say(item.label);
      }}
      aria-current={active ? 'page' : undefined}
      {...speech}
      sx={{
        flexDirection: 'column',
        gap: 0.5,
        py: 1.25,
        px: 0.5,
        width: '100%',
        borderRadius: 2,
        color: active ? 'text.primary' : 'text.secondary',
        bgcolor: active ? 'action.selected' : 'transparent',
        transition: 'background-color 120ms, color 120ms',
        '&:hover': { bgcolor: active ? 'action.selected' : 'action.hover', color: 'text.primary' },
        '& svg': { fontSize: preferences.simpleMode ? 32 : 24, color: active ? 'secondary.main' : 'inherit' },
      }}
    >
      {item.icon}
      <Typography variant="caption" sx={{ fontWeight: 600, textAlign: 'center', lineHeight: 1.2 }}>
        {t(item.label)}
      </Typography>
    </ButtonBase>
  );
}

export function NavRail() {
  const { api, preferences } = useApp();
  const items = ITEMS.filter(
    (item) => (!item.advanced || !preferences.simpleMode) && (!item.desktopOnly || api.platform === 'desktop'),
  );
  return (
    <Stack
      component="nav"
      spacing={0.5}
      sx={{
        width: preferences.simpleMode ? 104 : 88,
        p: 1,
        borderRight: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        flexShrink: 0,
        overflowY: 'auto',
      }}
    >
      {items.map((item) => (
        <NavItem key={item.section} item={item} />
      ))}
    </Stack>
  );
}
