import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { colors, fontBold } from '@/theme';

const icons = { index:'home', calendar:'calendar-outline', transactions:'wallet-outline', budget:'pie-chart-outline', savings:'sparkles-outline', settings:'options-outline' } as const;
export default function TabLayout() {
 return <Tabs screenOptions={({route})=>({
  headerShown:false,
  tabBarActiveTintColor:colors.yellow,
  tabBarInactiveTintColor:'#D7C9DF',
  tabBarLabelStyle:{fontFamily:fontBold,fontSize:12,marginTop:1},
  tabBarStyle:{position:'absolute',left:12,right:12,bottom:9,height:66,paddingTop:7,paddingBottom:7,borderRadius:23,backgroundColor:colors.ink,borderTopWidth:0,elevation:12,shadowColor:'#35292F',shadowOpacity:.2,shadowRadius:16,shadowOffset:{width:0,height:7}},
  tabBarIcon:({color,size,focused})=><Ionicons name={icons[route.name as keyof typeof icons] as any??'ellipse-outline'} color={String(color)} size={focused?size+2:size}/>,
 })}>
  <Tabs.Screen name="index" options={{title:'Home'}}/>
  <Tabs.Screen name="calendar" options={{title:'Plans'}}/>
  <Tabs.Screen name="transactions" options={{title:'Wallet'}}/>
  <Tabs.Screen name="budget" options={{title:'Budget'}}/>
  <Tabs.Screen name="savings" options={{title:'Goals'}}/>
  <Tabs.Screen name="settings" options={{title:'More'}}/>
 </Tabs>;
}