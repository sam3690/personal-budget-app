import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { colors } from '@/theme';

const tabIcons = { index: 'home', calendar: 'calendar-outline', transactions: 'wallet-outline', budget: 'pie-chart-outline', savings: 'sparkles-outline', settings: 'options-outline' } as const;
export default function TabLayout() {
  return <Tabs screenOptions={({ route }) => ({
    headerShown: false,
    tabBarActiveTintColor: colors.yellow,
    tabBarInactiveTintColor: colors.white,
    tabBarLabelStyle: { fontSize: 8, fontWeight: '800', marginTop: 1 },
    tabBarStyle: { position: 'absolute', left: 8, right: 8, bottom: 10, height: 66, paddingTop: 8, paddingBottom: 7, borderRadius: 24, backgroundColor: colors.ink, borderTopWidth: 0, elevation: 10, shadowColor: '#4D3B55', shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
    tabBarIcon: ({ color, size, focused }) => <Ionicons name={tabIcons[route.name as keyof typeof tabIcons] as any ?? 'ellipse-outline'} color={String(color)} size={focused ? size + 2 : size} />,
  })}>
    <Tabs.Screen name="index" options={{ title: 'Home' }} />
    <Tabs.Screen name="calendar" options={{ title: 'Calendar' }} />
    <Tabs.Screen name="transactions" options={{ title: 'Wallet' }} />
    <Tabs.Screen name="budget" options={{ title: 'Budget' }} />
    <Tabs.Screen name="savings" options={{ title: 'Goals' }} />
    <Tabs.Screen name="settings" options={{ title: 'More' }} />
  </Tabs>;
}