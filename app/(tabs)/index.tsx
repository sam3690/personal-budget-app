import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Screen, money } from '@/components/ui';
import { colors, mascots } from '@/theme';
import { useBudget } from '@/store/budget-context';

function RoundAction({ icon, label, href }: { icon: keyof typeof Ionicons.glyphMap; label: string; href: '/(tabs)/index' | '/(tabs)/transactions' | '/(tabs)/budget' | '/(tabs)/savings' }) {
  return <Link href={href} asChild><Pressable style={({pressed})=>[s.roundAction,pressed&&{transform:[{scale:.96}]}]}><View style={s.roundIcon}><Ionicons name={icon} size={18} color={colors.ink}/></View><Text style={s.roundLabel}>{label}</Text></Pressable></Link>;
}
export default function Home() {
  const { monthlyIncome, salaryOverrides, transactions, categories, savingsEntries, mascot, setMascot } = useBudget();
  const now=new Date(), monthKey=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
  const salary=salaryOverrides[monthKey]??monthlyIncome;
  const start=new Date(now.getFullYear(),now.getMonth(),1),end=new Date(now.getFullYear(),now.getMonth()+1,1);
  const monthTx=transactions.filter(t=>new Date(t.date)>=start&&new Date(t.date)<end);
  const expenses=monthTx.filter(t=>t.kind==='expense'),incomes=monthTx.filter(t=>t.kind==='income');
  const spent=expenses.reduce((a,t)=>a+t.amount,0),extraIncome=incomes.reduce((a,t)=>a+t.amount,0);
  const monthSavings=savingsEntries.filter(e=>new Date(e.date)>=start&&new Date(e.date)<end);
  const saved=monthSavings.filter(e=>e.kind==='contribution').reduce((a,e)=>a+e.amount,0)-monthSavings.filter(e=>e.kind==='withdrawal').reduce((a,e)=>a+e.amount,0);
  const planned=categories.filter(c=>c.kind==='expense').reduce((a,c)=>a+c.monthlyBudget,0);
  const available=salary+extraIncome-spent-saved;
  const top=categories.filter(c=>c.kind==='expense').map(c=>({...c,actual:expenses.filter(t=>t.categoryId===c.id).reduce((a,t)=>a+t.amount,0)})).sort((a,b)=>b.actual-a.actual).slice(0,3);
  const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return {day:d.toLocaleDateString('en',{weekday:'short'}).slice(0,1),amount:expenses.filter(t=>new Date(t.date).toDateString()===d.toDateString()).reduce((a,t)=>a+t.amount,0),today:d.toDateString()===now.toDateString()};});
  const maxDay=Math.max(1,...days.map(d=>d.amount));
  return <Screen><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
    <View style={s.topline}><View><Text style={s.hello}>HELLO THERE,</Text><Text style={s.name}>Usama<Text style={s.period}>.</Text></Text></View><Pressable accessibilityRole="button" accessibilityLabel="Change money buddy" onPress={()=>setMascot(((mascot??0)+1)%mascots.length)} style={s.avatar}><Text style={s.avatarFace}>{mascots[mascot??0].face}</Text><View style={s.online}/></Pressable></View>
    <Text style={s.headline}>Make today <Text style={s.headlineBold}>yours.</Text></Text>
    <View style={s.ruleCard}><View style={s.ruleBadge}><Text style={s.ruleNumber}>01</Text></View><View style={s.ruleCopy}><Text style={s.ruleTitle}>SET YOUR RULES</Text><Text style={s.ruleSub}>A little plan makes room for the good stuff.</Text></View><Link href="/(tabs)/budget" asChild><Pressable style={s.ruleButton}><Ionicons name="arrow-forward" size={17} color={colors.ink}/></Pressable></Link></View>
    <View style={s.joyCard}>
      <View style={s.joyHead}><View><Text style={s.kickerLight}>YOUR MONTHLY PLAN</Text><Text style={s.joyTitle}>Joy budget</Text></View><View style={s.joyMark}><Ionicons name="sparkles" size={19} color={colors.ink}/></View></View>
      <View style={s.joyNumbers}><View><Text style={s.joyCaption}>PLANNED</Text><Text style={s.joyAmount}>{money(planned)}</Text></View><View style={s.joyRight}><Text style={s.joyCaption}>SPENT SO FAR</Text><Text style={s.joyAmount}>{money(spent)}</Text></View></View>
      <View style={s.joyTrack}><View style={[s.joyFill,{width:(planned?Math.min(100,spent/planned*100):0)+'%'}]}/></View>
      <View style={s.joyFoot}><Text style={s.joyFootText}>{money(Math.max(0,planned-spent))} left to enjoy</Text><Link href="/(tabs)/budget" asChild><Pressable style={s.joyArrow}><Ionicons name="arrow-up" size={17} color={colors.ink}/></Pressable></Link></View>
      <View style={s.joyBlob}/><View style={s.joyBlobSmall}/>
    </View>
    <View style={s.treatCard}>
      <View style={s.treatTop}><View><Text style={s.treatKicker}>A LITTLE TREAT?</Text><Text style={s.treatTitle}>Treat check</Text></View><View style={s.treatActions}><Link href="/(tabs)/transactions" asChild><Pressable style={s.treatCircle}><Ionicons name="add" size={20} color={colors.ink}/></Pressable></Link><Link href="/(tabs)/transactions" asChild><Pressable style={s.treatCircle}><Ionicons name="arrow-up" size={17} color={colors.ink}/></Pressable></Link></View></View>
      <Link href="/(tabs)/transactions" asChild><Pressable style={({pressed})=>[s.treatButton,pressed&&{opacity:.8}]}><Text style={s.treatButtonText}>Add a little moment</Text><Ionicons name="sparkles-outline" size={15} color={colors.ink}/></Pressable></Link>
      <View style={s.sunburst}><Ionicons name="sunny" size={60} color="#F8D66C"/></View>
    </View>
    <View style={s.actionsRow}><RoundAction icon="wallet-outline" label="Balance" href="/(tabs)/index"/><RoundAction icon="pie-chart-outline" label="Budget" href="/(tabs)/budget"/><RoundAction icon="leaf-outline" label="Savings" href="/(tabs)/savings"/><RoundAction icon="receipt-outline" label="Activity" href="/(tabs)/transactions"/></View>
    <View style={s.sectionTop}><Text style={s.sectionTitle}>Your week, in a glance</Text><Text style={s.sectionTag}>7 DAYS</Text></View>
    <View style={s.weekCard}><View style={s.weekHead}><View><Text style={s.weekLabel}>SPENDING RHYTHM</Text><Text style={s.weekTotal}>{money(days.reduce((a,d)=>a+d.amount,0))}</Text></View><View style={s.weekIcon}><Ionicons name="stats-chart" size={17} color={colors.accent}/></View></View><View style={s.bars}>{days.map((d,i)=><View key={i} style={s.barColumn}><View style={s.barRail}><View style={[s.bar,{height:Math.max(d.amount?8:3,d.amount/maxDay*100)+'%',backgroundColor:d.today?colors.accent:'#D9C9E9'}]}/></View><Text style={[s.barDay,d.today&&{color:colors.accent}]}>{d.day}</Text></View>)}</View></View>
    <View style={s.sectionTop}><Text style={s.sectionTitle}>Little things add up</Text><Link href="/(tabs)/budget" style={s.more}>VIEW PLAN <Ionicons name="arrow-forward" size={11}/></Link></View>
    {top.length===0?<View style={s.emptyCard}><Text style={s.emptyTitle}>Your story starts here.</Text><Text style={s.emptySub}>Add an expense and your spending will find its place.</Text></View>:top.map((c,i)=><View key={c.id} style={s.categoryRow}><View style={[s.categoryIcon,{backgroundColor:['#E9DDF4','#F8E8B9','#DCECE2'][i]}]}><Ionicons name={['heart-outline','sunny-outline','leaf-outline'][i] as any} size={17} color={colors.accentDeep}/></View><View style={s.categoryCopy}><Text style={s.categoryName}>{c.name}</Text><View style={s.categoryTrack}><View style={[s.categoryFill,{width:(c.monthlyBudget?Math.min(100,c.actual/c.monthlyBudget*100):0)+'%',backgroundColor:[colors.accent,colors.orange,colors.olive][i]}]}/></View></View><Text style={s.categoryAmount}>{money(c.actual)}</Text></View>)}
    <View style={s.bottomNote}><Text style={s.noteBalance}>AVAILABLE THIS MONTH</Text><Text style={s.noteAmount}>{money(available)}</Text><Text style={s.noteCaption}>Includes income, expenses and savings movements.</Text></View>
  </ScrollView></Screen>;
}
const s=StyleSheet.create({
 content:{paddingTop:13,paddingBottom:112},
 topline:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 hello:{fontSize:9,fontWeight:'900',letterSpacing:1.7,color:'#82798B'},
 name:{fontSize:23,fontWeight:'800',letterSpacing:-.6,color:colors.ink,marginTop:3},
 period:{color:colors.accent},
avatar:{width:43,height:43,borderRadius:22,backgroundColor:'#E9DDF4',alignItems:'center',justifyContent:'center',borderWidth:3,borderColor:'#FFFCF4'},
avatarFace:{fontSize:24},
 online:{position:'absolute',width:9,height:9,borderRadius:5,backgroundColor:'#7DA477',right:0,bottom:0,borderWidth:1.5,borderColor:colors.background},
 headline:{fontSize:25,color:'#716978',fontWeight:'400',letterSpacing:-.8,marginTop:21,marginBottom:17},
 headlineBold:{fontWeight:'900',color:colors.ink},
 ruleCard:{minHeight:77,backgroundColor:'#F0EBDD',borderRadius:20,padding:13,flexDirection:'row',alignItems:'center',gap:12,marginBottom:15},
 ruleBadge:{width:40,height:40,borderRadius:13,borderWidth:1.5,borderColor:'#A5A58B',justifyContent:'center',alignItems:'center'},
 ruleNumber:{fontSize:16,color:'#81836D',fontWeight:'700'},
 ruleCopy:{flex:1},
 ruleTitle:{fontSize:10,fontWeight:'900',letterSpacing:.7,color:'#39343D'},
 ruleSub:{fontSize:9,color:'#8B8490',marginTop:5},
 ruleButton:{width:32,height:32,borderRadius:16,backgroundColor:'#FFFCF4',alignItems:'center',justifyContent:'center'},
 joyCard:{backgroundColor:'#9566C4',borderRadius:27,padding:19,overflow:'hidden',marginBottom:14,minHeight:194,shadowColor:'#69458B',shadowOffset:{width:0,height:8},shadowOpacity:.18,shadowRadius:15,elevation:4},
 joyHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'flex-start',zIndex:2},
 kickerLight:{fontSize:8,color:'#EADDF6',fontWeight:'900',letterSpacing:1.3},
 joyTitle:{fontSize:22,fontWeight:'900',color:'#FFFCF4',letterSpacing:-.4,marginTop:4},
 joyMark:{width:37,height:37,borderRadius:19,backgroundColor:'#E6D6F3',alignItems:'center',justifyContent:'center'},
 joyNumbers:{flexDirection:'row',justifyContent:'space-between',marginTop:20,zIndex:2},
 joyCaption:{fontSize:8,fontWeight:'900',letterSpacing:1,color:'#E9DDF4'},
 joyAmount:{fontSize:15,fontWeight:'900',color:'#FFFCF4',marginTop:5},
 joyRight:{alignItems:'flex-end'},
 joyTrack:{height:9,backgroundColor:'#B28CD4',borderRadius:8,marginTop:13,overflow:'hidden',zIndex:2},
 joyFill:{height:'100%',backgroundColor:'#F4C1A1',borderRadius:8},
 joyFoot:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:12,zIndex:2},
 joyFootText:{fontSize:10,color:'#F4EAFB',fontWeight:'700'},
 joyArrow:{width:29,height:29,borderRadius:15,backgroundColor:'#EADDF6',alignItems:'center',justifyContent:'center'},
 joyBlob:{position:'absolute',width:150,height:150,borderRadius:80,borderWidth:19,borderColor:'rgba(255,255,255,.09)',right:-65,bottom:-90},
 joyBlobSmall:{position:'absolute',width:64,height:64,borderRadius:34,backgroundColor:'rgba(255,255,255,.07)',right:30,top:65},
 treatCard:{backgroundColor:'#F4B900',borderRadius:26,padding:18,minHeight:143,overflow:'hidden',shadowColor:'#C18D14',shadowOffset:{width:0,height:7},shadowOpacity:.17,shadowRadius:13,elevation:3},
 treatTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',zIndex:2},
 treatKicker:{fontSize:9,color:'#745117',fontWeight:'900',letterSpacing:1.2},
 treatTitle:{fontSize:21,color:'#30271D',fontWeight:'900',marginTop:3,letterSpacing:-.4},
 treatActions:{flexDirection:'row',gap:7},
 treatCircle:{width:34,height:34,borderRadius:18,backgroundColor:'#FFF0C7',alignItems:'center',justifyContent:'center'},
 treatButton:{height:39,backgroundColor:'#FFE49A',borderRadius:13,marginTop:15,paddingHorizontal:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between',width:'77%',zIndex:2},
 treatButtonText:{fontSize:10,color:'#59411A',fontWeight:'800'},
 sunburst:{position:'absolute',right:-4,bottom:-22,transform:[{rotate:'-12deg'}],opacity:.85},
 actionsRow:{flexDirection:'row',justifyContent:'space-between',marginTop:18,marginBottom:2},
 roundAction:{alignItems:'center',width:'23%'},
 roundIcon:{width:43,height:43,borderRadius:22,backgroundColor:'#EEE7D9',alignItems:'center',justifyContent:'center'},
 roundLabel:{fontSize:9,color:'#807887',fontWeight:'700',marginTop:6},
 sectionTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:23,marginBottom:11},
 sectionTitle:{fontSize:16,fontWeight:'900',color:colors.ink,letterSpacing:-.4},
 sectionTag:{fontSize:8,color:'#948A98',fontWeight:'900',letterSpacing:1},
 more:{fontSize:8,color:colors.accent,fontWeight:'900',letterSpacing:.7},
 weekCard:{backgroundColor:'#FFFCF4',borderRadius:23,padding:16,borderWidth:1,borderColor:'#EFE8DB'},
 weekHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 weekLabel:{fontSize:8,color:'#978E99',fontWeight:'900',letterSpacing:1},
 weekTotal:{fontSize:19,color:colors.ink,fontWeight:'900',marginTop:5},
 weekIcon:{width:34,height:34,borderRadius:12,backgroundColor:'#EEE5F5',alignItems:'center',justifyContent:'center'},
 bars:{height:91,flexDirection:'row',justifyContent:'space-around',alignItems:'flex-end',marginTop:12},
 barColumn:{height:'100%',alignItems:'center',justifyContent:'flex-end',flex:1},
 barRail:{height:66,width:16,backgroundColor:'#F1ECDF',borderRadius:9,justifyContent:'flex-end',overflow:'hidden'},
 bar:{width:'100%',borderRadius:9,minHeight:3},
 barDay:{fontSize:9,color:'#9A929D',marginTop:7,fontWeight:'700'},
 emptyCard:{backgroundColor:'#FFFCF4',borderRadius:22,padding:19},
 emptyTitle:{fontSize:14,fontWeight:'900',color:colors.ink},
 emptySub:{fontSize:10,color:'#928A94',marginTop:5,lineHeight:15},
 categoryRow:{flexDirection:'row',alignItems:'center',gap:11,paddingVertical:10,borderBottomWidth:1,borderBottomColor:'#ECE5D9'},
 categoryIcon:{width:39,height:39,borderRadius:15,alignItems:'center',justifyContent:'center'},
 categoryCopy:{flex:1},
 categoryName:{fontSize:11,fontWeight:'800',color:colors.ink},
 categoryTrack:{height:5,backgroundColor:'#EEE8DC',borderRadius:4,marginTop:7,overflow:'hidden'},
 categoryFill:{height:'100%',borderRadius:4},
 categoryAmount:{fontSize:10,fontWeight:'900',color:colors.ink},
 bottomNote:{backgroundColor:'#E9E0EF',borderRadius:22,padding:17,marginTop:22},
 noteBalance:{fontSize:8,fontWeight:'900',letterSpacing:1,color:'#76647E'},
 noteAmount:{fontSize:21,fontWeight:'900',color:'#4F3765',marginTop:5},
 noteCaption:{fontSize:9,color:'#84758D',marginTop:4},
});
