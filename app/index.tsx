import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import OnboardingScreen from '@/components/onboarding-screen';
import { useBudget } from '@/store/budget-context';
import { colors } from '@/theme';

export default function Index(){
 const {loaded,mascot}=useBudget();
 if(!loaded)return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:colors.background}}><ActivityIndicator color={colors.accent}/></View>;
 if(mascot===null)return <OnboardingScreen/>;
 return <Redirect href="/(tabs)"/>;
}
