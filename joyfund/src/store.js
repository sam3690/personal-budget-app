import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'joyfund-v1';
const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

const seed = () => ({
  mascot: null,
  budget: 1500,
  expenses: [{ id: '1', title: 'Coffee with friends', amount: 18, category: 'Food', day: dayKey() }],
  plans: [{ id: '2', title: 'Candles for home', amount: 35, day: dayKey() }],
});

export function StoreProvider({ children }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(v => setData(v ? JSON.parse(v) : seed()))
      .catch(() => setData(seed()));
  }, []);
  useEffect(() => {
    if (data) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);
  if (!data) return null;

  const id = () => Date.now().toString();
  const set = patch => setData(d => ({ ...d, ...patch }));
  const add = (list, item) => setData(d => ({ ...d, [list]: [{ id: id(), ...item }, ...d[list]] }));
  const remove = (list, key) => setData(d => ({ ...d, [list]: d[list].filter(x => x.id !== key) }));
  const pay = plan => setData(d => ({
    ...d,
    plans: d.plans.filter(p => p.id !== plan.id),
    expenses: [{ ...plan, category: 'Fun', day: dayKey() }, ...d.expenses],
  }));

  const now = new Date();
  const month = `${now.getFullYear()}-${now.getMonth() + 1}-`;
  const monthly = data.expenses.filter(e => e.day.startsWith(month));
  const spent = monthly.reduce((s, e) => s + e.amount, 0);
  const left = data.budget - spent;
  const daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;

  return (
    <Ctx.Provider value={{ data, set, add, remove, pay, monthly, spent, left, perDay: Math.max(0, left / daysLeft) }}>
      {children}
    </Ctx.Provider>
  );
}
