import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, type TextInputProps, type StyleProp, type ViewStyle, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { colors, fontBold, fontLight } from '@/theme';

export function useResetScrollOnFocus(ref: React.RefObject<React.ComponentRef<typeof ScrollView> | null>) {
  useFocusEffect(useCallback(() => {
    ref.current?.scrollTo({ y: 0, animated: false });
  }, [ref]));
}

export function Screen({ children }: React.PropsWithChildren) {
  const opacity = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(18)).current;
  const scale = useRef(new Animated.Value(0.985)).current;
  useFocusEffect(useCallback(() => {
    opacity.setValue(0); lift.setValue(18); scale.setValue(0.985);
    const animation = Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 280, useNativeDriver: true }),
      Animated.spring(lift, { toValue: 0, damping: 19, stiffness: 135, mass: 0.8, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, damping: 18, stiffness: 130, useNativeDriver: true }),
    ]);
    animation.start(); return () => animation.stop();
  }, [opacity, lift, scale]));
  return <SafeAreaView style={s.screen} edges={['top']}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined} keyboardVerticalOffset={0}><Animated.View style={{ flex: 1, opacity, transform: [{ translateY: lift }, { scale }] }}>{children}</Animated.View></KeyboardAvoidingView></SafeAreaView>;
}

export function PageTitle({ title, subtitle, eyebrow }: { title: string; subtitle?: string; eyebrow?: string }) {
  const words = title.trim().split(' ');
  const last = words.pop() ?? title;
  const first = words.join(' ');
  return <View style={s.pageTitle}>{eyebrow ? <Text style={s.eyebrow}>{eyebrow.toUpperCase()}</Text> : null}<Text style={s.title}>{first ? first + ' ' : ''}<Text style={s.titleBold}>{last}</Text></Text>{subtitle ? <Text style={s.sub}>{subtitle}</Text> : null}</View>;
}

export function Card({ children, style }: React.PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function WaveCard({ color = colors.accent, children, style, padding = 20, fill, fillColor = 'rgba(255,255,255,0.19)' }: React.PropsWithChildren<{ color?: string; style?: StyleProp<ViewStyle>; padding?: number; fill?: number; fillColor?: string }>) {
  const opacity = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(12)).current;
  const liquid = useRef(new Animated.Value(0)).current;
  const waveMotion = useRef(new Animated.Value(0)).current;
  const [waveWidth, setWaveWidth] = useState(0);
  const percentage = Math.max(0, Math.min(100, Number.isFinite(fill ?? 0) ? fill ?? 0 : 0));

  useFocusEffect(useCallback(() => {
    opacity.setValue(0); lift.setValue(12);
    const animation = Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 360, useNativeDriver: true }),
      Animated.spring(lift, { toValue: 0, damping: 18, stiffness: 125, useNativeDriver: true }),
    ]);
    animation.start(); return () => animation.stop();
  }, [opacity, lift]));

  useEffect(() => {
    Animated.timing(liquid, { toValue: percentage, duration: 1100, useNativeDriver: false }).start();
  }, [liquid, percentage]);

  useEffect(() => {
    if (fill === undefined || percentage <= 0 || waveWidth <= 0) return;
    waveMotion.setValue(0);
    const animation = Animated.loop(Animated.timing(waveMotion, {
      toValue: 1, duration: 7200, easing: Easing.linear, useNativeDriver: true,
    }));
    animation.start();
    return () => animation.stop();
  }, [fill, percentage, waveMotion, waveWidth]);

  const waveTranslate = waveMotion.interpolate({ inputRange: [0, 1], outputRange: [0, -waveWidth] });
  const secondaryTranslate = waveMotion.interpolate({ inputRange: [0, 1], outputRange: [0, -waveWidth * 0.72] });

  return <Animated.View style={[{ marginTop: 10, opacity, transform: [{ translateY: lift }] }, style]}>
    <Svg width="100%" height={18} viewBox="0 0 100 18" preserveAspectRatio="none"><Path fill={color} d="M0 18V10Q0 1 9 2C30 5 40 15 62 11S90 0 100 9V18Z" /></Svg>
    <View style={{ backgroundColor: color, marginTop: -1, padding, paddingTop: 5, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden' }}>
      {fill !== undefined && <Animated.View
        pointerEvents="none"
        onLayout={(event) => setWaveWidth(event.nativeEvent.layout.width)}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: liquid.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }), overflow: 'hidden' }}
      >
        {waveWidth > 0 && <>
          <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: waveWidth * 2, height: '100%', transform: [{ translateX: waveTranslate }] }}>
            <Svg width="100%" height="100%" viewBox="0 0 200 100" preserveAspectRatio="none">
              <Path d="M0 15 Q12.5 2 25 15 T50 15 T75 15 T100 15 T125 15 T150 15 T175 15 T200 15 V100 H0Z" fill={fillColor}/>
            </Svg>
          </Animated.View>
          <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: waveWidth * 2, height: '100%', transform: [{ translateX: secondaryTranslate }] }}>
            <Svg width="100%" height="100%" viewBox="0 0 200 100" preserveAspectRatio="none">
              <Path d="M0 21 Q12.5 10 25 21 T50 21 T75 21 T100 21 T125 21 T150 21 T175 21 T200 21 Q187.5 34 175 28 T150 28 T125 28 T100 28 T75 28 T50 28 T25 28 T0 28Z" fill="rgba(255,255,255,0.10)"/>
            </Svg>
          </Animated.View>
        </>}
      </Animated.View>}
      <View style={{ position: 'relative', zIndex: 1 }}>{children}</View>
    </View>
  </Animated.View>;
}

export function Field(props: TextInputProps) {
  return <TextInput placeholderTextColor={colors.muted} selectionColor={colors.accent} {...props} style={[s.field, props.style]} />;
}

export function Button({ title, onPress, color = colors.accent }: { title: string; onPress: () => void; color?: string }) {
  const scale = useRef(new Animated.Value(1)).current;
  return <Animated.View style={{ transform: [{ scale }] }}><Pressable accessibilityRole="button" onPress={onPress} onPressIn={() => Animated.spring(scale, { toValue: 0.975, useNativeDriver: true, speed: 35 }).start()} onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 28 }).start()} style={[s.button, { backgroundColor: color }]}><Text style={s.buttonText}>{title}</Text></Pressable></Animated.View>;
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

export function SectionTitle({ children, action }: React.PropsWithChildren<{ action?: string }>) {
  return <View style={s.sectionTitleRow}><Text style={s.sectionTitle}>{children}</Text>{action ? <Text style={s.sectionAction}>{action}</Text> : null}</View>;
}

const s = StyleSheet.create({
  // Reserve space for the floating five-tab dock (66px high + bottom safe area + breathing room).
  // This keeps the final list row and form actions scrollable above the dock on iPhones.
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 18, paddingBottom: 112 },
  pageTitle: { marginBottom: 19, paddingTop: 5 },
  eyebrow: { color: colors.sage, fontSize: 10, letterSpacing: 1.8, fontWeight: '900', marginBottom: 5 },
  title: { color: colors.ink, fontFamily: fontLight, fontSize: 40, lineHeight: 46 },
  titleBold: { color: colors.ink, fontFamily: fontBold },
  sub: { color: colors.muted, fontSize: 12, marginTop: 5, lineHeight: 18 },
  card: { backgroundColor: colors.surface, borderColor: '#EAE2D2', borderWidth: 1, borderRadius: 26, padding: 17, shadowColor: '#65513B', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.055, shadowRadius: 15, elevation: 2 },
  field: { backgroundColor: '#FFFFFF', borderColor: '#EEE8DC', borderWidth: 1, borderRadius: 15, color: colors.ink, padding: 14, marginVertical: 5, fontSize: 14 },
  button: { borderRadius: 16, minHeight: 51, alignItems: 'center', justifyContent: 'center', marginTop: 15, paddingHorizontal: 18, shadowColor: '#6D429B', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.16, shadowRadius: 9, elevation: 3 },
  buttonText: { color: colors.white, fontFamily: fontBold, fontSize: 17, letterSpacing: 0.2 },
  track: { height: 10, backgroundColor: '#D9C9E9', borderRadius: 20, overflow: 'hidden', marginTop: 10 },
  fill: { height: '100%', borderRadius: 20 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 23, marginBottom: 10 },
  sectionTitle: { color: colors.ink, fontFamily: fontBold, fontSize: 23 },
  sectionAction: { color: colors.accent, fontFamily: fontBold, fontSize: 14 },
});