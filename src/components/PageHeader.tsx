import { Box, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import type { StringKey } from '../i18n/strings';
import { useApp } from '../lib/app-state';
import { SpeakButton } from './SpeakButton';

export function PageHeader({ title, help, actions }: { title: StringKey; help?: StringKey; actions?: ReactNode }) {
  const { t } = useApp();
  return (
    <Stack direction="row" spacing={2} useFlexGap sx={{ alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', mb: 3 }}>
      <Box>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography variant="h4">{t(title)}</Typography>
          <SpeakButton textKey={title} />
        </Stack>
        {help && (
          <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 640 }}>
            {t(help)}
          </Typography>
        )}
      </Box>
      {actions}
    </Stack>
  );
}

export function PageBody({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ flex: 1, overflowY: 'auto', p: { xs: 2, md: 4 } }}>
      <Box sx={{ maxWidth: 1040, mx: 'auto' }}>{children}</Box>
    </Box>
  );
}
