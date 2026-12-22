import React, { useRef } from 'react';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Field, PageTitle, Screen, WaveCard, money, useResetScrollOnFocus } from '@/components/ui';
import { colors, fontBold } from '@/theme';
import { useBudget } from '@/store/budget-context';

const keyOf=(date:Date)=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const fromKey=(key:string)=>{const [year,month,day]=key.split('-').map(Number);return new Date(year,month-1,day,12);};
export default function CalendarScreen(){
 const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
 useResetScrollOnFocus(scrollRef);
 const {plannedExpenses,categories,addPlannedExpense,deletePlannedExpense,payPlannedExpense}=useBudget();
 const today=new Date();
 const [selected,setSelected]=useState(keyOf(today));
 const [visibleMonth,setVisibleMonth]=useState(new Date(today.getFullYear(),today.getMonth(),1));
 const [title,setTitle]=useState(''),[amount,setAmount]=useState(''),[categoryId,setCategoryId]=useState(categories.find(c=>c.kind==='expense')?.id??'');
 const days=useMemo(()=>{
  const first=new Date(visibleMonth.getFullYear(),visibleMonth.getMonth(),1);
  const mondayOffset=(first.getDay()+6)%7;
  const start=new Date(first);start.setDate(first.getDate()-mondayOffset);
  return Array.from({length:42},(_,i)=>{const date=new Date(start);date.setDate(start.getDate()+i);return date;});
 },[visibleMonth]);
 const dayPlans=plannedExpenses.filter(p=>keyOf(new Date(p.date))===selected);
 const total=dayPlans.reduce((sum,p)=>sum+p.amount,0);
 const moveMonth=(delta:number)=>{
  const next=new Date(visibleMonth.getFullYear(),visibleMonth.getMonth()+delta,1);
  setVisibleMonth(next);
  const old=fromKey(selected);
  const lastDay=new Date(next.getFullYear(),next.getMonth()+1,0).getDate();
  setSelected(keyOf(new Date(next.getFullYear(),next.getMonth(),Math.min(old.getDate(),lastDay),12)));
 };
 const save=()=>{
  const n=Number(amount);
  if(!title.trim()||!Number.isFinite(n)||n<=0){Alert.alert('Check your plan','Enter a title and an amount above zero.');return;}
  if(!categories.some(c=>c.id===categoryId&&c.kind==='expense')){Alert.alert('Choose a category','Select an expense category for this plan.');return;}
  addPlannedExpense({title:title.trim(),amount:n,categoryId,date:fromKey(selected).toISOString()});
  setTitle('');setAmount('');
 };
 const selectedDate=fromKey(selected);
 return <Screen><ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" automaticallyAdjustKeyboardInsets>
  <PageTitle eyebrow="MAKE ROOM FOR GOOD THINGS" title="Your calendar" subtitle="Plan little moments before they happen."/>
  <View style={s.monthHead}>
   <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={()=>moveMonth(-1)} style={s.monthArrow}><Ionicons name="chevron-back" size={19} color={colors.ink}/></Pressable>
   <Text style={s.month}>{visibleMonth.toLocaleDateString('en-PK',{month:'long',year:'numeric'})}</Text>
   <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={()=>moveMonth(1)} style={s.monthArrow}><Ionicons name="chevron-forward" size={19} color={colors.ink}/></Pressable>
  </View>
  <View style={s.calendar}>
   {['M','T','W','T','F','S','S'].map((day,index)=><Text key={day+index} style={s.weekLabel}>{day}</Text>)}
   {days.map((date,index)=>{
    const key=keyOf(date),active=key===selected,inMonth=date.getMonth()===visibleMonth.getMonth(),has=plannedExpenses.some(p=>keyOf(new Date(p.date))===key);
    return <Pressable key={key} accessibilityRole="button" accessibilityLabel={date.toLocaleDateString('en-PK',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} accessibilityState={{selected:active}} onPress={()=>setSelected(key)} style={[s.day,active&&s.dayActive,!inMonth&&s.outsideDay]}>
     <Text style={[s.dayNum,active&&s.dayNumActive,!inMonth&&s.outsideText]}>{date.getDate()}</Text>
     <View style={[s.dot,has&&s.dotActive,active&&has&&s.dotSelected]}/>
    </Pressable>;
   })}
  </View>
  <Pressable onPress={()=>{setSelected(keyOf(today));setVisibleMonth(new Date(today.getFullYear(),today.getMonth(),1));}} style={s.todayLink}><Text style={s.todayText}>JUMP TO TODAY</Text></Pressable>
  <WaveCard color={colors.sage} style={s.wave}><Text style={s.planKicker}>A LITTLE SOMETHING PLANNED</Text><Text style={s.planTotal}>{money(total)}</Text><Text style={s.planCaption}>{dayPlans.length} {dayPlans.length===1?'plan':'plans'} for {selectedDate.toLocaleDateString('en-PK',{weekday:'long',day:'numeric',month:'short'})}</Text></WaveCard>
  <View style={s.section}><Text style={s.sectionTitle}>The day ahead</Text><Text style={s.count}>{dayPlans.length} PLANNED</Text></View>
  {dayPlans.length===0?<View style={s.empty}><View style={s.emptyIcon}><Ionicons name="sunny-outline" size={22} color={colors.sage}/></View><Text style={s.emptyTitle}>A day full of possibilities.</Text><Text style={s.emptyText}>Nothing planned yet. Add a little treat or something important below.</Text></View>:dayPlans.map(p=><Card key={p.id} style={s.planCard}><View style={s.planRow}><View style={s.planGlyph}><Ionicons name="sparkles" size={17} color={colors.accent}/></View><View style={{flex:1}}><Text style={s.planTitle}>{p.title}</Text><Text style={s.planMeta}>{categories.find(c=>c.id===p.categoryId)?.name??'Uncategorised'}</Text></View><Text style={s.planAmount}>{money(p.amount)}</Text></View><View style={s.planActions}><Text onPress={()=>Alert.alert('Mark as paid?','This will create an expense transaction for this planned item.',[{text:'Cancel',style:'cancel'},{text:'Mark as paid',onPress:()=>payPlannedExpense(p.id)}])} style={s.pay}>MARK AS PAID</Text><Text onPress={()=>deletePlannedExpense(p.id)} style={s.remove}>REMOVE</Text></View></Card>)}
  <Text style={s.sectionTitle}>Add a plan</Text><Card style={s.form}><Text style={s.label}>WHAT ARE YOU PLANNING?</Text><Field value={title} onChangeText={setTitle} placeholder="Coffee with friends, a date..."/><Text style={s.label}>ESTIMATED COST · PKR</Text><Field value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0"/><Text style={s.label}>CATEGORY</Text><View style={s.chips}>{categories.filter(c=>c.kind==='expense').map(c=><Text key={c.id} onPress={()=>setCategoryId(c.id)} style={[s.chip,categoryId===c.id&&s.chipActive]}>{c.name}</Text>)}</View><Button title="Save this plan" onPress={save} color={colors.accent}/></Card>
 </ScrollView></Screen>;
}
const s=StyleSheet.create({
 content:{paddingTop:8,paddingBottom:112},
 monthHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:4,marginBottom:13},
 month:{fontFamily:fontBold,fontSize:25,color:colors.ink},
 monthArrow:{width:38,height:38,borderRadius:14,backgroundColor:colors.surface,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:colors.border},
 calendar:{flexDirection:'row',flexWrap:'wrap',backgroundColor:colors.surface,borderRadius:23,paddingHorizontal:7,paddingVertical:11,borderWidth:1,borderColor:colors.border},
 weekLabel:{width:'14.2857%',textAlign:'center',color:colors.muted,fontSize:10,fontWeight:'900',paddingVertical:8},
 day:{width:'14.2857%',height:43,alignItems:'center',justifyContent:'center',borderRadius:13},
 dayActive:{backgroundColor:colors.purple},
 outsideDay:{opacity:.38},
 dayNum:{fontFamily:fontBold,fontSize:16,color:colors.ink},
 dayNumActive:{color:colors.white},
 outsideText:{color:colors.muted},
 dot:{width:4,height:4,borderRadius:3,backgroundColor:'transparent',marginTop:2},
 dotActive:{backgroundColor:colors.accent},
 dotSelected:{backgroundColor:colors.amber},
 todayLink:{alignSelf:'flex-end',marginTop:9,marginBottom:3,padding:5},
 todayText:{fontSize:9,fontWeight:'900',letterSpacing:1,color:colors.accent},
 wave:{marginTop:8},
 planKicker:{fontSize:9,color:'#E2EBDD',fontWeight:'900',letterSpacing:1.2},
 planTotal:{fontFamily:fontBold,fontSize:37,color:colors.white,marginTop:3},
 planCaption:{fontSize:10,color:'#E7EEE2',marginTop:1},
 section:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:23,marginBottom:10},
 sectionTitle:{fontFamily:fontBold,fontSize:23,color:colors.ink,marginTop:22,marginBottom:10},
 count:{fontSize:9,color:colors.muted,fontWeight:'900',letterSpacing:1},
 empty:{backgroundColor:colors.surface,borderRadius:24,padding:20,alignItems:'center'},
 emptyIcon:{width:47,height:47,borderRadius:18,backgroundColor:'#E7EDE2',alignItems:'center',justifyContent:'center'},
 emptyTitle:{fontFamily:fontBold,fontSize:21,color:colors.ink,marginTop:10},
 emptyText:{fontSize:11,color:colors.muted,textAlign:'center',lineHeight:17,marginTop:4},
 planCard:{marginBottom:9},
 planRow:{flexDirection:'row',alignItems:'center',gap:11},
 planGlyph:{width:39,height:39,borderRadius:15,backgroundColor:'#E9DFF2',alignItems:'center',justifyContent:'center'},
 planTitle:{fontFamily:fontBold,fontSize:18,color:colors.ink},
 planMeta:{fontSize:10,color:colors.muted,marginTop:1},
 planAmount:{fontFamily:fontBold,fontSize:16,color:colors.ink},
 planActions:{flexDirection:'row',justifyContent:'flex-end',gap:20,marginTop:13},
 pay:{fontFamily:fontBold,fontSize:14,color:colors.sage},
 remove:{fontFamily:fontBold,fontSize:14,color:colors.danger},
 form:{marginTop:2},
 label:{fontSize:9,color:colors.muted,fontWeight:'900',letterSpacing:1,marginTop:12,marginBottom:4},
 chips:{flexDirection:'row',flexWrap:'wrap',gap:7},
 chip:{fontSize:10,color:colors.muted,borderWidth:1,borderColor:colors.border,borderRadius:13,paddingHorizontal:10,paddingVertical:8,overflow:'hidden'},
 chipActive:{backgroundColor:'#E9DFF2',color:colors.accentDeep,borderColor:colors.accent},
});
