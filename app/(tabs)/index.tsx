import React, { useRef } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Screen, money, WaveCard, SectionTitle, useResetScrollOnFocus } from '@/components/ui';
import { colors, mascots, fontBold, fontLight } from '@/theme';
import { useBudget } from '@/store/budget-context';

export default function Home() {
 const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
 useResetScrollOnFocus(scrollRef);
 const {monthlyIncome,salaryOverrides,payrollByMonth,transactions,categories,savingsEntries,mascot,setMascot}=useBudget();
 if(mascot===null) return <Screen><View style={s.onboard}>
  <Text style={s.onboardEyebrow}>A FRESH START</Text>
  <Text style={s.onboardTitle}>Choose your <Text style={s.onboardBold}>money buddy.</Text></Text>
  <Text style={s.onboardSub}>A little companion to help you make room for what matters.</Text>
  <View style={s.mascotChoices}>{mascots.map((m,i)=><Pressable key={m.name} onPress={()=>setMascot(i)} style={({pressed})=>[s.mascotChoice,pressed&&{transform:[{scale:.96}]}]}><View style={[s.mascotCircle,{backgroundColor:['#E9DDF4','#DDECF5','#F8E7B7'][i]}]}><Text style={s.mascotEmoji}>{m.face}</Text></View><Text style={s.mascotName}>{m.name}</Text><Text style={s.mascotHint}>Choose me</Text></Pressable>)}</View>
  <Text style={s.onboardFoot}>YOUR MONEY, WITH A LITTLE MORE JOY.</Text>
 </View></Screen>;
 const now=new Date(),month=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
 const start=new Date(now.getFullYear(),now.getMonth(),1),end=new Date(now.getFullYear(),now.getMonth()+1,1);
 const monthTx=transactions.filter(t=>new Date(t.date)>=start&&new Date(t.date)<end);
 const expenses=monthTx.filter(t=>t.kind==='expense'),income=monthTx.filter(t=>t.kind==='income');
 const spent=expenses.reduce((a,t)=>a+t.amount,0),extra=income.reduce((a,t)=>a+t.amount,0);
 const salary=salaryOverrides[month]??monthlyIncome;
 const payroll=payrollByMonth[month]??{groceryDeduction:14345,reimbursementExpected:14000,reimbursementReceived:false};
 const reimbursement=payroll.reimbursementReceived?payroll.reimbursementExpected:0;
 const entries=savingsEntries.filter(e=>new Date(e.date)>=start&&new Date(e.date)<end);
 const saved=entries.filter(e=>e.kind==='contribution').reduce((a,e)=>a+e.amount,0)-entries.filter(e=>e.kind==='withdrawal').reduce((a,e)=>a+e.amount,0);
 const budget=categories.filter(c=>c.kind==='expense').reduce((a,c)=>a+c.monthlyBudget,0);
 const left=salary-payroll.groceryDeduction+reimbursement+extra-spent-saved, safeToday=Math.max(0,left/(new Date(now.getFullYear(),now.getMonth()+1,0).getDate()-now.getDate()+1));
 const used=budget?Math.min(100,spent/budget*100):0;
 const top=categories.filter(c=>c.kind==='expense').map(c=>({...c,actual:expenses.filter(t=>t.categoryId===c.id).reduce((a,t)=>a+t.amount,0)})).filter(c=>c.actual>0).sort((a,b)=>b.actual-a.actual).slice(0,3);
 const recent=monthTx.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
 const buddy=mascots[mascot??1];
 return <Screen><ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
  <View style={s.top}><View><Text style={s.hello}>HELLO THERE</Text><Text style={s.greeting}>Make today <Text style={s.bold}>yours.</Text></Text></View><Pressable onPress={()=>setMascot(((mascot??1)+1)%mascots.length)} style={s.buddy}><Text style={s.buddyFace}>{buddy.face}</Text></Pressable></View>
  <View style={s.rule}><View style={s.ruleNumber}><Text style={s.ruleNo}>67</Text></View><View style={{flex:1}}><Text style={s.ruleTitle}>SET YOUR RULES</Text><Text style={s.ruleSub}>A little plan makes room for good things.</Text></View><Link href="/(tabs)/budget" asChild><Pressable style={s.ruleArrow}><Ionicons name="arrow-forward" size={16} color={colors.ink}/></Pressable></Link></View>
  <WaveCard color={colors.purple} style={s.wave}>
   <View style={s.cardHead}><View><Text style={s.cardKicker}>YOUR MONTHLY PLAN</Text><Text style={s.cardTitle}>Joy budget</Text></View><View style={s.cardIcon}><Ionicons name="sparkles" size={18} color={colors.ink}/></View></View>
   <View style={s.amountRow}><View><Text style={s.cardLabel}>AVAILABLE</Text><Text style={s.cardAmount}>{money(left)}</Text></View><View style={{alignItems:'flex-end'}}><Text style={s.cardLabel}>SPENT</Text><Text style={s.cardAmount}>{money(spent)}</Text></View></View>
   <View style={s.track}><View style={[s.fill,{width:used+'%'}]}/></View>
   <View style={s.cardFoot}><Text style={s.cardFootText}>{Math.round(used)}% of planned category limits used</Text><Link href="/(tabs)/budget" asChild><Pressable style={s.circleArrow}><Ionicons name="arrow-up" size={17} color={colors.ink}/></Pressable></Link></View>
  </WaveCard>
  <WaveCard color={colors.amber} style={s.wave}>
   <View style={s.treatHead}><View><Text style={s.treatKicker}>A LITTLE ROOM FOR JOY</Text><Text style={s.treatTitle}>Safe to spend today</Text></View><View style={s.treatIcon}><Ionicons name="sunny" size={22} color={colors.ink}/></View></View>
   <Text style={s.safeAmount}>{money(safeToday)}</Text>
   <Text style={s.treatCaption}>A daily guide based on what remains this month.</Text>
   <Link href="/(tabs)/transactions" asChild><Pressable style={s.treatButton}><Text style={s.treatButtonText}>Add a little moment</Text><Ionicons name="sparkles" size={15} color={colors.ink}/></Pressable></Link>
  </WaveCard>
  <View style={s.quickRow}>
   {[{icon:'wallet-outline',label:'Wallet',href:'/(tabs)/transactions'},{icon:'pie-chart-outline',label:'Budget',href:'/(tabs)/budget'},{icon:'leaf-outline',label:'Savings',href:'/(tabs)/savings'},{icon:'calendar-outline',label:'Plans',href:'/(tabs)/calendar'}].map(item=><Link key={item.label} href={item.href as any} asChild><Pressable style={s.quick}><View style={s.quickIcon}><Ionicons name={item.icon as any} size={19} color={colors.accentDeep}/></View><Text style={s.quickLabel}>{item.label}</Text></Pressable></Link>)}
  </View>
  <View style={s.moreTools}>
   <Link href="/(tabs)/budget" asChild><Pressable style={s.tool}><Ionicons name="pie-chart-outline" size={16} color={colors.accent}/><Text style={s.toolText}>Budget limits</Text><Ionicons name="chevron-forward" size={14} color={colors.muted}/></Pressable></Link>
   <Link href="/(tabs)/savings" asChild><Pressable style={s.tool}><Ionicons name="leaf-outline" size={16} color={colors.sage}/><Text style={s.toolText}>Savings goals</Text><Ionicons name="chevron-forward" size={14} color={colors.muted}/></Pressable></Link>
   <Link href="/(tabs)/reports" asChild><Pressable style={s.tool}><Ionicons name="stats-chart-outline" size={16} color={colors.sky}/><Text style={s.toolText}>Monthly reports</Text><Ionicons name="chevron-forward" size={14} color={colors.muted}/></Pressable></Link>
   <Link href="/(tabs)/settings" asChild><Pressable style={s.tool}><Ionicons name="options-outline" size={16} color={colors.muted}/><Text style={s.toolText}>Settings</Text><Ionicons name="chevron-forward" size={14} color={colors.muted}/></Pressable></Link>
  </View>
  <SectionTitle action="THIS MONTH">Recent spending</SectionTitle>
  {recent.length===0?<View style={s.empty}><Text style={s.emptyTitle}>Your story starts here.</Text><Text style={s.emptySub}>Add your first expense and watch your money find its rhythm.</Text></View>:recent.map(t=><View key={t.id} style={s.recent}><View style={s.recentIcon}><Ionicons name={t.kind==='income'?'arrow-down':'arrow-up'} size={17} color={t.kind==='income'?colors.sage:colors.accent}/></View><View style={{flex:1}}><Text style={s.recentTitle}>{t.title}</Text><Text style={s.recentMeta}>{categories.find(c=>c.id===t.categoryId)?.name??'Uncategorized'}</Text></View><Text style={s.recentAmount}>{t.kind==='income'?'+':'−'}{money(t.amount)}</Text></View>)}
  <SectionTitle>Where it goes</SectionTitle>
  {top.length===0?<Text style={s.emptySub}>Your category insights will appear here.</Text>:top.map((c,i)=><View key={c.id} style={s.category}><View style={s.catDotWrap}><View style={[s.catDot,{backgroundColor:[colors.purple,colors.sage,colors.amber][i]}]}/></View><View style={{flex:1}}><Text style={s.catName}>{c.name}</Text><View style={s.catTrack}><View style={[s.catFill,{width:(c.monthlyBudget?Math.min(100,c.actual/c.monthlyBudget*100):0)+'%',backgroundColor:[colors.purple,colors.sage,colors.amber][i]}]}/></View></View><Text style={s.catAmount}>{money(c.actual)}</Text></View>)}
  <View style={s.balance}><Text style={s.balanceLabel}>AVAILABLE THIS MONTH</Text><Text style={s.balanceAmount}>{money(left)}</Text><Text style={s.balanceSub}>Salary − grocery deduction + received reimbursement + income − expenses − net savings.</Text></View>
 </ScrollView></Screen>;
}
const s=StyleSheet.create({
 onboard:{flex:1,justifyContent:'center',paddingHorizontal:5},
 onboardEyebrow:{fontSize:10,letterSpacing:2,color:colors.sage,fontWeight:'900',textAlign:'center'},
 onboardTitle:{fontFamily:fontLight,fontSize:38,color:colors.ink,textAlign:'center',marginTop:12,lineHeight:43},
 onboardBold:{fontFamily:fontBold},
 onboardSub:{fontSize:12,color:colors.muted,textAlign:'center',lineHeight:19,marginTop:8,maxWidth:280,alignSelf:'center'},
 mascotChoices:{flexDirection:'row',justifyContent:'space-between',gap:7,marginTop:38},
 mascotChoice:{flex:1,alignItems:'center',backgroundColor:colors.surface,borderRadius:22,paddingVertical:15,paddingHorizontal:5,borderWidth:1,borderColor:'#EAE2D2'},
 mascotCircle:{width:68,height:68,borderRadius:34,alignItems:'center',justifyContent:'center'},
 mascotEmoji:{fontSize:39},
 mascotName:{fontFamily:fontBold,fontSize:16,color:colors.ink,marginTop:10,textAlign:'center'},
 mascotHint:{fontSize:9,color:colors.muted,marginTop:2},
 onboardFoot:{fontSize:9,color:colors.muted,letterSpacing:1.4,fontWeight:'900',textAlign:'center',marginTop:40},
 content:{paddingTop:8,paddingBottom:112},
 top:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
 hello:{fontSize:10,letterSpacing:1.8,color:colors.muted,fontWeight:'800'},
 greeting:{fontFamily:fontLight,fontSize:33,color:colors.ink,marginTop:3},
 bold:{fontFamily:fontBold},
 buddy:{width:52,height:52,borderRadius:26,backgroundColor:'#E7DDF1',alignItems:'center',justifyContent:'center',borderWidth:4,borderColor:colors.white},
 buddyFace:{fontSize:29},
 rule:{marginTop:16,marginBottom:5,flexDirection:'row',alignItems:'center',gap:12,padding:12,backgroundColor:'#EEE8D9',borderRadius:20},
 ruleNumber:{width:43,height:43,borderWidth:1.5,borderColor:colors.sage,borderRadius:13,alignItems:'center',justifyContent:'center'},
 ruleNo:{fontFamily:fontBold,fontSize:21,color:colors.sage},
 ruleTitle:{fontFamily:fontBold,fontSize:16,color:colors.ink,letterSpacing:.6},
 ruleSub:{fontSize:9,color:colors.muted,marginTop:2},
 ruleArrow:{width:32,height:32,borderRadius:16,backgroundColor:colors.white,alignItems:'center',justifyContent:'center'},
 wave:{marginTop:9},
 cardHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 cardKicker:{fontSize:9,color:'#E8DDF3',fontWeight:'900',letterSpacing:1.3},
 cardTitle:{fontFamily:fontBold,fontSize:27,color:colors.white,marginTop:2},
 cardIcon:{width:37,height:37,borderRadius:19,backgroundColor:'#D8C4EB',alignItems:'center',justifyContent:'center'},
 amountRow:{flexDirection:'row',justifyContent:'space-between',marginTop:20},
 cardLabel:{fontSize:9,color:'#E7D9F2',fontWeight:'800',letterSpacing:1},
 cardAmount:{fontFamily:fontBold,fontSize:22,color:colors.white,marginTop:3},
 track:{height:11,backgroundColor:'#BCA1D9',borderRadius:8,marginTop:14,overflow:'hidden'},
 fill:{height:'100%',backgroundColor:colors.sky,borderRadius:8},
 cardFoot:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:11},
 cardFootText:{fontSize:10,color:colors.white,fontWeight:'700'},
 circleArrow:{width:31,height:31,borderRadius:16,backgroundColor:colors.white,alignItems:'center',justifyContent:'center'},
 treatHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 treatKicker:{fontSize:9,color:'#73551B',fontWeight:'900',letterSpacing:1.1},
 treatTitle:{fontFamily:fontBold,fontSize:24,color:colors.ink,marginTop:2},
 treatIcon:{width:42,height:42,borderRadius:21,backgroundColor:'#FFE6A0',alignItems:'center',justifyContent:'center'},
 safeAmount:{fontFamily:fontBold,fontSize:42,color:colors.ink,marginTop:4},
 treatCaption:{fontSize:10,color:'#705A30'},
 treatButton:{marginTop:13,backgroundColor:'#FFE49A',borderRadius:15,paddingVertical:11,paddingHorizontal:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
 treatButtonText:{fontFamily:fontBold,fontSize:17,color:colors.ink},
 moreTools:{marginTop:13,backgroundColor:colors.surface,borderRadius:19,paddingHorizontal:13,borderWidth:1,borderColor:'#EAE2D2'},
 tool:{flexDirection:'row',alignItems:'center',gap:10,minHeight:43,borderBottomWidth:1,borderBottomColor:'#EEE7D9'},
 toolText:{flex:1,fontFamily:fontBold,fontSize:16,color:colors.ink},
 quickRow:{flexDirection:'row',justifyContent:'space-between',marginTop:19},
 quick:{width:'23%',alignItems:'center'},
 quickIcon:{width:48,height:48,borderRadius:18,backgroundColor:'#EEE7D8',alignItems:'center',justifyContent:'center'},
 quickLabel:{fontFamily:fontBold,fontSize:15,color:colors.muted,marginTop:5},
 empty:{backgroundColor:colors.surface,borderRadius:21,padding:17},
 emptyTitle:{fontFamily:fontBold,fontSize:21,color:colors.ink},
 emptySub:{fontSize:11,color:colors.muted,lineHeight:16,marginTop:4},
 recent:{flexDirection:'row',alignItems:'center',gap:11,paddingVertical:10,borderBottomWidth:1,borderBottomColor:'#E8E0D2'},
 recentIcon:{width:39,height:39,borderRadius:15,backgroundColor:'#EAE2F2',alignItems:'center',justifyContent:'center'},
 recentTitle:{fontFamily:fontBold,fontSize:17,color:colors.ink},
 recentMeta:{fontSize:10,color:colors.muted,marginTop:1},
 recentAmount:{fontFamily:fontBold,fontSize:16,color:colors.ink},
 category:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:8},
 catDotWrap:{width:34,height:34,borderRadius:13,backgroundColor:colors.surface,alignItems:'center',justifyContent:'center'},
 catDot:{width:12,height:12,borderRadius:6},
 catName:{fontFamily:fontBold,fontSize:16,color:colors.ink},
 catTrack:{height:6,backgroundColor:'#E5DECF',borderRadius:5,marginTop:5,overflow:'hidden'},
 catFill:{height:'100%',borderRadius:5},
 catAmount:{fontFamily:fontBold,fontSize:15,color:colors.ink},
 balance:{marginTop:19,backgroundColor:'#E7DDF1',borderRadius:23,padding:17},
 balanceLabel:{fontSize:9,fontWeight:'900',letterSpacing:1,color:'#735C85'},
 balanceAmount:{fontFamily:fontBold,fontSize:31,color:'#51386B',marginTop:3},
 balanceSub:{fontSize:10,color:'#7D6A8C',marginTop:2},
});