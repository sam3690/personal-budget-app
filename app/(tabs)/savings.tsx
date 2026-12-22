import React, { useRef } from 'react';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Field, PageTitle, Progress, Screen, WaveCard, money, useResetScrollOnFocus } from '@/components/ui';
import { colors, fontBold } from '@/theme';
import { useBudget } from '@/store/budget-context';

export default function SavingsScreen() {
    const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
    useResetScrollOnFocus(scrollRef);
    const { savingsGoals,
        savingsEntries,
        addSavingsGoal,
        updateSavingsGoal,
        deleteSavingsGoal,
        addSavingsEntry,
        deleteSavingsEntry
    } = useBudget();

    const [goalName, setGoalName] = useState(''),
        [target, setTarget] = useState(''),
        [starting, setStarting] = useState('0'),
        [editing, setEditing] = useState<string | null>(null),
        [goalId, setGoalId] = useState(savingsGoals[0]?.id ?? ''),
        [entryAmount, setEntryAmount] = useState(''),
        [entryKind, setEntryKind] = useState<'contribution' | 'withdrawal'>('contribution'),
        [entryNote, setEntryNote] = useState('');

    const totals = savingsGoals.map(g => {
        const entries = savingsEntries.filter(e => e.goalId === g.id),
        contributed = entries.filter(e => e.kind === 'contribution').reduce((a, e) => a + e.amount, 0),
        withdrawn = entries.filter(e => e.kind === 'withdrawal').reduce((a, e) => a + e.amount, 0);
        return { ...g, balance: g.startingBalance + contributed - withdrawn, contributed, withdrawn };
    });

    const total = totals.reduce((a, g) => a + g.balance, 0), targetTotal = totals.reduce((a, g) => a + g.target, 0);
    const saveGoal = () => { const t = Number(target), b = Number(starting); if (!goalName.trim() || !Number.isFinite(t) || t < 0 || !Number.isFinite(b) || b < 0) { Alert.alert('Check goal', 'Enter a name and valid amounts.'); return; } const data = { name: goalName.trim(), target: t, startingBalance: b }; if (editing) updateSavingsGoal(editing, data); else addSavingsGoal(data); setGoalName(''); setTarget(''); setStarting('0'); setEditing(null); };
    const saveEntry = () => { const n = Number(entryAmount); if (!goalId || !Number.isFinite(n) || n <= 0) { Alert.alert('Check entry', 'Choose a goal and enter a valid amount.'); return; } const goal = totals.find(g => g.id === goalId); if (entryKind === 'withdrawal' && goal && n > goal.balance) { Alert.alert('Insufficient balance', 'Withdrawal cannot exceed this goal balance.'); return; } addSavingsEntry({ goalId, amount: n, kind: entryKind, notes: entryNote }); setEntryAmount(''); setEntryNote(''); };
    return <Screen><ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" automaticallyAdjustKeyboardInsets>
        <PageTitle eyebrow="FUTURE YOU WILL THANK YOU" title="Savings" subtitle="Small, consistent steps add up." />
        <WaveCard color={colors.olive} fill={targetTotal ? total / targetTotal * 100 : 0} style={s.hero}><View style={s.heroIcon}><Ionicons name="leaf" size={20} color={colors.lightOlive} /></View><Text style={s.label}>TOTAL SAVINGS BALANCE</Text><Text style={s.total}>{money(total)}</Text><View style={s.heroBottom}><Text style={s.heroMeta}>{savingsGoals.length} active goals</Text><Text style={s.heroMeta}>{targetTotal ? Math.round(total / targetTotal * 100) : 0}% of combined targets</Text></View></WaveCard>
        <View style={s.section}><Text style={s.heading}>Your goals</Text><Text style={s.count}>{totals.length} GOALS</Text></View>
        {totals.map((g, i) => { const pct = g.target ? g.balance / g.target * 100 : 0; return <Card key={g.id} style={s.goal}><View style={s.goalTop}><View style={[s.goalIcon, { backgroundColor: ['#203D2D', '#26334B', '#3B2D45'][i % 3] }]}><Ionicons name={['shield-checkmark-outline', 'sparkles-outline', 'flag-outline'][i % 3] as any} size={18} color={[colors.accent, colors.blue, colors.purple][i % 3]} /></View><View style={{ flex: 1 }}><Text style={s.name}>{g.name}</Text><Text style={s.meta}>Target {money(g.target)}</Text></View><Text style={s.balance}>{money(g.balance)}</Text></View><Progress value={pct} color={[colors.accent, colors.blue, colors.purple][i % 3]} /><View style={s.goalBottom}><Text style={s.meta}>{g.target ? Math.round(pct) + '% complete' : 'No target set'}</Text><View style={s.actions}><Text onPress={() => { setEditing(g.id); setGoalName(g.name); setTarget(String(g.target)); setStarting(String(g.startingBalance)); }} style={s.action}>Edit</Text><Text onPress={() => Alert.alert('Delete goal?', 'Its savings entries will also be deleted.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => deleteSavingsGoal(g.id) }])} style={[s.action, { color: colors.danger }]}>Delete</Text></View></View></Card> })}
        <Text style={s.heading}>{editing ? 'Edit goal' : 'Create a goal'}</Text><Card><Text style={s.label}>GOAL NAME</Text><Field value={goalName} onChangeText={setGoalName} placeholder="e.g. Emergency fund" /><Text style={s.label}>TARGET · PKR</Text><Field value={target} onChangeText={setTarget} keyboardType="decimal-pad" placeholder="0" /><Text style={s.label}>CURRENT BALANCE · PKR</Text><Field value={starting} onChangeText={setStarting} keyboardType="decimal-pad" placeholder="0" /><Button title={editing ? 'Save goal' : 'Create savings goal'} onPress={saveGoal} />{editing ? <Text onPress={() => { setEditing(null); setGoalName(''); setTarget(''); setStarting('0') }} style={s.cancel}>Cancel</Text> : null}</Card>
        <Text style={s.heading}>Move money</Text><Card><View style={s.switch}>{(['contribution', 'withdrawal'] as const).map(k => <Text key={k} onPress={() => setEntryKind(k)} style={[s.switchItem, entryKind === k && s.selected]}>{k === 'contribution' ? 'Add savings' : 'Withdraw'}</Text>)}</View><Text style={s.label}>CHOOSE A GOAL</Text><View style={s.chips}>{savingsGoals.map(g => <Text key={g.id} onPress={() => setGoalId(g.id)} style={[s.chip, goalId === g.id && s.chipActive]}>{g.name}</Text>)}</View><Text style={s.label}>AMOUNT · PKR</Text><Field value={entryAmount} onChangeText={setEntryAmount} keyboardType="decimal-pad" placeholder="0" /><Text style={s.label}>NOTE · OPTIONAL</Text><Field value={entryNote} onChangeText={setEntryNote} placeholder="Monthly transfer" /><Button title={entryKind === 'contribution' ? 'Add to savings' : 'Record withdrawal'} onPress={saveEntry} /></Card>
        <Text style={s.heading}>Recent movements</Text>{savingsEntries.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12).map(e => <Card key={e.id} style={s.entry}><View style={s.entryRow}><View style={s.entryIcon}><Ionicons name={e.kind === 'contribution' ? 'arrow-down' : 'arrow-up'} size={15} color={e.kind === 'contribution' ? colors.accent : colors.warning} /></View><View style={{ flex: 1 }}><Text style={s.name}>{savingsGoals.find(g => g.id === e.goalId)?.name ?? 'Deleted goal'}</Text><Text style={s.meta}>{e.kind} · {new Date(e.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' })}</Text></View><Text style={[s.balance, e.kind === 'contribution' ? { color: colors.accent } : { color: colors.warning }]}>{e.kind === 'contribution' ? '+' : '−'}{money(e.amount)}</Text></View><Text onPress={() => deleteSavingsEntry(e.id)} style={s.delete}>Delete movement</Text></Card>)}
    </ScrollView></Screen>;
}
const s = StyleSheet.create({ 
    content: { paddingTop: 9, paddingBottom: 35 }, 
    hero: { marginBottom: 4 }, 
    heroIcon: { width: 39, height: 39, borderRadius: 14, backgroundColor: '#758A68', alignItems: 'center', justifyContent: 'center', marginBottom: 17 }, 
    label: { color: '#E2EBDD', fontSize: 9, fontWeight: '900', letterSpacing: 1.2, marginTop: 12, marginBottom: 5 }, 
    total: { color: colors.white, fontFamily: fontBold, fontSize: 36, marginTop: 6 }, 
    heroBottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }, 
    heroMeta: { color: '#E7EEE2', fontSize: 9 }, 
    section: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 10 }, 
    heading: { color: colors.ink, fontFamily: fontBold, fontSize: 23, marginTop: 22, marginBottom: 10 }, 
    count: { color: colors.muted, fontSize: 8, fontWeight: '900', letterSpacing: 1 }, 
    goal: { marginBottom: 9, padding: 14 }, goalTop: { flexDirection: 'row', alignItems: 'center', gap: 10 }, 
    goalIcon: { width: 39, height: 39, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, 
    name: { color: colors.ink, fontFamily: fontBold, fontSize: 17 }, 
    meta: { color: colors.muted, fontSize: 9, marginTop: 4 }, 
    balance: { color: colors.text, fontWeight: '900', fontSize: 11 }, goalBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }, actions: { flexDirection: 'row', gap: 15 }, action: { color: colors.accent, fontSize: 10, fontWeight: '800' }, switch: { flexDirection: 'row', backgroundColor: colors.surfaceRaised, padding: 4, borderRadius: 13 }, switchItem: { flex: 1, textAlign: 'center', padding: 11, borderRadius: 10, color: colors.muted, fontSize: 11, fontWeight: '800', overflow: 'hidden' }, selected: { backgroundColor: colors.accent, color: '#102018' }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, chip: { color: colors.muted, borderWidth: 1, borderColor: colors.border, borderRadius: 11, padding: 9, fontSize: 10, overflow: 'hidden' }, chipActive: { color: colors.accent, borderColor: colors.accent }, entry: { marginBottom: 8, padding: 13 }, entryRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, entryIcon: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' }, delete: { color: colors.danger, fontSize: 9, textAlign: 'right', marginTop: 9 }, cancel: { color: colors.muted, textAlign: 'center', marginTop: 13 } });
