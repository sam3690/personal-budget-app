import { useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { useStore, dayKey } from '../store';
import { c, money, light } from '../theme';
import { T, H, Button, EntryForm } from '../ui';

export default function Calendar() {
  const { data, add, pay, remove } = useStore();
  const [day, setDay] = useState(dayKey());
  const days = Array.from({ length: 21 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i - 2); return d; });
  const selected = days.find(d => dayKey(d) === day) || new Date();
  const plans = data.plans.filter(p => p.day === day);
  const paid = data.expenses.filter(e => e.day === day);
  const row = { borderLeftWidth: 4, paddingLeft: 14, marginBottom: 16, gap: 6 };
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
      <H style={{ color: c.card, textAlign: 'center', marginTop: 16 }}>{selected.toLocaleString('default', { month: 'long', year: 'numeric' })}</H>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, padding: 16 }}>
        {days.map(d => {
          const on = dayKey(d) === day;
          return (
            <Pressable key={dayKey(d)} onPress={() => setDay(dayKey(d))}
              style={{ width: 58, paddingVertical: 12, borderRadius: 16, alignItems: 'center', backgroundColor: on ? c.card : '#A585D0' }}>
              <T style={{ color: on ? c.ink : c.card }}>{d.toLocaleString('default', { weekday: 'short' })}</T>
              <H style={{ color: on ? c.purple : c.card, fontFamily: light }}>{d.getDate()}</H>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={{ flex: 1, backgroundColor: c.card, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 20 }}>
        <View style={{ backgroundColor: c.sage, borderRadius: 24, padding: 16, marginBottom: 20 }}>
          <T style={{ color: c.card }}>Plan something fun and budget for it early.</T>
        </View>
        {!plans.length && !paid.length && <T style={{ color: c.muted, marginBottom: 12 }}>Nothing here yet. Add a plan below.</T>}
        {plans.map(p => (
          <View key={p.id} style={[row, { borderColor: c.amber }]}>
            <H>{p.title}</H>
            <T>{money(p.amount)} planned</T>
            <Button label="Mark as paid today" color={c.sage} onPress={() => pay(p)} />
            <Pressable onPress={() => remove('plans', p.id)}><T style={{ color: c.muted }}>Remove plan</T></Pressable>
          </View>
        ))}
        {paid.map(e => (
          <View key={e.id} style={[row, { borderColor: c.sky }]}>
            <H>{e.title}</H><T>{money(e.amount)} spent</T>
          </View>
        ))}
        <EntryForm label="Add plan" onSave={p => add('plans', { ...p, day })} />
      </View>
    </ScrollView>
  );
}
