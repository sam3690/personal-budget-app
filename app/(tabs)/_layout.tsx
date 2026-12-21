import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { colors } from '@/theme';

const tabIcons = { index: 'grid-outline', transactions: 'receipt-outline', budget: 'pie-chart-outline', savings: 'leaf-outline', settings: 'options-outline' } as const;
export default function TabLayout() {
  return <Tabs screenOptions={({ route }) => ({
    headerShown: false,
    tabBarActiveTintColor: colors.accent,
    tabBarInactiveTintColor: '#71847A',
    tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginTop: 1 },
    tabBarStyle: { backgroundColor: '#0D1913', borderTopColor: '#203229', borderTopWidth: 1, height: 66, paddingTop: 8, paddingBottom: 7, elevation: 0 },
    tabBarIcon: ({ color, size, focused }) => <Ionicons name={tabIcons[route.name as keyof typeof tabIcons] as any ?? 'ellipse-outline'} color={String(color)} size={focused ? size + 1 : size} />,
  })}>
    <Tabs.Screen name="index" options={{ title: 'Overview' }} />
    <Tabs.Screen name="transactions" options={{ title: 'Activity' }} />
    <Tabs.Screen name="budget" options={{ title: 'Budget' }} />
    <Tabs.Screen name="savings" options={{ title: 'Savings' }} />
    <Tabs.Screen name="settings" options={{ title: 'More' }} />
  </Tabs>;
}