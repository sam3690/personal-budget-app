import { useState } from 'react';
import { View, Pressable } from 'react-native';
import { useStore } from '../store';
import { c, mascots } from '../theme';
import { T, H, Title, Button } from '../ui';

export default function Onboarding() {
  const { set } = useStore();
  const [pick, setPick] = useState(1);
  return (
    <View style={{ flex: 1, justifyContent: 'space-between', padding: 20 }}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        {mascots.map((m, i) => (
          <Pressable key={m.name} accessibilityLabel={m.name} onPress={() => setPick(i)}
            style={{ width: i === pick ? 140 : 90, height: i === pick ? 210 : 140, borderRadius: 70, backgroundColor: i === pick ? '#CBE8F6' : '#EDE5F7', alignItems: 'center', justifyContent: 'center' }}>
            <T style={{ fontSize: i === pick ? 80 : 44 }}>{m.face}</T>
          </Pressable>
        ))}
      </View>
      <View style={{ backgroundColor: '#fff', borderRadius: 28, padding: 24, gap: 12 }}>
        <Title a="Meet your" b="money buddy" />
        <H style={{ color: c.purple }}>{mascots[pick].name}</H>
        <T style={{ color: c.muted }}>Your buddy keeps you company while you track spending and plan treats.</T>
        <Button label={`Start with ${mascots[pick].name}`} onPress={() => set({ mascot: pick })} />
      </View>
    </View>
  );
}
