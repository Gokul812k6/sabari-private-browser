import VolumeUpRounded from '@mui/icons-material/VolumeUpRounded';
import { IconButton } from '@mui/material';
import type { StringKey } from '../i18n/strings';
import { useApp } from '../lib/app-state';

export function SpeakButton({ textKey, size = 'medium' }: { textKey: StringKey; size?: 'small' | 'medium' }) {
  const { preferences, say, t } = useApp();
  if (!preferences.voice) return null;
  return (
    <IconButton size={size} aria-label={`${t('common.listen')}: ${t(textKey)}`} onClick={() => say(textKey)}>
      <VolumeUpRounded fontSize={size === 'small' ? 'small' : 'medium'} />
    </IconButton>
  );
}
