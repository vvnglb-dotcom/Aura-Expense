import { useState, useEffect } from 'react';
import { X, Mic } from 'lucide-react';
import { Category, Expense } from '../types';
import { cn } from '../lib/utils';
import { useAppContext } from '../context/AppContext';

interface EditExpenseModalProps {
  expense: Expense | null;
  onClose: () => void;
}

const PREDEFINED_CATEGORIES: Category[] = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Rent', 'Insurance', 'Vegetables', 'Medicines', 'Other'];

export function EditExpenseModal({ expense, onClose }: EditExpenseModalProps) {
  const { updateExpense } = useAppContext();
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [customCategory, setCustomCategory] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [hasReminder, setHasReminder] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (expense) {
      setAmount(expense.amount.toString());
      setNotes(expense.notes);
      
      if (PREDEFINED_CATEGORIES.includes(expense.category)) {
        setCategory(expense.category);
        setCustomCategory('');
      } else {
        setCategory('Other');
        setCustomCategory(expense.category);
      }
      
      setDate(expense.date ? expense.date.split('T')[0] : '');
      setIsRecurring(!!expense.isRecurring);
      setType(expense.type || 'expense');
      setHasReminder(!!expense.hasReminder);
    }
  }, [expense]);

  if (!expense) return null;

  const handleSave = () => {
    setError('');
    if (!amount || isNaN(parseFloat(amount))) {
      setError("Please enter a valid amount");
      return;
    }
    
    const finalCategory = category === 'Other' && customCategory.trim() ? customCategory.trim() : category;
    
    let finalDate = new Date();
    if (date) {
      const parsed = new Date(date);
      if (!isNaN(parsed.getTime())) {
        finalDate = parsed;
      }
    }

    updateExpense(expense.id, {
      amount: parseFloat(amount),
      category: finalCategory,
      notes: notes || (type === 'income' ? 'Untitled Income' : 'Untitled Expense'),
      date: finalDate.toISOString(),
      isRecurring,
      type,
      hasReminder
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-t-[40px] sm:rounded-[40px] p-6 pt-8 shadow-2xl animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-8 duration-300 max-h-[90vh] overflow-y-auto no-scrollbar">
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-gray-green/30 rounded-full sm:hidden" />
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-green hover:text-charcoal transition-colors">
          <X size={24} />
        </button>
        <h2 className="text-2xl font-extrabold text-charcoal mb-6">Edit Transaction</h2>
        
        <div className="space-y-6">
          <div className="flex bg-off-white p-1 rounded-xl">
            <button className={cn("flex-1 py-2 rounded-lg text-sm font-bold transition-all", type === 'expense' ? 'bg-white shadow text-charcoal' : 'text-gray-green')} onClick={() => setType('expense')}>Expense</button>
            <button className={cn("flex-1 py-2 rounded-lg text-sm font-bold transition-all", type === 'income' ? 'bg-white shadow text-charcoal' : 'text-gray-green')} onClick={() => setType('income')}>Income</button>
          </div>

          <div className="flex flex-col items-center justify-center py-2">
            <div className="flex items-center justify-center">
              <span className="text-4xl font-medium text-gray-green/80 mr-2">₹</span>
              <input 
                type="number" 
                value={amount} 
                onChange={(e) => { setAmount(e.target.value); setError(''); }} 
                placeholder="0.00" 
                className="text-5xl font-extrabold text-charcoal bg-transparent border-none outline-none w-full max-w-[200px] placeholder:text-gray-green/40" 
                autoFocus 
              />
            </div>
            {error && <p className="text-vibrant-red text-sm font-bold mt-2">{error}</p>}
          </div>
          
          <div>
            <label className="text-xs font-bold tracking-widest text-gray-green uppercase mb-3 block">Category</label>
            <div className="flex flex-wrap gap-2">
              {PREDEFINED_CATEGORIES.map((cat) => (
                <button key={cat} onClick={() => setCategory(cat)} className={cn("px-4 py-2 rounded-full text-sm font-bold transition-colors border", category === cat ? "bg-charcoal text-white border-charcoal" : "bg-off-white text-charcoal border-transparent hover:border-gray-green/30")}>
                  {cat}
                </button>
              ))}
            </div>
            {category === 'Other' && (
              <input 
                type="text" 
                value={customCategory} 
                onChange={(e) => setCustomCategory(e.target.value)} 
                placeholder="Enter custom category" 
                className="w-full mt-3 bg-off-white rounded-xl px-4 py-3 text-charcoal font-medium border-none outline-none placeholder:text-gray-green/70" 
              />
            )}
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-xs font-bold tracking-widest text-gray-green uppercase mb-3 block">Date</label>
              <input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)} 
                className="w-full bg-off-white rounded-xl px-4 py-3 text-charcoal font-medium border-none outline-none" 
              />
            </div>
            <div className="flex-1 flex flex-col items-start justify-end pb-3 gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={isRecurring} 
                  onChange={(e) => setIsRecurring(e.target.checked)} 
                  className="w-5 h-5 rounded border-gray-green text-vibrant-red focus:ring-vibrant-red"
                />
                <span className="text-sm font-bold text-charcoal">Recurring</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={hasReminder} 
                  onChange={(e) => setHasReminder(e.target.checked)} 
                  className="w-5 h-5 rounded border-gray-green text-vibrant-red focus:ring-vibrant-red"
                />
                <span className="text-sm font-bold text-charcoal">Set Reminder</span>
              </label>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold tracking-widest text-gray-green uppercase mb-3 block">Name / Note</label>
            <div className="relative">
              <input 
                type="text" 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)} 
                placeholder="What was this for?" 
                className="w-full bg-off-white rounded-2xl px-4 py-4 text-charcoal font-medium border-none outline-none placeholder:text-gray-green/70" 
              />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-gray-green hover:text-charcoal transition-colors">
                <Mic size={20} />
              </button>
            </div>
          </div>
          
          <button onClick={handleSave} className="w-full bg-charcoal text-white font-bold text-lg py-4 rounded-2xl shadow-lg hover:bg-charcoal/90 transition-colors active:scale-[0.98]">
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
