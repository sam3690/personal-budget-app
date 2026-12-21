import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { c, light, bold } from './theme';

export const T = ({ style, ...p }) => <Text style={[{ color: c.ink, fontSize: 15 }, style]} {...p} />;
export const H = ({ style, ...p }) => <T style={[{ fontFamily: bold, fontSize: 28 }, style]} {...p} />;
export const Title = ({ a, b, color = c.ink }) => (
  <T style={{ fontFamily: light, fontSize: 38, color, marginVertical: 12 }}>{a} <T style={{ fontFamily: bold, fontSize: 38, color }}>{b}</T></T>
);

export const WaveCard = ({ color, children }) => (
  <View style={{ marginTop: 10 }}>
    <Svg width="100%" height={18} viewBox="0 0 100 18" preserveAspectRatio="none">
      <Path fill={color} d="M0 18V10Q0 1 9 2C30 5 40 15 62 11S90 0 100 9V18Z" />
    </Svg>
    <View style={{ backgroundColor: color, marginTop: -1, padding: 20, paddingTop: 4, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>{children}</View>
  </View>
);

export const Button = ({ label, onPress, color = c.purple }) => (
  <Pressable accessibilityRole="button" onPress={onPress}
    style={({ pressed }) => ({ backgroundColor: color, padding: 14, borderRadius: 16, alignItems: 'center', opacity: pressed ? 0.7 : 1 })}>
    <T style={{ color: c.card, fontWeight: '600' }}>{label}</T>
  </Pressable>
);

const input = { backgroundColor: '#fff', borderRadius: 14, padding: 14, color: c.ink };

export function EntryForm({ label, onSave, categories }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(categories?.[0]);
  const [error, setError] = useState('');
  const save = () => {
    const n = Number(amount.replace(',', '.'));
    if (!title.trim() || !(n > 0)) return setError('Enter a name and an amount above 0.');
    onSave({ title: title.trim(), amount: n, ...(category && { category }) });
    setTitle(''); setAmount(''); setError('');
  };
  return (
    <View style={{ gap: 8, marginVertical: 10 }}>
      <TextInput style={input} placeholder="What is it for?" placeholderTextColor={c.muted} value={title} onChangeText={setTitle} />
      <TextInput style={input} placeholder="Amount" placeholderTextColor={c.muted} keyboardType="decimal-pad" value={amount} onChangeText={setAmount} />
      {categories && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {categories.map(k => (
            <Pressable key={k} onPress={() => setCategory(k)}
              style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: k === category ? c.amber : '#fff' }}>
              <T>{k}</T>
            </Pressable>
          ))}
        </View>
      )}
      {!!error && <T style={{ color: '#B3261E' }}>{error}</T>}
      <Button label={label} onPress={save} />
    </View>
  );
}
