import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Field, PageTitle, Screen, money } from '@/components/ui';
import { colors } from '@/theme';
import { useBudget } from '@/store/budget-context';

export default function SettingsScreen(){
 const {monthlyIncome,salaryOverrides,warningPercent,paymentMethods,updateIncome,setSalaryOverride,setWarningPercent,setPaymentMethods}=useBudget();
 const [income,setIncome]=useState(String(monthlyIncome));const [override,setOverride]=useState('');const [methods,setMethods]=useState(paymentMethods.join('\n'));const [warning,setWarning]=useState(String(warningPercent));
 const now=new Date();const month=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
 useEffect(()=>setIncome(String(monthlyIncome)),[monthlyIncome]);
 useEffect(()=>setOverride(salaryOverrides[month]===undefined?'':String(salaryOverrides[month])),[salaryOverrides,month]);
 const save=()=>{const n=Number(income);const w=Number(warning);if(!Number.isSafeInteger(n)||n<=0||!Number.isFinite(w)||w<1||w>100){Alert.alert('Invalid settings','Income must be positive and warning threshold must be 1–100%.');return;}const list=methods.split('\n').map(x=>x.trim()).filter(Boolean);if(!list.length){Alert.alert('Payment methods','Keep at least one payment method.');return;}updateIncome(n);setWarningPercent(w);setPaymentMethods([...new Set(list)]);Alert.alert('Saved','Your settings were updated on this device.');};
 const saveOverride=()=>{if(!override.trim()){setSalaryOverride(month,null);Alert.alert('Override cleared','The baseline salary will be used this month.');return;}const n=Number(override);if(!Number.isSafeInteger(n)||n<=0){Alert.alert('Invalid override','Enter a positive whole amount.');return;}setSalaryOverride(month,n);Alert.alert('Saved','This month’s salary override has been saved.');};
 return <Screen><ScrollView contentContainerStyle={s.content}><PageTitle eyebrow="Preferences & configuration" title="Settings" subtitle="Manage your baseline income, monthly salary, alerts and payment methods."/>
 <Card><Text style={s.heading}>Baseline take-home salary</Text><Text style={s.label}>MONTHLY INCOME (PKR)</Text><Field value={income} onChangeText={setIncome} keyboardType="number-pad" placeholder="47000"/><Text style={s.help}>Used for months without a salary override. Gross salary and payroll deductions are not included.</Text><Button title="Save baseline income" onPress={save}/></Card>
 <Card style={s.card}><Text style={s.heading}>Salary override · {now.toLocaleDateString('en-PK',{month:'long',year:'numeric'})}</Text><Text style={s.label}>ACTUAL TAKE-HOME THIS MONTH (PKR)</Text><Field value={override} onChangeText={setOverride} keyboardType="number-pad" placeholder={'Baseline: '+money(monthlyIncome)}/><Button title="Save monthly override" onPress={saveOverride}/><Text style={s.help}>Leave blank and save to use your baseline income again.</Text></Card>
 <Card style={s.card}><Text style={s.heading}>Budget warning</Text><Text style={s.label}>NEAR-LIMIT ALERT THRESHOLD (%)</Text><Field value={warning} onChangeText={setWarning} keyboardType="number-pad" placeholder="85"/><Text style={s.help}>Categories are marked near limit when spending reaches this percentage of their planned budget.</Text><Text style={s.label}>PAYMENT METHODS · ONE PER LINE</Text><Field value={methods} onChangeText={setMethods} multiline numberOfLines={6} placeholder="Cash&#10;Debit Card"/></Card>
 <Card style={s.card}><Text style={s.heading}>Data & privacy</Text><Text style={s.help}>This version stores data locally on this device using AsyncStorage. It does not yet provide database-grade offline storage, cloud accounts, shared workspaces, cross-device sync or backup. Export and restore are not implemented.</Text></Card>
 </ScrollView></Screen>;
}
const s=StyleSheet.create({content:{paddingBottom:35},card:{marginTop:12},heading:{color:colors.text,fontSize:14,fontWeight:'800'},label:{color:colors.muted,fontSize:10,fontWeight:'800',marginTop:15,marginBottom:6},help:{color:colors.muted,fontSize:10,lineHeight:16,marginTop:8}});
