import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, type TextInputProps, type StyleProp, type ViewStyle, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fontBold, fontLight } from '@/theme';

export function Screen({ children }: React.PropsWithChildren) {
  const opacity = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(12)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 520, useNativeDriver: true }),
      Animated.spring(lift, { toValue: 0, damping: 16, stiffness: 95, useNativeDriver: true }),
    ]).start();
  }, [opacity, lift]);
  return <SafeAreaView style={s.screen} edges={['top']}><Animated.View style={{ flex: 1, opacity, transform: [{ translateY: lift }] }}>{children}</Animated.View></SafeAreaView>;
}
export function PageTitle({ title, subtitle, eyebrow }: { title: string; subtitle?: string; eyebrow?: string }) {
  return <View style={{ marginBottom: 22 }}>{eyebrow ? <Text style={s.eyebrow}>{eyebrow.toUpperCase()}</Text> : null}<Text style={s.title}>{title}</Text>{subtitle ? <Text style={s.sub}>{subtitle}</Text> : null}</View>;
}
export function Card({ children, style }: React.PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[s.card, style]}>{children}</View>;
}
export function Field(props: TextInputProps) {
  return <TextInput placeholderTextColor={colors.muted} selectionColor={colors.accent} {...props} style={[s.field, props.style]} />;
}
export function Button({ title, onPress }: { title: string; onPress: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  return <Animated.View style={{ transform: [{ scale }] }}><Pressable accessibilityRole="button" onPress={onPress} onPressIn={() => Animated.spring(scale, { toValue: 0.975, useNativeDriver: true, speed: 35 }).start()} onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 28 }).start()} style={s.button}><Text style={s.buttonText}>{title}</Text></Pressable></Animated.View>;
}
export function Progress({ value, color = colors.accent }: { value: number; color?: string }) {
  const percentage = Math.max(0, Math.min(100, value));
  const width = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(width, { toValue: percentage, duration: 650, useNativeDriver: false }).start(); }, [percentage, width]);
  return <View accessibilityLabel={`Progress: ${Math.round(percentage)} percent`} style={s.track}><Animated.View style={[s.fill, { width: width.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }), backgroundColor: color }]} /></View>;
}
export function money(amount: number) {
  return new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(amount);
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 18 },
  eyebrow: { color: colors.accent, fontSize: 10, letterSpacing: 1.8, fontWeight: '900', marginBottom: 8 },
  title: { color: colors.text, fontFamily: fontLight, fontSize: 38 },
  sub: { color: colors.muted, fontSize: 13, marginTop: 7, lineHeight: 19 },
  card: { backgroundColor: colors.surface, borderColor: '#EEE8DA', borderWidth: 1, borderRadius: 25, padding: 17, shadowColor: '#65513B', shadowOffset: { width: 0, height: 7 }, shadowOpacity: 0.075, shadowRadius: 18, elevation: 3 },
  field: { backgroundColor: '#F7F2E8', borderColor: '#EAE3D5', borderWidth: 1, borderRadius: 15, color: colors.text, padding: 15, marginVertical: 5, fontSize: 15 },
  button: { backgroundColor: colors.accent, borderRadius: 18, minHeight: 54, alignItems: 'center', justifyContent: 'center', marginTop: 16, shadowColor: '#6D429B', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.22, shadowRadius: 9, elevation: 4 },
  buttonText: { color: colors.white, fontFamily: fontBold, fontSize: 16 },
  track: { height: 9, backgroundColor: '#EDE7D9', borderRadius: 20, overflow: 'hidden', marginTop: 10 },
  fill: { height: '100%', borderRadius: 20 },
});