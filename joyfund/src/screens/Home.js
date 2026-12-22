import { View, ScrollView, Pressable } from 'react-native';
import { useStore } from '../store';
import { c, money, mascots } from '../theme';
import { T, H, Title, WaveCard } from '../ui';

export default function Home() {
  const { data, set, monthly, spent, left, perDay } = useStore();
  const used = Math.min(1, spent / data.budget);
  const step = n => set({ budget: Math.max(100, data.budget + n) });
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T>Hello there</T>
        <Pressable accessibilityLabel="Change mascot" onPress={() => set({ mascot: null })}
          style={{ backgroundColor: c.amber, borderRadius: 24, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <T style={{ fontSize: 26 }}>{mascots[data.mascot].face}</T>
        </Pressable>
      </View>
      <Title a="Spend on what" b="matters." />

      <WaveCard color={c.purple}>
        <H style={{ color: c.card }}>{left >= 0 ? `${money(left)} left` : `${money(-left)} over`}</H>
        <T style={{ color: c.card }}>{money(spent)} of {money(data.budget)} this month</T>
        <View style={{ height: 12, borderRadius: 6, backgroundColor: '#C9B3E5', marginVertical: 14 }}>
          <View style={{ height: 12, borderRadius: 6, width: `${used * 100}%`, backgroundColor: left < 0 ? '#E8737B' : c.sky }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {[-100, 100].map(n => (
            <Pressable key={n} onPress={() => step(n)} style={{ backgroundColor: c.card, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8 }}>
              <T>{n > 0 ? '+' : '−'} {money(100)} budget</T>
            </Pressable>
          ))}
        </View>
      </WaveCard>

      <WaveCard color={c.amber}>
        <T>Safe to spend today</T>
        <H style={{ fontSize: 44 }}>{money(perDay)}</H>
      </WaveCard>

      <H style={{ marginTop: 20 }}>Recent spending</H>
      {!monthly.length && <T style={{ color: c.muted }}>Add your first expense in Wallet.</T>}
      {monthly.slice(0, 3).map(e => (
        <View key={e.id} style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: c.card, padding: 16, borderRadius: 16, marginTop: 8 }}>
          <T>{e.title}</T><T style={{ fontWeight: '700' }}>{money(e.amount)}</T>
        </View>
      ))}
    </ScrollView>
  );
}
