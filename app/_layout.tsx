import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BudgetProvider } from '@/store/budget-context';
import { colors } from '@/theme';
export default function RootLayout(){return <BudgetProvider><StatusBar style="light"/><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.background}}}/></BudgetProvider>}
