import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import FullscreenRounded from '@mui/icons-material/FullscreenRounded';
import HomeRounded from '@mui/icons-material/HomeRounded';
import LockRounded from '@mui/icons-material/LockRounded';
import OpenInNewRounded from '@mui/icons-material/OpenInNewRounded';
import RefreshRounded from '@mui/icons-material/RefreshRounded';
import ViewSidebarRounded from '@mui/icons-material/ViewSidebarRounded';
import WarningAmberRounded from '@mui/icons-material/WarningAmberRounded';
import ZoomInRounded from '@mui/icons-material/ZoomInRounded';
import ZoomOutRounded from '@mui/icons-material/ZoomOutRounded';
import { Box, ButtonBase, Divider, IconButton, InputBase, Menu, MenuItem, Stack, Typography } from '@mui/material';
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import type { StringKey } from '../i18n/strings';
import { useApp } from '../lib/app-state';
import { useHoverSpeech } from '../lib/hooks';

function ToolButton({
  label,
  icon,
  onClick,
  disabled,
  big,
}: {
  label: StringKey;
  icon: ReactNode;
  onClick(event: MouseEvent<HTMLElement>): void;
  disabled?: boolean;
  big: boolean;
}) {
  const { t } = useApp();
  const speech = useHoverSpeech(label);
  if (!big) {
    return (
      <IconButton aria-label={t(label)} title={t(label)} onClick={onClick} disabled={disabled} {...speech}>
        {icon}
      </IconButton>
    );
  }
  return (
    <ButtonBase
      onClick={onClick}
      disabled={disabled}
      aria-label={t(label)}
      {...speech}
      sx={{
        flexDirection: 'column',
        gap: 0.5,
        px: 1.5,
        py: 0.75,
        minWidth: 72,
        borderRadius: 2,
        color: 'text.primary',
        opacity: disabled ? 0.35 : 1,
        transition: 'background-color 120ms',
        '&:hover': { bgcolor: 'action.hover' },
        '& svg': { fontSize: 28 },
      }}
    >
      {icon}
      <Typography variant="caption" noWrap sx={{ fontWeight: 600 }}>
        {t(label)}
      </Typography>
    </ButtonBase>
  );
}

function AddressBar() {
  const { api, status, preferences, notify, t, setSection } = useApp();
  const [value, setValue] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!editing) setValue(status?.url ?? '');
  }, [status?.url, editing]);

  const official = status?.official ?? true;
  const host = (() => {
    try {
      return status?.url ? new URL(status.url).host : '';
    } catch {
      return '';
    }
  })();

  const submit = async () => {
    setEditing(false);
    setSection('browser');
    const result = await api.browser.navigate(value);
    if (!result.ok) {
      notify(t('tb.notAllowed'));
      setValue(status?.url ?? '');
    }
  };

  return (
    <Stack
      direction="row"
     
      spacing={1}
      sx={{ alignItems: 'center',
        flex: 1,
        minWidth: 0,
        height: preferences.simpleMode ? 52 : 40,
        px: 1.5,
        border: 1,
        borderColor: official ? 'divider' : 'warning.main',
        borderRadius: 2,
        bgcolor: official ? 'background.default' : 'warning.light',
        color: official ? 'text.primary' : 'warning.dark',
      }}
    >
      {official ? <LockRounded fontSize="small" color="success" /> : <WarningAmberRounded fontSize="small" />}
      {preferences.simpleMode ? (
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 700 }}>
            {official ? t('tb.officialSite') : t('tb.notOfficial')}
          </Typography>
          <Typography variant="caption" color={official ? 'text.secondary' : 'inherit'} noWrap component="div">
            {host}
          </Typography>
        </Box>
      ) : (
        <InputBase
          fullWidth
          value={value}
          inputProps={{ 'aria-label': t('tb.address'), spellCheck: false }}
          onFocus={(e) => {
            setEditing(true);
            e.target.select();
          }}
          onBlur={() => setEditing(false)}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void submit();
            if (e.key === 'Escape') (e.target as HTMLInputElement).blur();
          }}
          sx={{ fontSize: '0.95em', color: 'inherit' }}
        />
      )}
    </Stack>
  );
}

export function TopBar() {
  const { api, status, preferences, updatePreferences, setSection, setCovered, t } = useApp();
  const [externalAnchor, setExternalAnchor] = useState<HTMLElement | null>(null);
  const openExternalMenu = (anchor: HTMLElement | null) => {
    setExternalAnchor(anchor);
    setCovered(Boolean(anchor));
  };
  const big = preferences.simpleMode;
  const run = (action: () => Promise<unknown>) => () => {
    setSection('browser');
    void action();
  };
  const zoom = status?.zoom ?? preferences.zoom;
  const web = api.platform === 'web';

  return (
    <Stack
      direction="row"
     
      spacing={1}
      sx={{ alignItems: 'center', px: 2, py: 1, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', pr: 1 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            bgcolor: 'secondary.main',
            color: 'secondary.contrastText',
            display: 'grid',
            placeItems: 'center',
            fontWeight: 700,
          }}
          aria-hidden
        >
          S
        </Box>
        {(!big || web) && (
          <Typography noWrap sx={{ fontWeight: 700, display: { xs: web ? 'block' : 'none', lg: 'block' } }}>
            {t('app.name')}
          </Typography>
        )}
      </Stack>
      {web ? (
        <>
          <Box sx={{ flex: 1 }} />
          <ToolButton big={big} label="web.open" icon={<OpenInNewRounded />} onClick={() => void api.browser.home()} />
        </>
      ) : (
        <>
      <ToolButton big={big} label="tb.back" icon={<ArrowBackRounded />} disabled={!status?.canGoBack} onClick={run(api.browser.goBack)} />
      {!big && (
        <ToolButton big={big} label="tb.forward" icon={<ArrowForwardRounded />} disabled={!status?.canGoForward} onClick={run(api.browser.goForward)} />
      )}
      {status?.isLoading ? (
        <ToolButton big={big} label="tb.stop" icon={<CloseRounded />} onClick={run(api.browser.stop)} />
      ) : (
        <ToolButton big={big} label="tb.reload" icon={<RefreshRounded />} onClick={run(api.browser.reload)} />
      )}
      <ToolButton big={big} label="tb.home" icon={<HomeRounded />} onClick={run(api.browser.home)} />
      <AddressBar />
      <ToolButton big={big} label="tb.zoomOut" icon={<ZoomOutRounded />} disabled={zoom <= 0.5} onClick={() => void api.browser.setZoom(Math.max(0.5, +(zoom - 0.1).toFixed(2)))} />
      {!big && (
        <Typography variant="body2" sx={{ minWidth: 44, textAlign: 'center' }} color="text.secondary">
          {Math.round(zoom * 100)}%
        </Typography>
      )}
      <ToolButton big={big} label="tb.zoomIn" icon={<ZoomInRounded />} disabled={zoom >= 3} onClick={() => void api.browser.setZoom(Math.min(3, +(zoom + 0.1).toFixed(2)))} />
      <Divider orientation="vertical" flexItem />
      {!big && <ToolButton big={big} label="tb.fullscreen" icon={<FullscreenRounded />} onClick={() => void api.browser.toggleFullScreen()} />}
      <ToolButton big={big} label="tb.external" icon={<OpenInNewRounded />} onClick={(e) => openExternalMenu(e.currentTarget)} />
      {!big && (
        <ToolButton
          big={big}
          label="tb.panel"
          icon={<ViewSidebarRounded color={preferences.panelOpen ? 'secondary' : 'inherit'} />}
          onClick={() => void updatePreferences({ panelOpen: !preferences.panelOpen })}
        />
      )}
      <Menu
        anchorEl={externalAnchor}
        open={Boolean(externalAnchor)}
        onClose={() => openExternalMenu(null)}
        onClick={() => openExternalMenu(null)}
      >
        <MenuItem onClick={() => void api.browser.openExternal('default')}>{t('tb.external')}</MenuItem>
        <MenuItem onClick={() => void api.browser.openExternal('edge')}>{t('tb.edge')}</MenuItem>
      </Menu>
        </>
      )}
    </Stack>
  );
}
