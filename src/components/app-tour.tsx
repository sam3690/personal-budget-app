import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontBold, fontLight } from '@/theme';

const steps = [
  {icon:'home-outline' as const,eyebrow:'YOUR OVERVIEW',title:'Home, at a glance.',body:'See your monthly picture in one place: what came in, what went out, what remains, and where your money is going.',tip:'Start here whenever you want a quick check-in.'},
  {icon:'wallet-outline' as const,eyebrow:'EVERY RUPEE',title:'Track it in Wallet.',body:'Add income and expenses, choose categories and payment methods, add notes, and review your transaction history. Export transactions when you need a copy.',tip:'A quick entry after spending keeps your records useful.'},
  {icon:'pie-chart-outline' as const,eyebrow:'PLAN AHEAD',title:'Set category budgets.',body:'Create categories and monthly limits, then watch your spending against each limit. Adjust your plan as real life changes.',tip:'Start with a few categories. You can refine them later.'},
  {icon:'leaf-outline' as const,eyebrow:'BUILD YOUR BUFFER',title:'Make progress with Savings.',body:'Create savings goals, set targets, and record contributions or withdrawals to see your progress over time.',tip:'Small, consistent contributions add up.'},
  {icon:'calendar-outline' as const,eyebrow:'STAY PREPARED',title:'Plan what is coming.',body:'Use Plans to keep upcoming expenses visible, so you can prepare for them instead of being surprised.',tip:'Check your plans when setting your monthly budget.'},
];
export default function AppTour({onComplete}:{onComplete:()=>void}){
 const [step,setStep]=useState(0);
 const current=steps[step];
 const finish=()=>onComplete();
 return <View style={s.screen}>
  <View style={s.top}><Text style={s.brand}>POCKETBUDGET</Text><Pressable onPress={finish} accessibilityRole="button" hitSlop={12}><Text style={s.skip}>SKIP TOUR</Text></Pressable></View>
  <View style={s.progressRow}>{steps.map((item,index)=><View key={item.eyebrow} style={[s.progress,index<=step&&s.progressActive]}/>)}</View>
  <View style={s.center}>
   <View style={s.iconHalo}><View style={s.iconCircle}><Ionicons name={current.icon} size={42} color={colors.ink}/></View></View>
   <Text style={s.eyebrow}>{current.eyebrow} · 0{step+1} / 0{steps.length}</Text>
   <Text style={s.title}>{current.title}</Text>
   <Text style={s.body}>{current.body}</Text>
   <View style={s.tip}><Ionicons name="bulb-outline" size={17} color={colors.purple}/><Text style={s.tipText}>{current.tip}</Text></View>
  </View>
  <View style={s.footer}>
   <View style={s.controls}>
    <Pressable accessibilityRole="button" disabled={step===0} onPress={()=>setStep(v=>Math.max(0,v-1))} style={[s.back,step===0&&s.disabled]}><Text style={s.backText}>Back</Text></Pressable>
    <Pressable accessibilityRole="button" onPress={()=>step===steps.length-1?finish():setStep(v=>Math.min(steps.length-1,v+1))} style={s.next}><Text style={s.nextText}>{step===steps.length-1?'Start using PocketBudget':'Next'}</Text><Ionicons name="arrow-forward" size={18} color="#FFFFFF"/></Pressable>
   </View>
   <Text style={s.footerHint}>You can replay this tour anytime from Settings.</Text>
  </View>
 </View>;
}
const s=StyleSheet.create({
 screen:{flex:1,backgroundColor:colors.background,paddingHorizontal:24,paddingTop:24,paddingBottom:30,justifyContent:'space-between'},
 top:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},brand:{fontFamily:fontBold,fontSize:13,letterSpacing:2,color:colors.ink},skip:{fontSize:10,fontWeight:'900',letterSpacing:1,color:colors.muted,padding:8},
 progressRow:{flexDirection:'row',gap:6,marginTop:34},progress:{height:4,flex:1,borderRadius:3,backgroundColor:colors.border},progressActive:{backgroundColor:colors.purple},
 center:{alignItems:'center',paddingHorizontal:4,marginTop:10},iconHalo:{width:124,height:124,borderRadius:62,backgroundColor:'#EEE5F6',alignItems:'center',justifyContent:'center',marginBottom:32},iconCircle:{width:88,height:88,borderRadius:44,backgroundColor:colors.accent,alignItems:'center',justifyContent:'center'},
 eyebrow:{color:colors.purple,fontSize:10,fontWeight:'900',letterSpacing:1.7,textAlign:'center'},title:{fontFamily:fontBold,fontSize:35,lineHeight:40,color:colors.ink,textAlign:'center',marginTop:13},body:{fontFamily:fontLight,fontSize:17,lineHeight:26,color:colors.muted,textAlign:'center',marginTop:14,maxWidth:320},
 tip:{flexDirection:'row',alignItems:'center',gap:9,backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:17,padding:14,marginTop:26,width:'100%'},tipText:{flex:1,color:colors.text,fontSize:12,lineHeight:18},
 footer:{gap:15},controls:{flexDirection:'row',gap:10},back:{width:90,minHeight:54,borderRadius:17,borderWidth:1,borderColor:colors.border,alignItems:'center',justifyContent:'center'},backText:{color:colors.ink,fontFamily:fontBold,fontSize:16},disabled:{opacity:0.35},next:{flex:1,minHeight:54,borderRadius:17,backgroundColor:colors.purple,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:9},nextText:{color:'#FFFFFF',fontFamily:fontBold,fontSize:17},footerHint:{textAlign:'center',color:colors.muted,fontSize:10}
});
