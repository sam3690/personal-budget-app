import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, type TextInputProps, type StyleProp, type ViewStyle, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme';

export function Screen({ children }: React.PropsWithChildren) {
  return <SafeAreaView style={s.screen} edges={['top']}>{children}</SafeAreaView>;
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
  return <Pressable accessibilityRole="button" onPress={onPress} style={s.button}><Text style={s.buttonText}>{title}</Text></Pressable>;
}
export function Progress({ value, color = colors.accent }: { value: number; color?: string }) {
  const percentage = Math.max(0, Math.min(100, value));
  return <View accessibilityLabel={`Progress: ${Math.round(percentage)} percent`} style={s.track}><View style={[s.fill, { width: `${percentage}%`, backgroundColor: color }]} /></View>;
}
export function money(amount: number) {
  return new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(amount);
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 18 },
  eyebrow: { color: colors.accent, fontSize: 10, letterSpacing: 1.8, fontWeight: '800', marginBottom: 8 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', letterSpacing: -0.7 },
  sub: { color: colors.muted, fontSize: 13, marginTop: 7, lineHeight: 19 },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 22, padding: 17 },
  field: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderWidth: 1, borderRadius: 14, color: colors.text, padding: 15, marginVertical: 5, fontSize: 15 },
  button: { backgroundColor: colors.accent, borderRadius: 15, minHeight: 52, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  buttonText: { color: '#102018', fontWeight: '800', fontSize: 15 },
  track: { height: 8, backgroundColor: colors.border, borderRadius: 20, overflow: 'hidden', marginTop: 10 },
  fill: { height: '100%', borderRadius: 20 },
});