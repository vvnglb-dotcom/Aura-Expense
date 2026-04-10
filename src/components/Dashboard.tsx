import { useState, useMemo, useRef } from 'react';
import { ArrowUpRight, ArrowDownRight, Sparkles, Repeat, RefreshCw, Edit2, Download, Bell, Upload } from 'lucide-react';
import { format, isAfter, parseISO, endOfDay, isSameMonth, subMonths } from 'date-fns';
import { useAppContext } from '../context/AppContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { EditExpenseModal } from './EditExpenseModal';
import { EditTotalBudgetModal } from './EditTotalBudgetModal';
import { Expense } from '../types';
import { cn } from '../lib/utils';
import * as XLSX from 'xlsx';

const COLORS = ['#171e19', '#ca0013', '#b7c6c2', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899', '#10b981'];

export function Dashboard() {
  const { expenses, budgets, globalBudget, addExpenses } = useAppContext();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isEditTotalBudgetOpen, setIsEditTotalBudgetOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const today = new Date();
  const endOfToday = endOfDay(today);

  // Filter past/today expenses vs future/upcoming expenses
  const pastExpenses = expenses
    .filter(e => !isAfter(parseISO(e.date), endOfToday))
    .sort((a, b) => {
      const diff = parseISO(b.date).getTime() - parseISO(a.date).getTime();
      return diff === 0 ? (b.createdAt || 0) - (a.createdAt || 0) : diff;
    });

  // Only show strictly future dates in upcoming
  const upcomingExpenses = expenses
    .filter(e => isAfter(parseISO(e.date), endOfToday))
    .sort((a, b) => {
      const diff = parseISO(a.date).getTime() - parseISO(b.date).getTime();
      return diff === 0 ? (b.createdAt || 0) - (a.createdAt || 0) : diff;
    });

  // Total Spend should only show the current month value (and only expenses, not income)
  const currentMonthExpenses = pastExpenses.filter(e => 
    (e.type === 'expense' || !e.type) && isSameMonth(parseISO(e.date), today)
  );
  
  const totalSpend = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Calculate monthly spends for the bar chart (last 4 months)
  const monthlySpends = useMemo(() => {
    const months: Record<string, number> = {};
    for (let i = 3; i >= 0; i--) {
      const d = subMonths(today, i);
      months[format(d, 'MMM')] = 0;
    }
    
    pastExpenses.forEach(exp => {
      if (exp.type === 'expense' || !exp.type) {
        const d = parseISO(exp.date);
        const monthKey = format(d, 'MMM');
        if (months[monthKey] !== undefined) {
          months[monthKey] += exp.amount;
        }
      }
    });

    return Object.entries(months).map(([month, amount]) => ({ month, amount }));
  }, [pastExpenses]);

  // Use current month expenses for the pie chart
  const categoryTotals = currentMonthExpenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleExport = () => {
    const wb = XLSX.utils.book_new();

    // Expenses Sheet
    const expensesData = expenses.map(e => ({
      Date: format(new Date(e.date), 'yyyy-MM-dd'),
      Category: e.category,
      Amount: e.amount,
      Type: e.type || 'expense',
      Notes: e.notes,
      Recurring: e.isRecurring ? 'Yes' : 'No'
    }));
    const wsExpenses = XLSX.utils.json_to_sheet(expensesData);
    XLSX.utils.book_append_sheet(wb, wsExpenses, "Expenses");

    // Budgets Sheet
    const budgetsData = budgets.map(b => ({
      Category: b.category,
      Limit: b.limit,
      Spent: b.spent
    }));
    const wsBudgets = XLSX.utils.json_to_sheet(budgetsData);
    XLSX.utils.book_append_sheet(wb, wsBudgets, "Budgets");

    // Summary Sheet
    const summaryData = [
      { Metric: 'Total Budget', Value: globalBudget },
      { Metric: 'Total Spend (Current Month)', Value: totalSpend }
    ];
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

    XLSX.writeFile(wb, `Expense_Report_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      
      const newExpenses: Omit<Expense, 'id'>[] = [];
      data.forEach((row: any) => {
        if (row.Amount && row.Category) {
          newExpenses.push({
            amount: parseFloat(row.Amount),
            category: row.Category,
            date: row.Date ? new Date(row.Date).toISOString() : new Date().toISOString(),
            notes: row.Notes || '',
            type: row.Type === 'income' ? 'income' : 'expense',
            isRecurring: row.Recurring === 'Yes'
          });
        }
      });
      if (newExpenses.length > 0) {
        addExpenses(newExpenses);
      }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="px-6 pb-32 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Total Spend Card */}
      <div className="bg-charcoal text-white rounded-[40px] p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="flex justify-between items-start relative z-10">
          <p className="text-gray-green text-xs font-bold tracking-widest uppercase mb-2">Total Spend</p>
          <div className="flex items-center gap-4">
            <input 
              type="file" 
              accept=".xlsx, .xls" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleImport} 
            />
            <button onClick={() => fileInputRef.current?.click()} className="text-gray-green hover:text-white transition-colors" title="Import Excel">
              <Upload size={18} />
            </button>
            <button onClick={handleExport} className="text-gray-green hover:text-white transition-colors" title="Export Excel">
              <Download size={18} />
            </button>
            <button onClick={handleRefresh} className="text-gray-green hover:text-white transition-colors" title="Refresh">
              <RefreshCw size={18} className={isRefreshing ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
        <div className="flex items-baseline gap-1 relative z-10">
          <span className="text-2xl font-medium text-gray-green/80">₹</span>
          <h2 className="text-5xl font-extrabold tracking-tight">{totalSpend.toFixed(2)}</h2>
        </div>
        <div className="mt-2 flex items-center gap-2 text-sm text-gray-green relative z-10">
          <span>of <span className="text-white font-bold">₹{globalBudget.toFixed(2)}</span> total budget</span>
          <button onClick={() => setIsEditTotalBudgetOpen(true)} className="p-1 hover:text-white transition-colors" title="Edit Total Budget">
            <Edit2 size={12} />
          </button>
        </div>
        
        {/* Monthly Bar Chart */}
        <div className="mt-6 flex items-end gap-3 h-16 relative z-10 w-full max-w-[200px]">
          {monthlySpends.map((data, i) => {
            const maxAmount = Math.max(...monthlySpends.map(m => m.amount), 1);
            const heightPct = (data.amount / maxAmount) * 100;
            const isCurrentMonth = i === monthlySpends.length - 1;
            return (
              <div key={data.month} className="flex flex-col items-center justify-end h-full gap-1 flex-1 relative">
                <span className="text-white text-[9px] font-bold">
                  {data.amount > 0 ? `₹${data.amount.toFixed(0)}` : ''}
                </span>
                <div className="w-full bg-white/10 rounded-t-md flex items-end justify-center overflow-hidden" style={{ height: `${Math.max(heightPct, 5)}%` }}>
                  <div className={cn("w-full rounded-t-md transition-all duration-500", isCurrentMonth ? "bg-[#10b981]" : "bg-white/60")} style={{ height: '100%' }}></div>
                </div>
                <span className={cn("text-[9px] font-bold uppercase", isCurrentMonth ? "text-[#10b981]" : "text-gray-green")}>{data.month}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pie Chart */}
      {pieData.length > 0 && (
        <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-green/10">
          <h3 className="font-bold text-lg text-charcoal mb-4 uppercase tracking-wider text-center text-sm text-white bg-blue-500 py-2 rounded-t-xl -mx-5 -mt-5">Expense By Category</h3>
          <div className="h-56 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                  label={({ value }) => `₹${value.toFixed(0)}`}
                  labelLine={false}
                  className="text-[10px] font-bold"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => `₹${value.toFixed(2)}`}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          {/* Pie Chart Table Breakdown */}
          <div className="mt-6 border border-gray-green/20 rounded-xl overflow-hidden">
            {pieData.map((entry, index) => (
              <div key={entry.name} className="flex items-center justify-between p-3 border-b border-gray-green/10 text-sm">
                <div className="flex items-center gap-3 w-1/2">
                  <div className="w-4 h-4 rounded-sm shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="font-medium text-charcoal truncate">{entry.name}</span>
                </div>
                <div className="w-1/4 text-right text-gray-green font-medium">
                  {((entry.value / totalSpend) * 100).toFixed(0)}%
                </div>
                <div className="w-1/4 text-right font-bold text-charcoal">
                  ₹{entry.value.toFixed(2)}
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between p-4 bg-off-white font-bold text-charcoal">
              <span className="w-3/4 text-right pr-4">Total:</span>
              <span className="w-1/4 text-right text-vibrant-red">₹{totalSpend.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Upcoming & Recurring */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg text-charcoal flex items-center gap-2">
            <Repeat size={18} className="text-gray-green" />
            Upcoming
          </h3>
        </div>
        {upcomingExpenses.length === 0 ? (
          <p className="text-sm text-gray-green">No upcoming expenses.</p>
        ) : (
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-6 px-6">
            {upcomingExpenses.map((expense) => (
              <div key={expense.id} className="bg-white rounded-[24px] p-5 min-w-[140px] shadow-sm border border-gray-green/10 shrink-0 relative">
                <button 
                  onClick={() => setEditingExpense(expense)} 
                  className="absolute top-3 right-3 p-1.5 text-gray-green hover:text-charcoal transition-colors bg-off-white rounded-full"
                >
                  <Edit2 size={12} />
                </button>
                <div className="w-10 h-10 rounded-full bg-vibrant-red/10 text-vibrant-red flex items-center justify-center mb-3">
                  {expense.hasReminder ? <Bell size={18} /> : <Repeat size={18} />}
                </div>
                <p className="font-bold text-charcoal text-lg mb-1">₹{expense.amount.toFixed(2)}</p>
                <p className="text-xs font-bold text-gray-green uppercase tracking-wider mb-1">{expense.notes}</p>
                <p className="text-[10px] font-bold text-gray-green">{format(new Date(expense.date), 'MMM d')}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <EditExpenseModal expense={editingExpense} onClose={() => setEditingExpense(null)} />
      <EditTotalBudgetModal isOpen={isEditTotalBudgetOpen} onClose={() => setIsEditTotalBudgetOpen(false)} />
    </div>
  );
}
