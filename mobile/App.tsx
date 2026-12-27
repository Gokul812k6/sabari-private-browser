import { Manrope_400Regular, Manrope_600SemiBold, Manrope_700Bold, useFonts } from '@expo-google-fonts/manrope';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppProvider } from './src/app-state';
import { SiteScreen } from './src/screens/SiteScreen';
import { palette } from './src/theme';

export default function App() {
  // The site starts loading straight away; text falls back to system fonts until Manrope is ready.
  useFonts({ Manrope_400Regular, Manrope_600SemiBold, Manrope_700Bold });

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <AppProvider>
          <SiteScreen />
        </AppProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
});
