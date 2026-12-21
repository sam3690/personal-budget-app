import React from 'react';import {Pressable,StyleSheet,Text,TextInput,TextInputProps,View} from 'react-native';import {colors} from '@/theme';
<<<<<<< Updated upstream
export function Screen({children}:React.PropsWithChildren){return <View style={s.screen}>{children}</View>}export function PageTitle({title,subtitle,eyebrow}:{title:string;subtitle?:string;eyebrow?:string}){return <View style={{marginBottom:20}}>{eyebrow?<Text style={s.eyebrow}>{eyebrow.toUpperCase()}</Text>:null}<Text style={s.title}>{title}</Text>{subtitle?<Text style={s.sub}>{subtitle}</Text>:null}</View>}export function Card({children,style}:React.PropsWithChildren<{style?:any}>){return <View style={[s.card,style]}>{children}</View>}export function Field(p:TextInputProps){return <TextInput placeholderTextColor={colors.muted} {...p} style={[s.field,p.style]}/>}export function Button({title,onPress}:{title:string;onPress:()=>void}){return <Pressable onPress={onPress} style={s.button}><Text style={s.buttonText}>{title}</Text></Pressable>}export function Progress({value}:{value:number}){return <View style={s.track}><View style={[s.fill,{width:`${Math.max(0,Math.min(100,value))}%`}]}/></View>}export function money(n:number){return new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR',maximumFractionDigits:0}).format(n)}
=======
export function Screen({children}:React.PropsWithChildren){return <View style={s.screen}>{children}</View>}export function PageTitle({title,subtitle,eyebrow}:{title:string;subtitle?:string;eyebrow?:string}){return <View style={{marginBottom:20}}>{eyebrow?<Text style={s.eyebrow}>{eyebrow.toUpperCase()}</Text>:null}<Text style={s.title}>{title}</Text>{subtitle?<Text style={s.sub}>{subtitle}</Text>:null}</View>}export function Card({children,style}:React.PropsWithChildren<{style?:any}>){return <View style={[s.card,style]}>{children}</View>}export function Field(p:TextInputProps){return <TextInput placeholderTextColor={colors.muted} {...p} style={[s.field,p.style]}/>}export function Button({title,onPress}:{title:string;onPress:()=>void}){return <Pressable onPress={onPress} style={s.button}><Text style={s.buttonText}>{title}</Text></Pressable>}export function Progress({ value }: { value: number }) {
  return (
    <View style={s.track}>
      <View
        style={[
          s.fill,
          { width: `${Math.max(0, Math.min(100, value))}%` },
        ]}
      />
    </View>
  );
}export function money(n:number){return new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR',maximumFractionDigits:0}).format(n)}
>>>>>>> Stashed changes
const s=StyleSheet.create({screen:{flex:1,backgroundColor:colors.background,paddingHorizontal:20,paddingTop:22},eyebrow:{color:colors.accent,fontSize:10,letterSpacing:2,fontWeight:'800',marginBottom:8},title:{color:colors.text,fontSize:29,fontWeight:'800'},sub:{color:colors.muted,fontSize:13,marginTop:7},card:{backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:18,padding:17},field:{backgroundColor:colors.surfaceRaised,borderColor:colors.border,borderWidth:1,borderRadius:12,color:colors.text,padding:13,marginVertical:5},button:{backgroundColor:colors.accent,borderRadius:13,minHeight:48,alignItems:'center',justifyContent:'center',marginTop:14},buttonText:{color:'#102018',fontWeight:'800'},track:{height:7,backgroundColor:colors.border,borderRadius:20,overflow:'hidden',marginTop:10},fill:{height:'100%',backgroundColor:colors.accent}});
