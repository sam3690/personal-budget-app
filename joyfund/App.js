import { useState } from 'react';
import { View, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts, BarlowCondensed_300Light, BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed';
import { StoreProvider, useStore } from './src/store';
import { c } from './src/theme';
import { T } from './src/ui';
import Onboarding from './src/screens/Onboarding';
import Home from './src/screens/Home';
import Wallet from './src/screens/Wallet';
import Calendar from './src/screens/Calendar';

const tabs = { Home, Wallet, Calendar };

function Root() {
  const { data } = useStore();
  const [tab, setTab] = useState('Home');
  const Screen = data.mascot === null ? Onboarding : tabs[tab];
  const bg = Screen === Calendar ? c.purple : c.cream;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Screen />
      </KeyboardAvoidingView>
      {data.mascot !== null && (
        <View style={{ flexDirection: 'row', alignSelf: 'center', backgroundColor: c.ink, borderRadius: 22, padding: 6, marginVertical: 8 }}>
          {Object.keys(tabs).map(n => (
            <Pressable key={n} accessibilityRole="tab" onPress={() => setTab(n)}
              style={{ paddingHorizontal: 20, paddingVertical: 10, borderRadius: 16, backgroundColor: tab === n ? c.card : 'transparent' }}>
              <T style={{ color: tab === n ? c.ink : c.card }}>{n}</T>
            </Pressable>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}

export default function App() {
  const [ready] = useFonts({ BarlowCondensed_300Light, BarlowCondensed_700Bold });
  if (!ready) return null;
  return <SafeAreaProvider><StoreProvider><Root /></StoreProvider></SafeAreaProvider>;
}
