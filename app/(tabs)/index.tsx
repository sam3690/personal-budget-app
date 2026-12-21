import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, PageTitle, Progress, Screen, money } from '@/components/ui';
import { colors } from '@/theme';
import { useBudget } from '@/store/budget-context';

export default function Home() {
  const { monthlyIncome, transactions } = useBudget();
  const now = new Date();
  const monthTransactions = transactions.filter((transaction) => {
    const date = new Date(transaction.date);
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    );
  });
  const spent = monthTransactions
    .filter((transaction) => transaction.kind === 'expense')
    .reduce((total, transaction) => total + transaction.amount, 0);
  const extraIncome = monthTransactions
    .filter((transaction) => transaction.kind === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0);
  const available = monthlyIncome + extraIncome - spent;
  const usage = monthlyIncome > 0 ? (spent / monthlyIncome) * 100 : 0;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={s.top}>
          <View>
            <Text style={s.kicker}>YOUR MONEY, IN FOCUS</Text>
            <Text style={s.month}>
              {now.toLocaleDateString('en-PK', { month: 'long', year: 'numeric' })} overview
            </Text>
          </View>
          <Text style={s.avatar}>PB</Text>
        </View>

        <Card style={s.hero}>
          <Text style={s.label}>AVAILABLE THIS MONTH</Text>
          <Text style={s.balance}>{money(available)}</Text>
          <Text style={s.hint}>Monthly income + extra income - expenses</Text>
          <View style={s.divider} />
          <View style={s.row}>
            <View>
              <Text style={s.label}>MONTHLY INCOME</Text>
              <Text style={s.stat}>{money(monthlyIncome)}</Text>
            </View>
            <View>
              <Text style={s.label}>SPENT SO FAR</Text>
              <Text style={s.stat}>{money(spent)}</Text>
            </View>
          </View>
          {extraIncome > 0 ? (
            <Text style={s.hint}>Additional income: {money(extraIncome)}</Text>
          ) : null}
        </Card>

        <Text style={s.heading}>Spending snapshot</Text>
        <Card>
          <View style={s.row}>
            <Text style={s.hint}>Monthly income used by expenses</Text>
            <Text style={s.stat}>{Math.round(usage)}%</Text>
          </View>
          <Progress value={usage} />
          <Text style={s.hint}>Recorded expenses: {money(spent)}</Text>
        </Card>

        <Text style={s.heading}>Recent activity</Text>
        <Card>
          {monthTransactions.length === 0 ? (
            <Text style={s.hint}>No activity recorded this month yet.</Text>
          ) : (
            monthTransactions.slice(0, 5).map((transaction) => (
              <View key={transaction.id} style={s.tx}>
                <View style={{ flex: 1 }}>
                  <Text style={s.stat}>{transaction.title}</Text>
                  <Text style={s.hint}>{transaction.category}</Text>
                </View>
                <Text style={s.stat}>
                  {transaction.kind === 'income' ? '+' : '-'}
                  {money(transaction.amount)}
                </Text>
              </View>
            ))
          )}
        </Card>
        <Text style={s.foot}>Prototype · Stored locally on this device.</Text>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  kicker: { color: colors.accent, fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  month: { color: colors.text, fontSize: 21, fontWeight: '800', marginTop: 5 },
  avatar: {
    color: colors.accent,
    backgroundColor: colors.surfaceRaised,
    padding: 12,
    borderRadius: 14,
    overflow: 'hidden',
  },
  hero: { backgroundColor: '#17271F', borderColor: '#355443', padding: 21 },
  label: { color: '#A8C6B2', fontSize: 9, letterSpacing: 1, fontWeight: '800' },
  balance: { color: colors.text, fontSize: 34, fontWeight: '800', marginTop: 10 },
  hint: { color: colors.muted, fontSize: 10, marginTop: 7 },
  divider: { height: 1, backgroundColor: '#355443', marginVertical: 18 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { color: colors.text, fontSize: 13, fontWeight: '700', marginTop: 5 },
  heading: { color: colors.text, fontSize: 16, fontWeight: '800', marginTop: 22, marginBottom: 12 },
  tx: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  foot: { color: colors.muted, fontSize: 10, textAlign: 'center', marginTop: 20 },
});
