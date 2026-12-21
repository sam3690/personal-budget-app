import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, PageTitle, Progress, Screen, money } from '@/components/ui';
import { colors } from '@/theme';

const rows = [
  ['Wife pocket money', 2500],
  ['Wife snacks', 1500],
  ['Clothes', 2500],
  ['Outings & dates', 4000],
  ['Food & cravings', 2500],
  ['Personal spending', 2500],
  ['Mobile & internet', 1500],
  ['Subscriptions & software', 6000],
  ['Medical & misc', 1500],
  ['Emergency savings', 5000],
  ['General savings', 5000],
  ['Flexible buffer', 12000],
] as const;

export default function Budget() {
  const total = rows.reduce((sum, row) => sum + row[1], 0);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <PageTitle
          eyebrow="Plan ahead"
          title="Monthly budget"
          subtitle="Starter allocations. Editing and live tracking are not implemented yet."
        />
        <Card>
          <Text style={s.note}>ALLOCATED ACROSS CATEGORIES</Text>
          <Text style={s.total}>{money(total)}</Text>
          <Text style={s.note}>Starter template · PKR 47,000 income baseline</Text>
          <Text style={s.note}>Remaining unallocated: {money(47000 - total)}</Text>
        </Card>
        {rows.map(([name, amount]) => (
          <Card key={name} style={{ marginTop: 9, padding: 14 }}>
            <View style={s.row}>
              <Text style={s.name}>{name}</Text>
              <Text style={s.amount}>{money(amount)}</Text>
            </View>
            <Progress value={0} />
            <Text style={s.note}>
              Category spending is not linked yet · {money(amount)} planned
            </Text>
          </Card>
        ))}
        <Text style={s.note}>
          Excludes grocery payroll deductions, rent and utilities.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  note: { color: colors.muted, fontSize: 10, marginTop: 8 },
  total: { color: colors.text, fontSize: 29, fontWeight: '800', marginTop: 9 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { color: colors.text, fontSize: 12 },
  amount: { color: colors.accent, fontWeight: '800' },
});
