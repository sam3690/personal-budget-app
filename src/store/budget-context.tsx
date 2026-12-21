import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Category = { id: string; name: string; monthlyBudget: number; color: string; kind: 'expense' | 'income' };
export type Transaction = { id: string; title: string; categoryId: string; amount: number; date: string; kind: 'expense' | 'income'; paymentMethod: string; notes: string };
export type SavingsGoal = { id: string; name: string; target: number; startingBalance: number };
export type SavingsEntry = { id: string; goalId: string; amount: number; date: string; kind: 'contribution' | 'withdrawal'; notes: string };
export type PlannedExpense = { id: string; title: string; categoryId: string; amount: number; date: string };
type State = { mascot: number | null; plannedExpenses: PlannedExpense[]; monthlyIncome: number; salaryOverrides: Record<string, number>; warningPercent: number; categories: Category[]; transactions: Transaction[]; paymentMethods: string[]; savingsGoals: SavingsGoal[]; savingsEntries: SavingsEntry[] };
type NewTransaction = Omit<Transaction, 'id' | 'date'> & { date?: string };
type NewSavingsEntry = Omit<SavingsEntry, 'id' | 'date'> & { date?: string };
type NewPlannedExpense = Omit<PlannedExpense, 'id'>;
type Ctx = State & { loaded: boolean;
  addTransaction: (t: NewTransaction) => void; updateTransaction: (id: string, t: NewTransaction) => void; deleteTransaction: (id: string) => void;
  addCategory: (c: Omit<Category, 'id'>) => void; updateCategory: (id: string, c: Omit<Category, 'id'>) => void; deleteCategory: (id: string) => void;
  updateIncome: (n: number) => void; setSalaryOverride: (month: string, value: number | null) => void;
  addSavingsGoal: (g: Omit<SavingsGoal, 'id'>) => void; updateSavingsGoal: (id: string, g: Omit<SavingsGoal, 'id'>) => void; deleteSavingsGoal: (id: string) => void;
  addSavingsEntry: (e: NewSavingsEntry) => void; deleteSavingsEntry: (id: string) => void;
  setMascot: (mascot: number) => void; addPlannedExpense: (expense: NewPlannedExpense) => void;
  deletePlannedExpense: (id: string) => void; payPlannedExpense: (id: string) => void;
  setPaymentMethods: (methods: string[]) => void; setWarningPercent: (n: number) => void;
};
const KEY = 'pocketbudget:v2';
const starterCategories: Category[] = [
  {id:'wife-pocket',name:"Wife's Pocket Money",monthlyBudget:2000,color:'#9BE7B2',kind:'expense'},
  {id:'wife-snacks',name:"Wife's Snacks & Cookies",monthlyBudget:2000,color:'#E8C783',kind:'expense'},
  {id:'clothes',name:'Clothes',monthlyBudget:8000,color:'#B6A0F5',kind:'expense'},
  {id:'dates',name:'Outings, Dinners & Dates',monthlyBudget:6000,color:'#F3A6B6',kind:'expense'},
  {id:'cravings',name:'Cravings, Snacks & Eating Out',monthlyBudget:3000,color:'#F2B477',kind:'expense'},
  {id:'personal',name:'Personal Spending',monthlyBudget:2500,color:'#86B9E8',kind:'expense'},
  {id:'mobile',name:'Mobile / Internet',monthlyBudget:2000,color:'#7CD8CF',kind:'expense'},
  {id:'subscriptions',name:'Subscriptions & Software',monthlyBudget:6000,color:'#A8B5C7',kind:'expense'},
  {id:'wife-misc',name:"Wife's Miscellaneous",monthlyBudget:4000,color:'#E7A5D8',kind:'expense'},
  {id:'home',name:'Spent on home',monthlyBudget:3000,color:'#A6C58B',kind:'expense'},
  {id:'medical',name:'Medical / Miscellaneous',monthlyBudget:3000,color:'#E58C83',kind:'expense'},
  {id:'other-income',name:'Other Income',monthlyBudget:0,color:'#9BE7B2',kind:'income'},
];
const initial: State = { mascot: null, plannedExpenses: [], monthlyIncome: 47000, salaryOverrides: {}, warningPercent: 85, categories: starterCategories, transactions: [], paymentMethods: ['Cash','Debit Card','Credit Card','Bank Transfer','Easypaisa / JazzCash','Other'], savingsGoals: [{id:'emergency',name:'Emergency Savings',target:141000,startingBalance:0},{id:'general',name:'General Savings',target:100000,startingBalance:0},{id:'other',name:'Other Savings Goal',target:0,startingBalance:0}], savingsEntries: [] };
const C = createContext<Ctx | null>(null);
const id = () => 'pb-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8);
export function BudgetProvider({children}: React.PropsWithChildren) {
  const [state,setState] = useState<State>(initial); const [loaded,setLoaded] = useState(false);
  useEffect(()=>{let active=true; AsyncStorage.getItem(KEY).then(raw=>{if(!active||!raw)return;try{const saved=JSON.parse(raw) as Partial<State>;setState({...initial,...saved,plannedExpenses:saved.plannedExpenses??[],categories:saved.categories??initial.categories,transactions:(saved.transactions??[]).map((t:any)=>({...t,categoryId:t.categoryId??starterCategories.find(c=>c.name===t.category)?.id??starterCategories[0].id,paymentMethod:t.paymentMethod??'Cash',notes:t.notes??''}))})}catch{setState(initial)}}).catch(()=>{}).finally(()=>{if(active)setLoaded(true)});return()=>{active=false}},[]);
  useEffect(()=>{if(loaded)AsyncStorage.setItem(KEY,JSON.stringify(state)).catch(()=>{})},[state,loaded]);
  const value = useMemo<Ctx>(()=>({...state,loaded,
    addTransaction:t=>setState(s=>({...s,transactions:[{...t,id:id(),date:t.date??new Date().toISOString()},...s.transactions]})),
    updateTransaction:(transactionId,t)=>setState(s=>({...s,transactions:s.transactions.map(x=>x.id===transactionId?{...t,id:x.id,date:t.date??x.date}:x)})),
    deleteTransaction:transactionId=>setState(s=>({...s,transactions:s.transactions.filter(x=>x.id!==transactionId)})),
    addCategory:c=>setState(s=>({...s,categories:[...s.categories,{...c,id:id()}]})),
    updateCategory:(categoryId,c)=>setState(s=>({...s,categories:s.categories.map(x=>x.id===categoryId?{...c,id:x.id}:x)})),
    deleteCategory:categoryId=>setState(s=>({...s,categories:s.categories.filter(x=>x.id!==categoryId)})),
    updateIncome:n=>setState(s=>({...s,monthlyIncome:n})),
    setSalaryOverride:(month,n)=>setState(s=>{const overrides={...s.salaryOverrides};if(n===null)delete overrides[month];else overrides[month]=n;return {...s,salaryOverrides:overrides}}),
    addSavingsGoal:g=>setState(s=>({...s,savingsGoals:[...s.savingsGoals,{...g,id:id()}]})),
    updateSavingsGoal:(goalId,g)=>setState(s=>({...s,savingsGoals:s.savingsGoals.map(x=>x.id===goalId?{...g,id:x.id}:x)})),
    deleteSavingsGoal:goalId=>setState(s=>({...s,savingsGoals:s.savingsGoals.filter(x=>x.id!==goalId),savingsEntries:s.savingsEntries.filter(x=>x.goalId!==goalId)})),
    addSavingsEntry:e=>setState(s=>({...s,savingsEntries:[{...e,id:id(),date:e.date??new Date().toISOString()},...s.savingsEntries]})),
    deleteSavingsEntry:entryId=>setState(s=>({...s,savingsEntries:s.savingsEntries.filter(x=>x.id!==entryId)})),
    setMascot:mascot=>setState(s=>({...s,mascot})),
    addPlannedExpense:expense=>setState(s=>({...s,plannedExpenses:[{...expense,id:id()},...s.plannedExpenses]})),
    deletePlannedExpense:expenseId=>setState(s=>({...s,plannedExpenses:s.plannedExpenses.filter(x=>x.id!==expenseId)})),
    payPlannedExpense:expenseId=>setState(s=>{const planned=s.plannedExpenses.find(x=>x.id===expenseId);if(!planned)return s;return {...s,plannedExpenses:s.plannedExpenses.filter(x=>x.id!==expenseId),transactions:[{...planned,id:id(),kind:'expense',paymentMethod:s.paymentMethods[0]??'Cash',notes:''},...s.transactions]}}),
    setPaymentMethods:methods=>setState(s=>({...s,paymentMethods:methods})),
    setWarningPercent:n=>setState(s=>({...s,warningPercent:n}))
  }),[state,loaded]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useBudget(){const value=useContext(C);if(!value)throw new Error('BudgetProvider is missing');return value;}
