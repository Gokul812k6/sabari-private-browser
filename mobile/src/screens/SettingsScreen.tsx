import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { LANGUAGES } from '../../shared/src/types';
import { LANGUAGE_NAMES } from '../../shared/src/i18n/strings';
import { useApp } from '../app-state';
import { BigButton, Card, Notice, SectionTitle, SpeakButton, Txt } from '../components';
import { colors, palette, shared } from '../theme';

const MIN_SCALE = 0.9;
const MAX_SCALE = 1.6;

export function LanguagePicker() {
  const { preferences, updatePreferences } = useApp();
  return (
    <View style={styles.languages}>
      {LANGUAGES.map((lang) => {
        const active = preferences.language === lang;
        return (
          <Pressable
            key={lang}
            onPress={() => updatePreferences({ language: lang })}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [styles.language, active && styles.languageActive, pressed && { opacity: 0.8 }]}
          >
            <Txt size={20} weight="bold" color={active ? colors.white : palette.text}>
              {LANGUAGE_NAMES[lang]}
            </Txt>
            {active && <MaterialIcons name="check-circle" size={24} color={colors.white} />}
          </Pressable>
        );
      })}
    </View>
  );
}

export function SettingsScreen() {
  const { preferences, updatePreferences, t } = useApp();
  const scale = preferences.textScale;
  const setScale = (next: number) =>
    updatePreferences({ textScale: Math.round(Math.min(MAX_SCALE, Math.max(MIN_SCALE, next)) * 10) / 10 });

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Card>
        <SectionTitle textKey="set.language" />
        <LanguagePicker />
      </Card>

      <Card>
        <SectionTitle textKey="set.textSize" />
        <View style={[shared.row, { gap: 16 }]}>
          <BigButton label="A−" tone="outline" disabled={scale <= MIN_SCALE} onPress={() => setScale(scale - 0.1)} style={{ flex: 1 }} />
          <Txt size={20} weight="bold">{`${Math.round(scale * 100)}%`}</Txt>
          <BigButton label="A+" tone="outline" disabled={scale >= MAX_SCALE} onPress={() => setScale(scale + 0.1)} style={{ flex: 1 }} />
        </View>
      </Card>

      <Card>
        <View style={shared.row}>
          <MaterialIcons name="record-voice-over" size={28} color={palette.accent} />
          <Txt size={17} weight="semibold" style={{ flex: 1 }}>
            {t('set.voice')}
          </Txt>
          <SpeakButton textKey="set.voice" />
          <Switch
            value={preferences.voice}
            onValueChange={(voice) => updatePreferences({ voice })}
            trackColor={{ true: palette.accent, false: palette.border }}
            thumbColor={colors.white}
            accessibilityLabel={t('set.voice')}
          />
        </View>
      </Card>

      <Notice textKey="m.private" tone="success" icon="lock" />
      <Notice textKey="diag.notice" tone="info" icon="info-outline" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 16, paddingBottom: 32 },
  languages: { gap: 8 },
  language: {
    minHeight: 60,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  languageActive: { backgroundColor: palette.accent, borderColor: palette.accent },
});
