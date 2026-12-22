import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { BarlowCondensed_300Light, BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed';
import { BudgetProvider } from '@/store/budget-context';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout(){
 const [fontsLoaded,fontError]=useFonts({BarlowCondensed_300Light,BarlowCondensed_700Bold});
 useEffect(()=>{if(fontsLoaded||fontError)void SplashScreen.hideAsync().catch(()=>{})},[fontsLoaded,fontError]);
 if(!fontsLoaded&&!fontError)return null;
 return <BudgetProvider><StatusBar style="dark"/><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.background}}}/></BudgetProvider>
}
