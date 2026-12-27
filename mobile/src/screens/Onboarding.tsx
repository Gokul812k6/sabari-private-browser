import { ScrollView, StyleSheet, View } from 'react-native';
import { useApp } from '../app-state';
import { BigButton, SpeakButton, Txt } from '../components';
import { palette, shared } from '../theme';
import { LanguagePicker } from './SettingsScreen';

export function Onboarding() {
  const { updatePreferences, t } = useApp();
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Txt size={28} weight="bold" color={palette.accent} style={{ textAlign: 'center' }}>
        {t('dash.welcome')}
      </Txt>
      <View style={[shared.row, { justifyContent: 'center' }]}>
        <Txt size={20} weight="semibold">
          {t('lang.choose')}
        </Txt>
        <SpeakButton textKey="lang.choose" />
      </View>
      <LanguagePicker />
      <BigButton label={t('onboard.continue')} icon="arrow-forward" onPress={() => updatePreferences({ onboarded: true })} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 24 },
});
