import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { Tabs, useRouter, type BottomTabBarProps, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontBold, fontLight } from '@/theme';

const tabIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'home-outline',
  transactions: 'wallet-outline',
  calendar: 'calendar-outline',
};

function FloatingNotchBar({ state, descriptors }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const tabPaths: Record<string, Href> = {
    index: '/(tabs)',
    transactions: '/(tabs)/transactions',
    calendar: '/(tabs)/calendar',
  };
  const [barWidth, setBarWidth] = useState(0);
  const slide = useRef(new Animated.Value(state.index)).current;
  const pop = useRef(new Animated.Value(1)).current;
  const stretchX = useRef(new Animated.Value(1)).current;
  const primaryTabs = ['index', 'transactions', 'calendar'];
  const visibleRoutes = state.routes.filter(route => primaryTabs.includes(route.name));
  const activeVisibleIndex = Math.max(0, visibleRoutes.findIndex(route => route.key === state.routes[state.index]?.key));
  const slotWidth = barWidth && visibleRoutes.length ? (barWidth - 10) / visibleRoutes.length : 0;

  useEffect(() => {
    Animated.spring(slide, {
      toValue: activeVisibleIndex,
      damping: 21,
      stiffness: 125,
      mass: 0.85,
      useNativeDriver: true,
    }).start();
    pop.setValue(0.88);
    stretchX.setValue(1.12);
    Animated.parallel([
      Animated.spring(pop, { toValue: 1, damping: 13, stiffness: 170, useNativeDriver: true }),
      Animated.sequence([
        Animated.timing(stretchX, { toValue: 0.88, duration: 100, useNativeDriver: true }),
        Animated.spring(stretchX, { toValue: 1, damping: 12, stiffness: 180, useNativeDriver: true }),
      ]),
    ]).start();
  }, [activeVisibleIndex, slide, pop, stretchX]);

  const bubbleX = slide.interpolate({
    inputRange: [0, Math.max(1, visibleRoutes.length - 1)],
    outputRange: [5, Math.max(5, slotWidth * (visibleRoutes.length - 1) + 5)],
    extrapolate: 'clamp',
  });

  return (
    <View
      pointerEvents="box-none"
      style={[styles.dockPosition, { bottom: Math.max(insets.bottom, 9) + 5 }]}
    >
      <View onLayout={event => setBarWidth(event.nativeEvent.layout.width)} style={styles.dock}>
        {slotWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.movingNotch,
              {
                width: slotWidth,
                transform: [{ translateX: bubbleX }],
              },
            ]}
          >
            <Animated.View style={[styles.notchHalo, { transform: [{ scale: pop }, { scaleX: stretchX }] }]}>
              <View style={styles.notchInnerShade} pointerEvents="none"/>
              <View style={styles.activeBubble}>
                <Ionicons
                  name={tabIcons[visibleRoutes[activeVisibleIndex]?.name] ?? 'ellipse-outline'}
                  size={23}
                  color={colors.ink}
                />
              </View>
            </Animated.View>
          </Animated.View>
        )}

        {visibleRoutes.map((route, index) => {
          const focused = route.key === state.routes[state.index]?.key;
          const { options } = descriptors[route.key];
          const label = typeof options.tabBarLabel === 'string'
            ? options.tabBarLabel
            : options.title ?? route.name;
          const icon = tabIcons[route.name] ?? 'ellipse-outline';

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={focused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? String(label)}
              testID={options.tabBarButtonTestID}
              onPress={() => {
                if (!focused && tabPaths[route.name]) router.navigate(tabPaths[route.name]);
              }}
              style={styles.tab}
            >
              <View style={styles.iconSlot}>
                {!focused && <Ionicons name={icon} size={22} color={colors.ink} />}
              </View>
              <Text numberOfLines={1} style={[styles.label, focused && styles.activeLabel]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={props => <FloatingNotchBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarLabel: 'Home' }} />
      <Tabs.Screen name="transactions" options={{ title: 'Wallet', tabBarLabel: 'Wallet' }} />
      <Tabs.Screen name="calendar" options={{ title: 'Plans', tabBarLabel: 'Plans' }} />
      <Tabs.Screen name="budget" options={{ href: null }} />
      <Tabs.Screen name="savings" options={{ href: null }} />
      <Tabs.Screen name="reports" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  dockPosition: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 20,
  },
  dock: {
    height: 66,
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 5,
    shadowColor: '#35292F',
    shadowOpacity: 0.15,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 7 },
    elevation: 12,
    overflow: 'visible',
  },
  movingNotch: {
    position: 'absolute',
    top: -31,
    left: 0,
    height: 68,
    alignItems: 'center',
    justifyContent: 'flex-start',
    zIndex: 2,
  },
  notchCutout: {
    position: 'absolute',
    top: 30,
    left: 0,
  },
  notchHalo: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#35292F',
    shadowOpacity: 0.19,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
  },
  notchInnerShade: {
    position: 'absolute',
    bottom: 1,
    width: 47,
    height: 9,
    borderRadius: 10,
    backgroundColor: 'rgba(53,41,47,0.10)',
    transform: [{ translateY: 5 }],
  },
  activeBubble: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.accent,
    borderWidth: 3,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 8,
    zIndex: 3,
  },
  iconSlot: {
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
  },
  label: {
    color: colors.ink,
    fontFamily: fontLight,
    fontSize: 12,
    lineHeight: 15,
  },
  activeLabel: {
    fontFamily: fontBold,
    color: colors.accentDeep,
  },
});
