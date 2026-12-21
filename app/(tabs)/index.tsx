import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { Link } from 'expo-router';
import { Card, Screen, Progress, money } from '@/components/ui';
import { colors } from '@/theme';
import { useBudget } from '@/store/budget-context';

const palette = [colors.accent, colors.blue, colors.purple, colors.pink, colors.orange, colors.teal, colors.warning];
function Donut({ values, total }: { values: { value: number; color: string }[]; total: number }) {
  const radius = 48, circumference = 2 * Math.PI * radius;
  let offset = 0;
  return <View style={{ width: 124, height: 124, alignItems: 'center', justifyContent: 'center' }}>
    <Svg width="124" height="124" viewBox="0 0 124 124" style={{ position: 'absolute' }}>
      <Circle cx="62" cy="62" r={radius} stroke={colors.surfaceRaised} strokeWidth="13" fill="none" />
      {values.map((v, i) => { const length = total > 0 ? (v.value / total) * circumference : 0; const node = <Circle key={i} cx="62" cy="62" r={radius} stroke={v.color} strokeWidth="13" fill="none" strokeDasharray={`${length} ${circumference-length}`} strokeDashoffset={-offset} strokeLinecap="round" rotation="-90" origin="62, 62" />; offset += length; return node; })}
    </Svg>
    <Text style={{ color: colors.text, fontSize: 19, fontWeight: '800' }}>{total ? '100%' : '—'}</Text>
    <Text style={{ color: colors.muted, fontSize: 9, marginTop: 2 }}>SPENT</Text>
  </View>;
}
export default function Home() {
  const { monthlyIncome, salaryOverrides, transactions, categories, savingsEntries } = useBudget();
  const now = new Date(), monthKey = now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
  const salary = salaryOverrides[monthKey] ?? monthlyIncome;
  const start = new Date(now.getFullYear(),now.getMonth(),1), end = new Date(now.getFullYear(),now.getMonth()+1,1);
  const monthTx = transactions.filter(t => new Date(t.date)>=start && new Date(t.date)<end);
  const expenses = monthTx.filter(t=>t.kind==='expense'), incomes = monthTx.filter(t=>t.kind==='income');
  const spent = expenses.reduce((a,t)=>a+t.amount,0), extraIncome = incomes.reduce((a,t)=>a+t.amount,0);
  const monthSavings = savingsEntries.filter(e=>new Date(e.date)>=start&&new Date(e.date)<end);
  const contributions = monthSavings.filter(e=>e.kind==='contribution').reduce((a,e)=>a+e.amount,0);
  const withdrawals = monthSavings.filter(e=>e.kind==='withdrawal').reduce((a,e)=>a+e.amount,0);
  const planned = categories.filter(c=>c.kind==='expense').reduce((a,c)=>a+c.monthlyBudget,0);
  const available = salary+extraIncome-spent-contributions+withdrawals;
  const breakdown = categories.filter(c=>c.kind==='expense').map((c,i)=>({...c,color:c.color||palette[i%palette.length],spent:expenses.filter(t=>t.categoryId===c.id).reduce((a,t)=>a+t.amount,0)})).filter(c=>c.spent>0).sort((a,b)=>b.spent-a.spent);
  const maxDaily = Math.max(1,...Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return expenses.filter(t=>{const td=new Date(t.date);return td.toDateString()===d.toDateString()}).reduce((a,t)=>a+t.amount,0)}));
  const week = Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const value=expenses.filter(t=>new Date(t.date).toDateString()===d.toDateString()).reduce((a,t)=>a+t.amount,0);return {label:d.toLocaleDateString('en',{weekday:'short'}).slice(0,1),value,today:d.toDateString()===now.toDateString()};});
  const monthName = now.toLocaleDateString('en-PK',{month:'long',year:'numeric'});
  return <Screen><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
    <View style={s.header}><View><Text style={s.greeting}>GOOD {now.getHours()<12?'MORNING':now.getHours()<17?'AFTERNOON':'EVENING'}</Text><Text style={s.title}>Your money, clearly.</Text><Text style={s.month}>{monthName}</Text></View><View style={s.avatar}><Ionicons name="wallet" size={21} color={colors.accent}/></View></View>
    <View style={s.balanceCard}>
      <View style={s.balanceTop}><Text style={s.balanceLabel}>AVAILABLE TO SPEND</Text><View style={s.live}><View style={s.liveDot}/><Text style={s.liveText}>THIS MONTH</Text></View></View>
      <Text style={s.balance}>{money(available)}</Text>
      <Text style={s.balanceHint}>After expenses and savings movements</Text>
      <View style={s.balanceRule}/>
      <View style={s.balanceStats}><View><Text style={s.miniLabel}>INCOME</Text><Text style={s.miniValue}>{money(salary+extraIncome)}</Text></View><View style={s.statDivider}/><View><Text style={s.miniLabel}>SPENT</Text><Text style={s.miniValue}>{money(spent)}</Text></View><View style={s.statDivider}/><View><Text style={s.miniLabel}>SAVED</Text><Text style={s.miniValue}>{money(contributions-withdrawals)}</Text></View></View>
      <View style={s.glow}/>
    </View>
    <View style={s.quickRow}>
      <Link href="/(tabs)/transactions" asChild><Pressable style={s.quick}><View style={[s.quickIcon,{backgroundColor:'#E6F0E4'}]}><Ionicons name="add" size={20} color={colors.accent}/></View><Text style={s.quickText}>Add entry</Text></Pressable></Link>
      <Link href="/(tabs)/budget" asChild><Pressable style={s.quick}><View style={[s.quickIcon,{backgroundColor:'#E2EFF4'}]}><Ionicons name="pie-chart" size={18} color={colors.blue}/></View><Text style={s.quickText}>My budget</Text></Pressable></Link>
      <Link href="/(tabs)/savings" asChild><Pressable style={s.quick}><View style={[s.quickIcon,{backgroundColor:'#EEE4F5'}]}><Ionicons name="leaf" size={18} color={colors.purple}/></View><Text style={s.quickText}>Savings</Text></Pressable></Link>
      <Link href="/(tabs)/transactions" asChild><Pressable style={s.quick}><View style={[s.quickIcon,{backgroundColor:'#F8E9C8'}]}><Ionicons name="list" size={18} color={colors.orange}/></View><Text style={s.quickText}>History</Text></Pressable></Link>
    </View>
    <Link href="/(tabs)/transactions" asChild><Pressable style={s.joyCard}><View style={s.joyTop}><View><Text style={s.joyEyebrow}>A LITTLE ROOM FOR JOY</Text><Text style={s.joyTitle}>Make a little moment.</Text></View><View style={s.joyArrow}><Ionicons name="arrow-up" size={20} color={colors.text}/></View></View><Text style={s.joySub}>Log a coffee, a date, or something that made your day.</Text><View style={s.joyAction}><Text style={s.joyActionText}>Add an expense</Text><Ionicons name="sparkles" size={14} color={colors.text}/></View><View style={s.joyOrb}/></Pressable></Link>
    <View style={s.sectionHeader}><Text style={s.sectionTitle}>Spending overview</Text><Text style={s.sectionMeta}>LAST 7 DAYS</Text></View>
    <Card style={s.chartCard}>
      <View style={s.chartHeader}><View><Text style={s.chartCaption}>DAILY EXPENSES</Text><Text style={s.chartTotal}>{money(week.reduce((a,d)=>a+d.value,0))}</Text></View><View style={s.chartBadge}><Ionicons name="trending-down" size={14} color={colors.accent}/><Text style={s.chartBadgeText}>7 days</Text></View></View>
      <View style={s.bars}>{week.map((d,i)=><View key={i} style={s.barColumn}><View style={s.barTrack}><View style={[s.bar,{height:`${Math.max(d.value>0?7:3,d.value/maxDaily*100)}%`,backgroundColor:d.today?colors.accent:'#426D55'}]}/></View><Text style={[s.barLabel,d.today&&{color:colors.accent}]}>{d.label}</Text></View>)}</View>
    </Card>
    <View style={s.sectionHeader}><Text style={s.sectionTitle}>Where it goes</Text><Link href="/(tabs)/budget" style={s.seeAll}>See budget <Ionicons name="chevron-forward" size={12}/></Link></View>
    <Card style={s.breakdownCard}>
      {breakdown.length===0?<View style={s.empty}><View style={s.emptyIcon}><Ionicons name="pie-chart-outline" size={22} color={colors.accent}/></View><Text style={s.emptyTitle}>Your spending story starts here</Text><Text style={s.emptyText}>Add a few expenses and your category breakdown will appear.</Text></View>:<>
        <View style={s.donutRow}><Donut values={breakdown.map((c,i)=>({value:c.spent,color:palette[i%palette.length]}))} total={spent}/><View style={s.donutLegend}><Text style={s.legendTop}>TOTAL SPENT</Text><Text style={s.legendTotal}>{money(spent)}</Text><Text style={s.legendHint}>Across {breakdown.length} categories</Text></View></View>
        <View style={s.segmentTrack}>{breakdown.map((c,i)=><View key={c.id} style={{flex:c.spent,backgroundColor:palette[i%palette.length]}}/>)}</View>
        {breakdown.slice(0,4).map((c,i)=><View key={c.id} style={s.categoryLine}><View style={[s.categoryDot,{backgroundColor:palette[i%palette.length]}]}/><Text style={s.categoryName} numberOfLines={1}>{c.name}</Text><Text style={s.categoryAmount}>{money(c.spent)}</Text><Text style={s.categoryPct}>{spent?Math.round(c.spent/spent*100):0}%</Text></View>)}
      </>}
    </Card>
    <View style={s.sectionHeader}><Text style={s.sectionTitle}>Budget pulse</Text><Link href="/(tabs)/budget" style={s.seeAll}>Details <Ionicons name="chevron-forward" size={12}/></Link></View>
    <Card style={s.pulseCard}><View style={s.pulseTop}><View><Text style={s.chartCaption}>MONTHLY LIMIT</Text><Text style={s.pulseSpent}>{money(spent)}</Text></View><Text style={s.pulsePercent}>{planned?Math.round(spent/planned*100):0}%</Text></View><Progress value={planned?spent/planned*100:0}/><View style={s.pulseBottom}><Text style={s.legendHint}>Budget {money(planned)}</Text><Text style={s.pulseRemaining}>{money(planned-spent)} left</Text></View></Card>
    <View style={s.sectionHeader}><Text style={s.sectionTitle}>Recent activity</Text><Link href="/(tabs)/transactions" style={s.seeAll}>View all <Ionicons name="chevron-forward" size={12}/></Link></View>
    <Card style={s.activityCard}>{monthTx.length===0?<Text style={s.emptyText}>No activity this month yet. Add your first entry above.</Text>:monthTx.slice(0,4).map((t,i)=><View key={t.id} style={[s.activityRow,i>0&&s.activityBorder]}><View style={s.activityIcon}><Ionicons name={t.kind==='income'?'arrow-down':'arrow-up'} size={15} color={t.kind==='income'?colors.accent:colors.pink}/></View><View style={{flex:1}}><Text style={s.activityTitle}>{t.title}</Text><Text style={s.activityMeta}>{categories.find(c=>c.id===t.categoryId)?.name??'Uncategorized'} · {new Date(t.date).toLocaleDateString('en-PK',{day:'numeric',month:'short'})}</Text></View><Text style={[s.activityAmount,t.kind==='income'&&{color:colors.accent}]}>{t.kind==='income'?'+':'−'}{money(t.amount)}</Text></View>)}</Card>
    <Text style={s.footer}>Savings are separate from expenses. Grocery payroll deductions, rent, electricity and fuel are excluded.</Text>
  </ScrollView></Screen>;
}
const s=StyleSheet.create({
 content:{paddingTop:9,paddingBottom:34},
 header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:19},
 greeting:{color:colors.accent,fontSize:9,fontWeight:'900',letterSpacing:2},
 title:{color:colors.text,fontSize:24,fontWeight:'800',letterSpacing:-0.7,marginTop:5},
 month:{color:colors.muted,fontSize:12,marginTop:4},
 avatar:{width:44,height:44,borderRadius:16,backgroundColor:'#1A3025',borderWidth:1,borderColor:'#31533D',alignItems:'center',justifyContent:'center'},
 balanceCard:{backgroundColor:colors.accent,borderColor:'#A77BCF',borderWidth:1,borderRadius:26,padding:20,overflow:'hidden'},
 balanceTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 balanceLabel:{color:'#F0E5FA',fontSize:9,fontWeight:'900',letterSpacing:1.5},
 live:{flexDirection:'row',alignItems:'center',gap:6,backgroundColor:'#A77BCF',paddingHorizontal:9,paddingVertical:6,borderRadius:20},
 liveDot:{width:6,height:6,borderRadius:4,backgroundColor:colors.accent},
 liveText:{color:'#FFFFFF',fontSize:8,fontWeight:'800',letterSpacing:0.7},
 balance:{color:'#FFFFFF',fontSize:31,fontWeight:'900',letterSpacing:-1,marginTop:13},
 balanceHint:{color:'#E9DDF4',fontSize:11,marginTop:5},
 balanceRule:{height:1,backgroundColor:'#B58AD8',marginVertical:17},
 balanceStats:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 miniLabel:{color:'#9FC1A9',fontSize:8,fontWeight:'800',letterSpacing:1},
 miniValue:{color:'#F0FAF2',fontSize:12,fontWeight:'800',marginTop:5},
 statDivider:{height:29,width:1,backgroundColor:'#42664D'},
 glow:{position:'absolute',width:180,height:180,borderRadius:100,backgroundColor:'#C9A9E3',opacity:0.22,right:-90,bottom:-115},
 quickRow:{flexDirection:'row',justifyContent:'space-between',marginTop:16,marginBottom:6},
 quick:{alignItems:'center',width:'24%'},
 quickIcon:{width:49,height:49,borderRadius:17,alignItems:'center',justifyContent:'center'},
 quickText:{color:colors.muted,fontSize:10,fontWeight:'700',marginTop:7},
 joyCard:{backgroundColor:colors.yellow,borderRadius:25,padding:18,marginTop:14,overflow:'hidden',minHeight:156,shadowColor:'#B98518',shadowOffset:{width:0,height:7},shadowOpacity:0.16,shadowRadius:14,elevation:3},
 joyTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 joyEyebrow:{color:'#6B4A13',fontSize:8,fontWeight:'900',letterSpacing:1.3},
 joyTitle:{color:'#332719',fontSize:20,fontWeight:'900',letterSpacing:-0.6,marginTop:7},
 joyArrow:{width:39,height:39,borderRadius:20,backgroundColor:'#FFF6DA',alignItems:'center',justifyContent:'center'},
 joySub:{color:'#705426',fontSize:10,lineHeight:15,marginTop:8,maxWidth:'78%'},
 joyAction:{flexDirection:'row',alignItems:'center',gap:8,alignSelf:'flex-start',backgroundColor:'#FFF0C5',paddingHorizontal:13,paddingVertical:9,borderRadius:14,marginTop:12},
 joyActionText:{color:'#4B3518',fontSize:10,fontWeight:'900'},
 joyOrb:{position:'absolute',width:95,height:95,borderRadius:50,borderWidth:14,borderColor:'rgba(255,255,255,0.16)',right:-32,bottom:-50},
 sectionHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:22,marginBottom:11},
 sectionTitle:{color:colors.text,fontSize:16,fontWeight:'800',letterSpacing:-0.3},
 sectionMeta:{color:colors.muted,fontSize:8,fontWeight:'800',letterSpacing:1},
 seeAll:{color:colors.accent,fontSize:10,fontWeight:'700'},
 chartCard:{padding:17},
 chartHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 chartCaption:{color:colors.muted,fontSize:8,fontWeight:'900',letterSpacing:1.3},
 chartTotal:{color:colors.text,fontSize:19,fontWeight:'800',marginTop:5},
 chartBadge:{flexDirection:'row',alignItems:'center',gap:5,backgroundColor:'#F0E5FA',paddingHorizontal:9,paddingVertical:6,borderRadius:20},
 chartBadgeText:{color:colors.accent,fontSize:9,fontWeight:'700'},
 bars:{height:105,flexDirection:'row',justifyContent:'space-between',alignItems:'flex-end',marginTop:15},
 barColumn:{flex:1,alignItems:'center',height:'100%',justifyContent:'flex-end'},
 barTrack:{height:78,width:17,justifyContent:'flex-end',backgroundColor:'#EEE8DC',borderRadius:9,overflow:'hidden'},
 bar:{width:'100%',borderRadius:9,minHeight:3},
 barLabel:{color:colors.muted,fontSize:9,marginTop:7,fontWeight:'700'},
 breakdownCard:{padding:17},
 donutRow:{flexDirection:'row',alignItems:'center',gap:15},
 donutLegend:{flex:1},
 legendTop:{color:colors.muted,fontSize:8,fontWeight:'900',letterSpacing:1.2},
 legendTotal:{color:colors.text,fontSize:18,fontWeight:'800',marginTop:5},
 legendHint:{color:colors.muted,fontSize:9,marginTop:4},
 segmentTrack:{height:8,flexDirection:'row',borderRadius:10,overflow:'hidden',marginTop:17,marginBottom:12,backgroundColor:colors.surfaceRaised},
 categoryLine:{flexDirection:'row',alignItems:'center',paddingVertical:7,gap:8},
 categoryDot:{width:8,height:8,borderRadius:4},
 categoryName:{flex:1,color:'#C5D0C9',fontSize:10},
 categoryAmount:{color:colors.text,fontSize:10,fontWeight:'700'},
 categoryPct:{color:colors.muted,fontSize:9,width:29,textAlign:'right'},
 empty:{alignItems:'center',paddingVertical:13},
 emptyIcon:{width:48,height:48,borderRadius:16,backgroundColor:'#1B3327',alignItems:'center',justifyContent:'center',marginBottom:10},
 emptyTitle:{color:colors.text,fontSize:13,fontWeight:'800'},
 emptyText:{color:colors.muted,fontSize:10,lineHeight:16,textAlign:'center',marginTop:6},
 pulseCard:{padding:17},
 pulseTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 pulseSpent:{color:colors.text,fontSize:20,fontWeight:'800',marginTop:5},
 pulsePercent:{color:colors.accent,fontSize:24,fontWeight:'900'},
 pulseBottom:{flexDirection:'row',justifyContent:'space-between',marginTop:9},
 pulseRemaining:{color:colors.accent,fontSize:10,fontWeight:'800'},
 activityCard:{paddingHorizontal:14,paddingVertical:3},
 activityRow:{flexDirection:'row',alignItems:'center',paddingVertical:12,gap:10},
 activityBorder:{borderTopWidth:1,borderTopColor:colors.border},
 activityIcon:{width:34,height:34,borderRadius:12,backgroundColor:colors.surfaceRaised,alignItems:'center',justifyContent:'center'},
 activityTitle:{color:colors.text,fontSize:11,fontWeight:'700'},
 activityMeta:{color:colors.muted,fontSize:9,marginTop:4},
 activityAmount:{color:colors.text,fontSize:10,fontWeight:'800'},
 footer:{color:'#71847A',fontSize:9,lineHeight:15,textAlign:'center',marginTop:20,paddingHorizontal:8},
});