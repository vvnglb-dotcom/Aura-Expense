import { useState, useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import { useAppContext } from '../context/AppContext';
import { ChevronLeft, Edit2, Repeat } from 'lucide-react';
import { cn } from '../lib/utils';
import { EditExpenseModal } from './EditExpenseModal';
import { Expense } from '../types';

export function Summary() {
  const { expenses } = useAppContext();
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const monthlyData = useMemo(() => {
    const data = expenses.reduce((acc, exp) => {
      const monthYear = format(parseISO(exp.date), 'MMMM yyyy');
      if (!acc[monthYear]) {
        acc[monthYear] = { income: 0, expense: 0, total: 0, monthYear };
      }
      if (exp.type === 'income') {
        acc[monthYear].income += exp.amount;
      } else {
        acc[monthYear].expense += exp.amount;
      }
      acc[monthYear].total = acc[monthYear].income - acc[monthYear].expense;
      return acc;
    }, {} as Record<string, { income: number; expense: number; total: number; monthYear: string }>);

    return Object.values(data).sort((a, b) => new Date(b.monthYear).getTime() - new Date(a.monthYear).getTime());
  }, [expenses]);

  const monthExpenses = useMemo(() => {
    if (!selectedMonth) return [];
    return expenses
      .filter(e => format(parseISO(e.date), 'MMMM yyyy') === selectedMonth)
      .sort((a, b) => {
        const diff = parseISO(b.date).getTime() - parseISO(a.date).getTime();
        return diff === 0 ? (b.createdAt || 0) - (a.createdAt || 0) : diff;
      });
  }, [expenses, selectedMonth]);

  if (selectedMonth) {
    return (
      <div className="px-6 pb-32 animate-in slide-in-from-right-8 duration-300">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => setSelectedMonth(null)} className="p-2 -ml-2 text-gray-green hover:text-charcoal transition-colors">
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-2xl font-extrabold text-charcoal">{selectedMonth}</h2>
        </div>

        <div className="space-y-2">
          {monthExpenses.length === 0 ? (
            <div className="text-center py-10 text-gray-green font-medium">No expenses found.</div>
          ) : (
            monthExpenses.map((expense) => (
              <div key={expense.id} className="bg-white rounded-[16px] p-3 flex items-center justify-between shadow-sm border border-gray-green/10">
                <div className="flex items-center gap-3">
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center font-bold text-base relative", expense.type === 'income' ? 'bg-[#10b981]/10 text-[#10b981]' : 'bg-off-white text-charcoal')}>
                    {expense.category.charAt(0)}
                    {expense.isRecurring && (
                      <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-vibrant-red rounded-full flex items-center justify-center text-white">
                        <Repeat size={8} />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-charcoal">{expense.notes}</p>
                    <p className="text-[10px] text-gray-green font-medium">{expense.category} • {format(new Date(expense.date), 'dd/MM/yyyy')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <p className={cn("font-bold text-sm", expense.type === 'income' ? 'text-[#10b981]' : 'text-charcoal')}>
                    {expense.type === 'income' ? '+' : '-'}₹{expense.amount.toFixed(2)}
                  </p>
                  <button onClick={() => setEditingExpense(expense)} className="p-1.5 text-gray-green hover:text-charcoal transition-colors bg-off-white rounded-full">
                    <Edit2 size={12} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        <EditExpenseModal expense={editingExpense} onClose={() => setEditingExpense(null)} />
      </div>
    );
  }

  return (
    <div className="px-6 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-extrabold text-charcoal mb-6">Summary</h2>
      
      <div className="space-y-4">
        {monthlyData.length === 0 ? (
          <p className="text-center text-gray-green py-10">No data available.</p>
        ) : (
          monthlyData.map((data) => {
            const totalActivity = data.income + data.expense || 1;
            const incomePct = (data.income / totalActivity) * 100;
            const expensePct = (data.expense / totalActivity) * 100;

            return (
              <div 
                key={data.monthYear} 
                onClick={() => setSelectedMonth(data.monthYear)}
                className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-green/10 cursor-pointer hover:border-gray-green/30 transition-colors active:scale-[0.98]"
              >
                <h3 className="font-bold text-charcoal mb-4">{data.monthYear}</h3>
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 shrink-0">
                    <svg width="100%" height="100%" viewBox="0 0 36 36">
                      {/* Expense segment (Red) */}
                      <circle 
                        cx="18" cy="18" r="15.915" 
                        fill="transparent" 
                        stroke="#ca0013" 
                        strokeWidth="4" 
                      />
                      {/* Income segment (Green) */}
                      <circle 
                        cx="18" cy="18" r="15.915" 
                        fill="transparent" 
                        stroke="#10b981" 
                        strokeWidth="4" 
                        strokeDasharray={`${incomePct} ${expensePct}`} 
                        strokeDashoffset="25" 
                      />
                    </svg>
                  </div>
                  <div className="flex-1 space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-green">Income:</span>
                      <span className="font-bold text-[#10b981]">₹{data.income.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-green">Expenses:</span>
                      <span className="font-bold text-vibrant-red">-₹{data.expense.toFixed(2)}</span>
                    </div>
                    <div className="pt-2 border-t border-gray-green/10 flex justify-between items-center">
                      <span className="font-bold text-charcoal">Total:</span>
                      <span className={`font-bold ${data.total >= 0 ? 'text-[#10b981]' : 'text-vibrant-red'}`}>
                        {data.total >= 0 ? '' : '-'}₹{Math.abs(data.total).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
