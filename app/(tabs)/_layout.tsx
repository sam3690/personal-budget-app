import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontBold } from '@/theme';

const icons = { index:'home', calendar:'calendar-outline', transactions:'wallet-outline' } as const;
function TabIcon({name,color,focused}:{name:keyof typeof icons;color:string;focused:boolean}){
 const scale=useRef(new Animated.Value(focused?1:0.82)).current;
 const lift=useRef(new Animated.Value(focused?0:-2)).current;
 useEffect(()=>{Animated.parallel([Animated.spring(scale,{toValue:focused?1:0.82,damping:12,stiffness:190,useNativeDriver:true}),Animated.spring(lift,{toValue:focused?-3:0,damping:13,stiffness:170,useNativeDriver:true})]).start()},[focused,scale,lift]);
 return <Animated.View style={[styles.iconWrap,{transform:[{scale},{translateY:lift}],backgroundColor:focused?'#F6D879':'transparent'}]}><Ionicons name={icons[name]} color={focused?colors.ink:color} size={focused?21:22}/></Animated.View>;
}
export default function TabLayout(){
 const insets=useSafeAreaInsets();
 return <Tabs screenOptions={({route})=>({
  headerShown:false,
  tabBarActiveTintColor:colors.yellow,
  tabBarInactiveTintColor:'#D7C9DF',
  tabBarLabelStyle:{fontFamily:fontBold,fontSize:12,marginTop:0,marginBottom:2},
  tabBarItemStyle:{paddingTop:3},
  tabBarStyle:{position:'absolute',left:18,right:18,bottom:Math.max(insets.bottom,10),height:72,paddingTop:7,paddingBottom:5,paddingHorizontal:8,borderRadius:27,backgroundColor:colors.ink,borderTopWidth:0,elevation:16,shadowColor:'#35292F',shadowOpacity:.24,shadowRadius:18,shadowOffset:{width:0,height:8},borderWidth:1,borderColor:'#51444A'},
  tabBarIcon:({color,focused})=><TabIcon name={route.name as keyof typeof icons} color={String(color)} focused={focused}/>,
  tabBarButton:(props)=><Pressable {...props} android_ripple={{color:'#FFFFFF18',borderless:false}}/>
 })}>
  <Tabs.Screen name="index" options={{title:'Home'}}/>
  <Tabs.Screen name="transactions" options={{title:'Wallet'}}/>
  <Tabs.Screen name="calendar" options={{title:'Plans'}}/>
  <Tabs.Screen name="budget" options={{href:null}}/>
  <Tabs.Screen name="savings" options={{href:null}}/>
  <Tabs.Screen name="reports" options={{href:null}}/>
  <Tabs.Screen name="settings" options={{href:null}}/>
 </Tabs>;
}
const styles=StyleSheet.create({iconWrap:{width:37,height:34,borderRadius:13,alignItems:'center',justifyContent:'center'}});
