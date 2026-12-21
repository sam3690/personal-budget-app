import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Field, PageTitle, Screen, WaveCard, money } from '@/components/ui';
import { colors, fontBold, fontLight } from '@/theme';
import { useBudget } from '@/store/budget-context';

const keyOf=(d:Date)=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
export default function CalendarScreen(){
 const {plannedExpenses,categories,addPlannedExpense,deletePlannedExpense,payPlannedExpense}=useBudget();
 const [selected,setSelected]=useState(keyOf(new Date()));
 const [title,setTitle]=useState(''),[amount,setAmount]=useState(''),[categoryId,setCategoryId]=useState(categories.find(c=>c.kind==='expense')?.id??'');
 const days=useMemo(()=>Array.from({length:21},(_,i)=>{const d=new Date();d.setDate(d.getDate()-3+i);return d}),[]);
 const dayPlans=plannedExpenses.filter(p=>keyOf(new Date(p.date))===selected);
 const total=dayPlans.reduce((a,p)=>a+p.amount,0);
 const save=()=>{const n=Number(amount);if(!title.trim()||!Number.isFinite(n)||n<=0){Alert.alert('Check your plan','Enter a title and an amount above zero.');return;}addPlannedExpense({title:title.trim(),amount:n,categoryId,date:new Date(selected+'T12:00:00').toISOString()});setTitle('');setAmount('');};
 return <Screen><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
  <PageTitle eyebrow="MAKE ROOM FOR GOOD THINGS" title="Your calendar" subtitle="Plan little moments before they happen."/>
  <View style={s.monthHead}><Text style={s.month}>{new Date(selected+'T12:00:00').toLocaleDateString('en-PK',{month:'long',year:'numeric'})}</Text><View style={s.monthIcon}><Ionicons name="calendar" size={19} color={colors.accent}/></View></View>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.days}>
   {days.map(d=>{const k=keyOf(d),active=k===selected,has=plannedExpenses.some(p=>keyOf(new Date(p.date))===k);return <Pressable key={k} onPress={()=>setSelected(k)} style={[s.day,active&&s.dayActive]}><Text style={[s.weekday,active&&s.weekdayActive]}>{d.toLocaleDateString('en',{weekday:'short'}).slice(0,3)}</Text><Text style={[s.dayNum,active&&s.dayNumActive]}>{d.getDate()}</Text><View style={[s.dot,has&&{backgroundColor:active?colors.amber:colors.accent}]}/></Pressable>})}
  </ScrollView>
  <WaveCard color={colors.sage} style={s.wave}><Text style={s.planKicker}>A LITTLE SOMETHING PLANNED</Text><Text style={s.planTotal}>{money(total)}</Text><Text style={s.planCaption}>{dayPlans.length} {dayPlans.length===1?'plan':'plans'} for {new Date(selected+'T12:00:00').toLocaleDateString('en-PK',{weekday:'long',day:'numeric',month:'short'})}</Text></WaveCard>
  <View style={s.section}><Text style={s.sectionTitle}>The day ahead</Text><Text style={s.count}>{dayPlans.length} PLANNED</Text></View>
  {dayPlans.length===0?<View style={s.empty}><View style={s.emptyIcon}><Ionicons name="sunny-outline" size={22} color={colors.sage}/></View><Text style={s.emptyTitle}>A day full of possibilities.</Text><Text style={s.emptyText}>Nothing planned yet. Add a little treat or something important below.</Text></View>:dayPlans.map(p=><Card key={p.id} style={s.planCard}><View style={s.planRow}><View style={s.planGlyph}><Ionicons name="sparkles" size={17} color={colors.accent}/></View><View style={{flex:1}}><Text style={s.planTitle}>{p.title}</Text><Text style={s.planMeta}>{categories.find(c=>c.id===p.categoryId)?.name??'Uncategorised'}</Text></View><Text style={s.planAmount}>{money(p.amount)}</Text></View><View style={s.planActions}><Text onPress={()=>Alert.alert('Mark as paid?','This will create an expense transaction for this planned item.',[{text:'Cancel',style:'cancel'},{text:'Mark as paid',onPress:()=>payPlannedExpense(p.id)}])} style={s.pay}>MARK AS PAID</Text><Text onPress={()=>deletePlannedExpense(p.id)} style={s.remove}>REMOVE</Text></View></Card>)}
  <Text style={s.sectionTitle}>Add a plan</Text><Card style={s.form}><Text style={s.label}>WHAT ARE YOU PLANNING?</Text><Field value={title} onChangeText={setTitle} placeholder="Coffee with friends, a date..."/><Text style={s.label}>ESTIMATED COST · PKR</Text><Field value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0"/><Text style={s.label}>CATEGORY</Text><View style={s.chips}>{categories.filter(c=>c.kind==='expense').map(c=><Text key={c.id} onPress={()=>setCategoryId(c.id)} style={[s.chip,categoryId===c.id&&s.chipActive]}>{c.name}</Text>)}</View><Button title="Save this plan" onPress={save} color={colors.accent}/></Card>
 </ScrollView></Screen>;
}
const s=StyleSheet.create({
 content:{paddingTop:8,paddingBottom:112},
 monthHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:4},
 month:{fontFamily:fontBold,fontSize:25,color:colors.ink},
 monthIcon:{width:40,height:40,borderRadius:15,backgroundColor:'#E9DFF2',alignItems:'center',justifyContent:'center'},
 days:{gap:8,paddingVertical:14},
 day:{width:53,height:76,borderRadius:18,backgroundColor:colors.surface,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#EAE2D2'},
 dayActive:{backgroundColor:colors.purple,borderColor:colors.purple},
 weekday:{fontSize:10,color:colors.muted,fontWeight:'700'},
 weekdayActive:{color:'#EDE3F6'},
 dayNum:{fontFamily:fontBold,fontSize:24,color:colors.ink,marginTop:1},
 dayNumActive:{color:colors.white},
 dot:{width:5,height:5,borderRadius:3,backgroundColor:'transparent',marginTop:3},
 wave:{marginTop:2},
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