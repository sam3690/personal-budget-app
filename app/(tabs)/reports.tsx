import React, { useRef } from 'react';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, PageTitle, Progress, Screen, WaveCard, money, useResetScrollOnFocus } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontBold } from '@/theme';
import { useBudget } from '@/store/budget-context';
import { exportBudgetWorkbook } from '@/utils/export-budget';

export default function ReportsScreen(){
 const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
 useResetScrollOnFocus(scrollRef);
 const budgetData=useBudget();
 const {transactions,categories,monthlyIncome,salaryOverrides,payrollByMonth}=budgetData;
 const [monthOffset,setMonthOffset]=useState(0);
 const selected=new Date(new Date().getFullYear(),new Date().getMonth()+monthOffset,1);
 const [exporting,setExporting]=useState(false);
 const exportMonth=selected.getFullYear()+'-'+String(selected.getMonth()+1).padStart(2,'0');
 const exportMonthReport=async()=>{try{setExporting(true);await exportBudgetWorkbook(budgetData,exportMonth);}catch(error){Alert.alert('Export failed',error instanceof Error?error.message:'Could not export this month.');}finally{setExporting(false);}};
 const key=(d:Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
 const start=selected;const end=new Date(selected.getFullYear(),selected.getMonth()+1,1);
 const monthTransactions=transactions.filter(t=>new Date(t.date)>=start&&new Date(t.date)<end);
 const expenses=monthTransactions.filter(t=>t.kind==='expense');const income=monthTransactions.filter(t=>t.kind==='income');
 const spent=expenses.reduce((a,t)=>a+t.amount,0);const extraIncome=income.reduce((a,t)=>a+t.amount,0);
 const salary=salaryOverrides[key(selected)]??monthlyIncome;
 const payroll=payrollByMonth[key(selected)]??{groceryDeduction:14345,reimbursementExpected:14000,reimbursementReceived:false};
 const cashAfterPayroll=salary-payroll.groceryDeduction+(payroll.reimbursementReceived?payroll.reimbursementExpected:0);
 const expenseCategories=categories.filter(c=>c.kind==='expense');
 const rows=expenseCategories.map(c=>({...c,actual:expenses.filter(t=>t.categoryId===c.id).reduce((a,t)=>a+t.amount,0)})).sort((a,b)=>b.actual-a.actual);
 const planned=expenseCategories.reduce((a,c)=>a+c.monthlyBudget,0);
 const months=useMemo(()=>Array.from({length:12},(_,i)=>{const d=new Date(selected.getFullYear(),selected.getMonth()-11+i,1);const next=new Date(d.getFullYear(),d.getMonth()+1,1);const total=transactions.filter(t=>t.kind==='expense'&&new Date(t.date)>=d&&new Date(t.date)<next).reduce((a,t)=>a+t.amount,0);return {label:d.toLocaleDateString('en-PK',{month:'short',year:'2-digit'}),total};}),[transactions,selected.getFullYear(),selected.getMonth()]);
 const max=Math.max(planned,...months.map(m=>m.total),1);
 return <Screen><ScrollView ref={scrollRef} contentContainerStyle={s.content}><PageTitle eyebrow="Understand your patterns" title="Monthly reports" subtitle="Review category performance and compare your spending over time."/>
 <WaveCard color={colors.purple} style={s.hero}><View style={s.monthNav}><Text onPress={()=>setMonthOffset(x=>x-1)} style={s.nav}>‹</Text><Text style={s.month}>{selected.toLocaleDateString('en-PK',{month:'long',year:'numeric'})}</Text><Text onPress={()=>setMonthOffset(x=>Math.min(0,x+1))} style={[s.nav,monthOffset===0&&{opacity:.25}]}>›</Text></View><View style={s.stats}><View><Text style={s.label}>CASH AFTER PAYROLL</Text><Text style={s.value}>{money(cashAfterPayroll)}</Text></View><View><Text style={s.label}>SPENT</Text><Text style={s.value}>{money(spent)}</Text></View></View><View style={s.stats}><View><Text style={s.label}>REIMBURSEMENT RECEIVED</Text><Text style={s.value}>{money(payroll.reimbursementReceived?payroll.reimbursementExpected:0)}</Text></View><View><Text style={s.label}>BUDGET REMAINING</Text><Text style={s.value}>{money(planned-spent)}</Text></View></View><Text style={s.heroSub}>Salary {money(salary)} · Grocery deduction {money(payroll.groceryDeduction)} · Other income {money(extraIncome)}</Text><Text style={s.heroSub}>{monthTransactions.length} transactions recorded</Text></WaveCard>
 <Pressable disabled={exporting} onPress={exportMonthReport} style={s.exportButton}>{exporting?<ActivityIndicator color={colors.white}/>:<Ionicons name="download-outline" size={17} color={colors.white}/>}<Text style={s.exportButtonText}>{exporting?'Preparing report…':'Export this month'}</Text></Pressable>
 <Text style={s.heading}>Category breakdown</Text><Card>{rows.length===0?<Text style={s.sub}>No expense categories configured.</Text>:rows.map(c=><View key={c.id} style={s.category}><View style={s.row}><View style={{flex:1}}><Text style={s.name}>{c.name}</Text><Text style={s.sub}>Planned {money(c.monthlyBudget)}</Text></View><View style={{alignItems:'flex-end'}}><Text style={s.value}>{money(c.actual)}</Text><Text style={[s.sub,c.actual>c.monthlyBudget?{color:colors.danger}:null]}>{c.monthlyBudget>0?Math.round(c.actual/c.monthlyBudget*100)+'% used':'No budget'}</Text></View></View><Progress value={c.monthlyBudget>0?c.actual/c.monthlyBudget*100:0}/></View>)}</Card>
 <Text style={s.heading}>12-month spending trend</Text><Card><Text style={s.sub}>Actual expenses by month</Text>{months.map(m=><View key={m.label} style={s.trend}><Text style={s.monthLabel}>{m.label}</Text><View style={s.track}><View style={[s.fill,{width:(m.total/max*100)+'%'}]}/></View><Text style={s.trendValue}>{money(m.total)}</Text></View>)}</Card>
 <Text style={s.foot}>Planned category amounts are the current monthly budgets. Historical actuals are calculated from transaction dates; changing a category budget does not rewrite past transactions.</Text>
 </ScrollView></Screen>;
}
const s=StyleSheet.create({content:{paddingBottom:36},hero:{marginBottom:4},monthNav:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},nav:{color:colors.white,fontSize:30,paddingHorizontal:8},month:{color:colors.white,fontFamily:fontBold,fontSize:20},stats:{flexDirection:'row',justifyContent:'space-between',marginTop:20,gap:10},label:{color:'#E9DDF4',fontSize:9,fontWeight:'800'},value:{color:colors.white,fontFamily:fontBold,fontSize:17,marginTop:5},sub:{color:colors.muted,fontSize:10,marginTop:5},heroSub:{color:'#E9DDF4',fontSize:10,marginTop:5},exportButton:{marginTop:12,minHeight:44,borderRadius:14,backgroundColor:colors.sage,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},exportButtonText:{color:colors.white,fontFamily:fontBold,fontSize:14},heading:{color:colors.ink,fontFamily:fontBold,fontSize:23,marginTop:22,marginBottom:10},category:{marginBottom:14},row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8},name:{color:colors.text,fontSize:11,fontWeight:'700'},trend:{flexDirection:'row',alignItems:'center',gap:8,marginTop:13},monthLabel:{color:colors.muted,fontSize:9,width:43},track:{height:7,backgroundColor:colors.border,borderRadius:9,overflow:'hidden',flex:1},fill:{height:7,backgroundColor:colors.accent,borderRadius:9},trendValue:{color:colors.text,fontSize:9,width:76,textAlign:'right'},foot:{color:colors.muted,fontSize:10,lineHeight:16,marginTop:18}});
