import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { Button, Card, Field, PageTitle, Screen, money } from '@/components/ui';
import { colors } from '@/theme';
import { useBudget } from '@/store/budget-context';

export default function SettingsScreen() {
  const { monthlyIncome, updateIncome } = useBudget();
  const [income, setIncome] = useState(String(monthlyIncome));

  useEffect(() => {
    setIncome(String(monthlyIncome));
  }, [monthlyIncome]);

  const saveIncome = () => {
    const value = Number(income.replace(/,/g, '').trim());
    if (!Number.isSafeInteger(value) || value <= 0) {
      Alert.alert('Invalid income', 'Enter a positive whole amount in PKR.');
      return;
    }
    updateIncome(value);
    Alert.alert('Saved', 'Your monthly income has been updated on this device.');
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <PageTitle
          eyebrow="Preferences"
          title="Settings"
          subtitle="Manage the basic settings for this device."
        />
        <Card>
          <Text style={styles.label}>MONTHLY TAKE-HOME INCOME (PKR)</Text>
          <Field
            value={income}
            onChangeText={setIncome}
            keyboardType="number-pad"
            placeholder="47000"
            accessibilityLabel="Monthly take-home income in Pakistani rupees"
          />
          <Button title="Save income" onPress={saveIncome} />
          <Text style={styles.help}>Current setting: {money(monthlyIncome)}</Text>
        </Card>
        <Card style={styles.info}>
          <Text style={styles.infoTitle}>Data & privacy</Text>
          <Text style={styles.help}>
            Your current prototype stores transactions and income locally on this device.
            Cloud accounts, shared workspaces and cross-device sync are not connected yet.
          </Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 30 },
  label: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 8,
  },
  help: { color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 10 },
  info: { marginTop: 12 },
  infoTitle: { color: colors.text, fontSize: 14, fontWeight: '800' },
});
