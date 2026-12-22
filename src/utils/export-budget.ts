import * as XLSX from 'xlsx-js-style';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import type { Category, Transaction, SavingsGoal, SavingsEntry, PlannedExpense, PayrollMonth } from '@/store/budget-context';

type ExportData = {
 transactions: Transaction[]; categories: Category[]; monthlyIncome: number;
 salaryOverrides: Record<string,number>; payrollByMonth: Record<string,PayrollMonth>;
 savingsGoals: SavingsGoal[]; savingsEntries: SavingsEntry[]; plannedExpenses: PlannedExpense[];
};
const navy='35292F', purple='8E66C2', cream='F3EEDC', green='758A68', amber='FFB703', white='FFFFFF', muted='857A7E';
const moneyFmt='"PKR" #,##0;[Red]("PKR" #,##0);-';
const titleStyle={font:{name:'Aptos Display',sz:22,bold:true,color:{rgb:white}},fill:{fgColor:{rgb:navy}},alignment:{vertical:'center'}};
const headerStyle={font:{name:'Aptos',sz:10,bold:true,color:{rgb:white}},fill:{fgColor:{rgb:purple}},alignment:{vertical:'center',wrapText:true},border:{bottom:{style:'medium',color:{rgb:navy}}}};
const subStyle={font:{name:'Aptos',sz:10,color:{rgb:muted},italic:true}};
const kpiLabel={font:{name:'Aptos',sz:9,bold:true,color:{rgb:muted}},fill:{fgColor:{rgb:cream}}};
const kpiValue={font:{name:'Aptos Display',sz:17,bold:true,color:{rgb:navy}},fill:{fgColor:{rgb:'EEE7F7'}},numFmt:moneyFmt};
const cellStyle={font:{name:'Aptos',sz:10,color:{rgb:navy}},alignment:{vertical:'center'}};
const totalStyle={font:{name:'Aptos',sz:11,bold:true,color:{rgb:white}},fill:{fgColor:{rgb:navy}},numFmt:moneyFmt};
const dateFmt='dd mmm yyyy';
const monthKey=(d:Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
const dateValue=(v:string)=>{const d=new Date(v);return isNaN(d.getTime())?v:d;};
function sheet(rows:any[][],widths:number[],freeze='A2'){
 const ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=widths.map(w=>({wch:w}));ws['!views']=[{state:'frozen',ySplit:freeze==='A2'?1:0}];return ws;
}
function styleRange(ws:XLSX.WorkSheet,range:string,style:any){
 const r=XLSX.utils.decode_range(range);for(let R=r.s.r;R<=r.e.r;R++)for(let C=r.s.c;C<=r.e.c;C++){const ref=XLSX.utils.encode_cell({r:R,c:C});if(ws[ref])ws[ref].s={...(ws[ref].s??{}),...style};}
}
export async function exportBudgetWorkbook(data:ExportData, selectedMonth?:string){
 const wb=XLSX.utils.book_new();wb.Props={Title:'PocketBudget | Personal Finance Dashboard',Subject:'Budget, spending and savings report',Author:'PocketBudget',CreatedDate:new Date()};
 const now=new Date(), current=selectedMonth??monthKey(now), reportDate=selectedMonth?new Date(Number(selectedMonth.slice(0,4)),Number(selectedMonth.slice(5,7))-1,1):now, salary=data.salaryOverrides[current]??data.monthlyIncome;
 const payroll=data.payrollByMonth[current]??{groceryDeduction:0,reimbursementExpected:0,reimbursementReceived:false};
 const received=payroll.reimbursementReceived?payroll.reimbursementExpected:0;
 const monthTx=data.transactions.filter(t=>monthKey(new Date(t.date))===current);
 const spent=monthTx.filter(t=>t.kind==='expense').reduce((a,t)=>a+t.amount,0);
 const extra=monthTx.filter(t=>t.kind==='income').reduce((a,t)=>a+t.amount,0);
 const saved=data.savingsEntries.filter(e=>monthKey(new Date(e.date))===current).reduce((a,e)=>a+(e.kind==='contribution'?e.amount:-e.amount),0);
 const cash=salary-payroll.groceryDeduction+received+extra-spent-saved;
 const budget=data.categories.filter(c=>c.kind==='expense').reduce((a,c)=>a+c.monthlyBudget,0);
 const pct=budget?spent/budget:0;
 const overview=[
  ['POCKETBUDGET','PERSONAL FINANCE DASHBOARD'],['A clearer picture of your money','Generated '+now.toLocaleString('en-PK')],
  [],['MONTHLY SNAPSHOT',reportDate.toLocaleDateString('en-PK',{month:'long',year:'numeric'}),''],
  ['AVAILABLE CASH','TOTAL SPENT','CATEGORY PLAN'],
  [cash,spent,budget],
  ['SAVINGS NET','OTHER INCOME','BUDGET USED'],
  [saved,extra,pct],
  [],['PAYROLL & CASH FLOW'],['Monthly salary',salary],['Grocery payroll deduction',-payroll.groceryDeduction],['Reimbursement expected',payroll.reimbursementExpected],['Reimbursement received',received],['Other income',extra],['Expenses',-spent],['Net savings',-saved],['Available cash',cash],
  [],['SPENDING BY CATEGORY','PLAN','ACTUAL','REMAINING','UTILIZATION'],
 ];
 const catRows=data.categories.filter(c=>c.kind==='expense').map(c=>{const actual=monthTx.filter(t=>t.kind==='expense'&&t.categoryId===c.id).reduce((a,t)=>a+t.amount,0);return [c.name,c.monthlyBudget,actual,c.monthlyBudget-actual,c.monthlyBudget?actual/c.monthlyBudget:0];}).sort((a,b)=>Number(b[2])-Number(a[2]));
 overview.push(...catRows,[],['HOW TO READ THIS REPORT'],['Grocery payroll deduction is kept separate from expense transactions to prevent double counting.'],['Expected reimbursement is not included in available cash until marked received.'],['Savings contributions and withdrawals are shown separately from spending.']);
 const ov=sheet(overview,[34,25,22,22,16]);ov['!merges']=[{s:{r:0,c:0},e:{r:0,c:4}},{s:{r:1,c:0},e:{r:1,c:4}},{s:{r:3,c:0},e:{r:3,c:4}},{s:{r:9,c:0},e:{r:9,c:4}},{s:{r:18+catRows.length,c:0},e:{r:18+catRows.length,c:4}}];
 styleRange(ov,'A1:E1',titleStyle);styleRange(ov,'A2:E2',subStyle);styleRange(ov,'A4:E4',headerStyle);styleRange(ov,'A5:C5',kpiLabel);styleRange(ov,'A6:C6',kpiValue);styleRange(ov,'A7:C7',kpiLabel);styleRange(ov,'A8:C8',kpiValue);styleRange(ov,'A10:E10',headerStyle);styleRange(ov,'A11:B18',cellStyle);styleRange(ov,'A18:B18',totalStyle);styleRange(ov,'A19:E19',headerStyle);
 const catStart=20; if(catRows.length){styleRange(ov,`A${catStart}:E${catStart+catRows.length-1}`,cellStyle);for(let i=0;i<catRows.length;i++){const r=catStart+i;for(const col of ['B','C','D'])if(ov[col+r])ov[col+r].z=moneyFmt;if(ov['E'+r])ov['E'+r].z='0%';}}
 for(const cell of ['A6','B6','C6','A8','B8','A11','B11','B12','B13','B14','B15','B16','B17','B18'])if(ov[cell])ov[cell].z=moneyFmt;
 if(ov['C8'])ov['C8'].z='0%';ov['!autofilter']={ref:`A19:E${19+Math.max(1,catRows.length)}`};
 XLSX.utils.book_append_sheet(wb,ov,'Overview');
 const txRows:any[][]=[['DATE','TYPE','DESCRIPTION','CATEGORY','AMOUNT (PKR)','PAYMENT METHOD','NOTES'],...(selectedMonth?data.transactions.filter(t=>monthKey(new Date(t.date))===selectedMonth):data.transactions).slice().sort((a,b)=>b.date.localeCompare(a.date)).map(t=>[dateValue(t.date),t.kind==='income'?'Income':'Expense',t.title,data.categories.find(c=>c.id===t.categoryId)?.name??'Uncategorized',t.amount,t.paymentMethod,t.notes])];
 const tx=sheet(txRows,[16,13,30,27,18,22,42]);styleRange(tx,'A1:G1',headerStyle);if(txRows.length>1)styleRange(tx,`A2:G${txRows.length}`,cellStyle);for(let i=2;i<=txRows.length;i++){if(tx['A'+i] instanceof Object)tx['A'+i].z=dateFmt;if(tx['E'+i])tx['E'+i].z=moneyFmt;}tx['!autofilter']={ref:`A1:G${Math.max(1,txRows.length)}`};XLSX.utils.book_append_sheet(wb,tx,'Transactions');
 const trend:any[][]=[['MONTH','EXPENSES (PKR)','INCOME (PKR)','NET (PKR)','SPENDING BAR']];
 for(let i=11;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1),k=monthKey(d),list=data.transactions.filter(t=>monthKey(new Date(t.date))===k),e=list.filter(t=>t.kind==='expense').reduce((a,t)=>a+t.amount,0),inc=list.filter(t=>t.kind==='income').reduce((a,t)=>a+t.amount,0);trend.push([d.toLocaleDateString('en-PK',{month:'short',year:'numeric'}),e,inc,inc-e,'']);}
 const maxTrend=Math.max(1,...trend.slice(1).map(r=>Number(r[1])));for(let i=1;i<trend.length;i++)trend[i][4]='█'.repeat(Math.max(0,Math.round(Number(trend[i][1])/maxTrend*22)));
 const tr=sheet([['SPENDING & INCOME','LAST 12 MONTHS','','',''],...trend],[25,20,20,20,28]);tr['!merges']=[{s:{r:0,c:0},e:{r:0,c:4}}];styleRange(tr,'A1:E1',titleStyle);styleRange(tr,'A2:E2',headerStyle);styleRange(tr,'A3:E14',cellStyle);for(let i=3;i<=14;i++)for(const col of ['B','C','D'])if(tr[col+i])tr[col+i].z=moneyFmt;for(let i=3;i<=14;i++)if(tr['E'+i])tr['E'+i].s={font:{name:'Aptos',sz:11,bold:true,color:{rgb:purple}}};XLSX.utils.book_append_sheet(wb,tr,'12 Month Trend');
 const goalRows:any[][]=[['GOAL','TARGET (PKR)','STARTING BALANCE','CONTRIBUTIONS','WITHDRAWALS','CURRENT BALANCE','PROGRESS']];
 for(const g of data.savingsGoals){const entries=data.savingsEntries.filter(e=>e.goalId===g.id),con=entries.filter(e=>e.kind==='contribution').reduce((a,e)=>a+e.amount,0),wd=entries.filter(e=>e.kind==='withdrawal').reduce((a,e)=>a+e.amount,0),balance=g.startingBalance+con-wd;goalRows.push([g.name,g.target,g.startingBalance,con,wd,balance,g.target?balance/g.target:0]);}
 const goals=sheet(goalRows,[28,18,20,18,18,20,14]);styleRange(goals,'A1:G1',headerStyle);if(goalRows.length>1)styleRange(goals,`A2:G${goalRows.length}`,cellStyle);for(let i=2;i<=goalRows.length;i++){for(const col of ['B','C','D','E','F'])if(goals[col+i])goals[col+i].z=moneyFmt;if(goals['G'+i])goals['G'+i].z='0%';}XLSX.utils.book_append_sheet(wb,goals,'Savings Goals');
 const planRows:any[][]=[['DATE','PLANNED EXPENSE','CATEGORY','AMOUNT (PKR)'],...data.plannedExpenses.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(p=>[dateValue(p.date),p.title,data.categories.find(c=>c.id===p.categoryId)?.name??'Uncategorized',p.amount])];const plans=sheet(planRows,[18,32,26,20]);styleRange(plans,'A1:D1',headerStyle);if(planRows.length>1){styleRange(plans,`A2:D${planRows.length}`,cellStyle);for(let i=2;i<=planRows.length;i++){if(plans['A'+i])plans['A'+i].z=dateFmt;if(plans['D'+i])plans['D'+i].z=moneyFmt;}}XLSX.utils.book_append_sheet(wb,plans,'Planned Expenses');
 const bytes=XLSX.write(wb,{type:'base64',bookType:'xlsx',cellStyles:true});
 const filename='PocketBudget-'+current+'.xlsx',uri=(FileSystem.cacheDirectory??'')+filename;
 if(!FileSystem.cacheDirectory)throw new Error('Temporary file storage is unavailable on this device.');
 await FileSystem.writeAsStringAsync(uri,bytes,{encoding:FileSystem.EncodingType.Base64});
 if(!(await Sharing.isAvailableAsync()))throw new Error('File sharing is not available on this device.');
 await Sharing.shareAsync(uri,{mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',dialogTitle:'Export PocketBudget workbook',UTI:'com.microsoft.excel.xlsx'});
}


export async function exportTransactionsCSV(data:ExportData, selectedMonth?:string){
 const rows=[['Date','Type','Description','Category','Amount (PKR)','Payment Method','Notes'],
  ...data.transactions.filter(t=>!selectedMonth||monthKey(new Date(t.date))===selectedMonth).slice().sort((a,b)=>b.date.localeCompare(a.date)).map(t=>[
   new Date(t.date).toLocaleDateString('en-CA'),t.kind==='income'?'Income':'Expense',t.title,
   data.categories.find(c=>c.id===t.categoryId)?.name??'Uncategorized',String(t.amount),t.paymentMethod,t.notes
  ])];
 const csv=rows.map(row=>row.map(value=>{const text=String(value??'');return '"'+text.replace(/"/g,'""')+'"';}).join(',')).join('\\r\\n');
 const filename='PocketBudget-Transactions-'+(selectedMonth??'All')+'.csv';
 if(!FileSystem.cacheDirectory)throw new Error('Temporary file storage is unavailable on this device.');
 const uri=FileSystem.cacheDirectory+filename;
 await FileSystem.writeAsStringAsync(uri,'\\uFEFF'+csv,{encoding:FileSystem.EncodingType.UTF8});
 if(!(await Sharing.isAvailableAsync()))throw new Error('File sharing is not available on this device.');
 await Sharing.shareAsync(uri,{mimeType:'text/csv',dialogTitle:'Export PocketBudget transactions'});
}
