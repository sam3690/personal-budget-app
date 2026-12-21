import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useBudget } from '@/store/budget-context';
import { colors, fontBold, fontLight, mascots } from '@/theme';

export default function OnboardingScreen() {
  const { setMascot } = useBudget();
  const [selected, setSelected] = useState(1);

  return (
    <View style={s.screen}>
      <View style={s.top}>
        <Text style={s.eyebrow}>A FRESH START</Text>
        <Text style={s.title}>Meet your{'\n'}<Text style={s.titleBold}>money buddy.</Text></Text>
        <Text style={s.subtitle}>A little companion to help you make room for what matters.</Text>
      </View>

      <View style={s.choices}>
        {mascots.map((mascot, index) => {
          const active = selected === index;
          return (
            <Pressable
              key={mascot.name}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Choose ${mascot.name}`}
              onPress={() => setSelected(index)}
              style={({ pressed }) => [
                s.choice,
                active && s.choiceActive,
                pressed && s.pressed,
              ]}
            >
              <View style={[s.mascotCircle, { backgroundColor: ['#E9DDF4', '#DDECF5', '#F8E7B7'][index] }]}>
                <Text style={[s.mascot, active && s.mascotActive]}>{mascot.face}</Text>
              </View>
              <Text style={[s.name, active && s.nameActive]}>{mascot.name}</Text>
              <Text style={s.hint}>{active ? 'YOUR BUDDY' : 'TAP TO CHOOSE'}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={s.footer}>
        <Text style={s.footerTitle}>A little more joy,</Text>
        <Text style={s.footerTitleBold}>one good choice at a time.</Text>
        <Text style={s.footerCopy}>{mascots[selected].name} will be with you as you track spending and plan your month.</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => setMascot(selected)}
          style={({ pressed }) => [s.button, pressed && s.buttonPressed]}
        >
          <Text style={s.buttonText}>Start with {mascots[selected].name}</Text>
          <Text style={s.buttonArrow}>↗</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 22, paddingTop: 34, paddingBottom: 24, justifyContent: 'space-between' },
  top: { alignItems: 'center', paddingTop: 12 },
  eyebrow: { color: colors.sage, fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  title: { color: colors.ink, fontFamily: fontLight, fontSize: 42, lineHeight: 45, textAlign: 'center', marginTop: 14 },
  titleBold: { fontFamily: fontBold },
  subtitle: { color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', maxWidth: 280, marginTop: 10 },
  choices: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  choice: { flex: 1, minHeight: 164, alignItems: 'center', justifyContent: 'center', paddingVertical: 15, paddingHorizontal: 5, borderRadius: 24, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border },
  choiceActive: { backgroundColor: '#EEE5F6', borderColor: colors.purple, transform: [{ translateY: -7 }] },
  pressed: { opacity: 0.86, transform: [{ scale: 0.97 }] },
  mascotCircle: { width: 67, height: 67, borderRadius: 34, alignItems: 'center', justifyContent: 'center' },
  mascot: { fontSize: 39 },
  mascotActive: { fontSize: 46 },
  name: { color: colors.ink, fontFamily: fontBold, fontSize: 15, marginTop: 10, textAlign: 'center' },
  nameActive: { color: colors.purple },
  hint: { color: colors.muted, fontSize: 8, fontWeight: '900', letterSpacing: 0.8, marginTop: 5 },
  footer: { backgroundColor: colors.surface, borderRadius: 28, padding: 21, borderWidth: 1, borderColor: colors.border },
  footerTitle: { color: colors.ink, fontFamily: fontLight, fontSize: 25, lineHeight: 28 },
  footerTitleBold: { color: colors.ink, fontFamily: fontBold, fontSize: 26, lineHeight: 29 },
  footerCopy: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 9, marginBottom: 17 },
  button: { minHeight: 54, backgroundColor: colors.purple, borderRadius: 18, paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  buttonPressed: { opacity: 0.85, transform: [{ scale: 0.985 }] },
  buttonText: { color: '#FFFFFF', fontFamily: fontBold, fontSize: 19 },
  buttonArrow: { color: '#FFFFFF', fontSize: 23, fontWeight: '700' },
});
