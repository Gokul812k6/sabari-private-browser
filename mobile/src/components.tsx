import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useApp } from './app-state';
import type { TextKey } from './i18n';
import { fonts, palette, shared } from './theme';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];

type Weight = 'regular' | 'semibold' | 'bold';

export function Txt({
  children,
  size = 16,
  weight = 'regular',
  color = palette.text,
  style,
  lines,
}: {
  children: ReactNode;
  size?: number;
  weight?: Weight;
  color?: string;
  style?: StyleProp<TextStyle>;
  lines?: number;
}) {
  const { size: scale } = useApp();
  const fontSize = scale(size);
  return (
    <Text
      numberOfLines={lines}
      style={[{ fontFamily: fonts[weight], fontSize, lineHeight: Math.round(fontSize * (size >= 20 ? 1.25 : 1.5)), color }, style]}
    >
      {children}
    </Text>
  );
}

export function SpeakButton({ textKey, color = palette.accent }: { textKey: TextKey; color?: string }) {
  const { say, t, preferences } = useApp();
  if (!preferences.voice) return null;
  return (
    <Pressable
      onPress={() => say(textKey)}
      accessibilityRole="button"
      accessibilityLabel={`${t('common.listen')}: ${t(textKey)}`}
      hitSlop={8}
      style={({ pressed }) => [styles.speak, pressed && { opacity: 0.6 }]}
    >
      <MaterialIcons name="volume-up" size={26} color={color} />
    </Pressable>
  );
}

export function BigButton({
  label,
  icon,
  onPress,
  tone = 'accent',
  disabled,
  style,
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  tone?: 'accent' | 'primary' | 'outline' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { size } = useApp();
  const background = { accent: palette.accent, primary: palette.primary, outline: palette.surface, danger: '#c62828' }[tone];
  const foreground = tone === 'outline' ? palette.text : '#ffffff';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.big,
        { backgroundColor: background, borderColor: tone === 'outline' ? palette.border : background },
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.9 },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {icon && <MaterialIcons name={icon} size={size(26)} color={foreground} />}
      <Txt size={17} weight="bold" color={foreground} style={{ flexShrink: 1, textAlign: 'center' }}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  disabled,
  color = palette.text,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  color?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={({ pressed }) => [styles.icon, pressed && { backgroundColor: palette.accentSoft }, disabled && { opacity: 0.3 }]}
    >
      <MaterialIcons name={icon} size={28} color={color} />
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[shared.card, style]}>{children}</View>;
}

export function SectionTitle({ textKey }: { textKey: TextKey }) {
  const { t } = useApp();
  return (
    <View style={shared.row}>
      <Txt size={19} weight="bold" style={{ flex: 1 }}>
        {t(textKey)}
      </Txt>
      <SpeakButton textKey={textKey} />
    </View>
  );
}

export function Notice({
  textKey,
  tone = 'info',
  icon = 'info-outline',
}: {
  textKey: TextKey;
  tone?: 'info' | 'warning' | 'error' | 'success';
  icon?: IconName;
}) {
  const { t } = useApp();
  const tones = {
    info: { bg: '#dbe8f7', fg: '#0d4a8f' },
    warning: { bg: '#fbefd0', fg: '#7d4a00' },
    error: { bg: '#f8dcdc', fg: '#8e1b1b' },
    success: { bg: '#dcefdf', fg: '#1f5a23' },
  }[tone];
  return (
    <View style={[styles.notice, { backgroundColor: tones.bg }]}>
      <MaterialIcons name={icon} size={24} color={tones.fg} />
      <Txt size={15} weight="semibold" color={tones.fg} style={{ flex: 1 }}>
        {t(textKey)}
      </Txt>
      <SpeakButton textKey={textKey} color={tones.fg} />
    </View>
  );
}

const styles = StyleSheet.create({
  speak: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  big: {
    minHeight: 60,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 },
});
