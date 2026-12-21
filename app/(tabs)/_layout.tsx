import { Tabs } from 'expo-router';
import {
  ArrowLeftRight,
  ChartPie,
  House,
  Settings,
  Wallet,
} from 'lucide-react-native';
import type { ComponentProps, ComponentType } from 'react';
import { colors } from '@/theme';

type IconProps = ComponentProps<typeof House>;

const tabIcons = {
  index: House,
  transactions: ArrowLeftRight,
  budget: ChartPie,
  savings: Wallet,
  settings: Settings,
} satisfies Record<string, ComponentType<IconProps>>;

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => {
        const Icon = tabIcons[route.name as keyof typeof tabIcons] ?? House;
        return {
          headerShown: false,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.muted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            height: 66,
            paddingTop: 8,
          },
          tabBarIcon: ({ color, size }) => (
            <Icon color={color} size={size} />
          ),
        };
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="transactions" options={{ title: 'Activity' }} />
      <Tabs.Screen name="budget" options={{ title: 'Budget' }} />
      <Tabs.Screen name="savings" options={{ title: 'Savings' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
