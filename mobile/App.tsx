import { Manrope_400Regular, Manrope_600SemiBold, Manrope_700Bold, useFonts } from '@expo-google-fonts/manrope';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppProvider, useApp, type Tab } from './src/app-state';
import { Txt, type IconName } from './src/components';
import type { TextKey } from './src/i18n';
import { BookingScreen } from './src/screens/BookingScreen';
import { Onboarding } from './src/screens/Onboarding';
import { RemindersScreen } from './src/screens/RemindersScreen';
import { SaveTicketSheet } from './src/screens/SaveTicketSheet';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { SiteScreen } from './src/screens/SiteScreen';
import { loadStores, type Stores } from './src/storage';
import { colors, palette } from './src/theme';

const TABS: { id: Tab; icon: IconName; label: TextKey }[] = [
  { id: 'site', icon: 'language', label: 'nav.browser' },
  { id: 'booking', icon: 'assignment', label: 'nav.booking' },
  { id: 'reminders', icon: 'alarm', label: 'nav.reminders' },
  { id: 'settings', icon: 'settings', label: 'nav.settings' },
];

function Shell() {
  const { preferences, tab, setTab, t, say } = useApp();
  if (!preferences.onboarded) return <Onboarding />;

  return (
    <View style={styles.flex}>
      <View style={styles.flex}>
        {/* The website stays mounted so switching tabs never signs the person out or loses their place. */}
        <View style={[styles.flex, tab !== 'site' && styles.hidden]}>
          <SiteScreen active={tab === 'site'} />
        </View>
        {tab === 'booking' && <BookingScreen />}
        {tab === 'reminders' && <RemindersScreen />}
        {tab === 'settings' && <SettingsScreen />}
      </View>
      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                setTab(item.id);
                say(item.label);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [styles.tab, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.tabIcon, active && { backgroundColor: palette.accentSoft }]}>
                <MaterialIcons name={item.icon} size={28} color={active ? palette.accent : palette.textMuted} />
              </View>
              <Txt size={12} weight={active ? 'bold' : 'semibold'} color={active ? palette.accent : palette.textMuted} lines={1}>
                {t(item.label)}
              </Txt>
            </Pressable>
          );
        })}
      </View>
      <SaveTicketSheet />
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({ Manrope_400Regular, Manrope_600SemiBold, Manrope_700Bold });
  const [stores, setStores] = useState<Stores | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadStores().then(setStores, () => setFailed(true));
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        {failed ? (
          <View style={styles.center}>
            <Text style={styles.failed}>Could not open the app's saved details. Please close and open the app again.</Text>
          </View>
        ) : stores && fontsLoaded ? (
          <AppProvider stores={stores}>
            <Shell />
          </AppProvider>
        ) : (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={palette.accent} />
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  flex: { flex: 1 },
  hidden: { display: 'none' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  failed: { fontSize: 18, color: colors.red700, textAlign: 'center' },
  tabs: {
    flexDirection: 'row',
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderColor: palette.border,
    paddingVertical: 6,
  },
  tab: { flex: 1, alignItems: 'center', gap: 2, minHeight: 64, justifyContent: 'center' },
  tabIcon: { width: 64, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
