import { View, ScrollView, Pressable } from 'react-native';
import { useStore, dayKey } from '../store';
import { c, money } from '../theme';
import { T, H, Title, EntryForm } from '../ui';

const categories = ['Food', 'Home', 'Fun', 'Travel'];
const colors = [c.purple, c.sage, c.amber, c.sky];

export default function Wallet() {
  const { add, remove, monthly, spent } = useStore();
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <Title a="Your" b="wallet" />
      {categories.map((k, i) => {
        const sum = monthly.filter(e => e.category === k).reduce((s, e) => s + e.amount, 0);
        return (
          <View key={k} style={{ marginBottom: 10 }}>
            <T>{k}: {money(sum)}</T>
            <View style={{ height: 8, borderRadius: 4, marginTop: 4, backgroundColor: colors[i], width: `${spent ? Math.max(2, (sum / spent) * 100) : 2}%` }} />
          </View>
        );
      })}
      <EntryForm label="Add expense" categories={categories} onSave={e => add('expenses', { ...e, day: dayKey() })} />
      <H>This month</H>
      {monthly.map(e => (
        <View key={e.id} style={{ flexDirection: 'row', gap: 12, backgroundColor: c.card, padding: 16, borderRadius: 16, marginTop: 8 }}>
          <T style={{ flex: 1 }}>{e.title}</T>
          <T style={{ fontWeight: '700' }}>{money(e.amount)}</T>
          <Pressable hitSlop={12} accessibilityLabel={`Delete ${e.title}`} onPress={() => remove('expenses', e.id)}><T style={{ color: c.muted }}>✕</T></Pressable>
        </View>
      ))}
    </ScrollView>
  );
}
