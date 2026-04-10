import { useState } from 'react';
import { X } from 'lucide-react';
import { Category } from '../types';
import { cn } from '../lib/utils';
import { useAppContext } from '../context/AppContext';

const PREDEFINED_CATEGORIES: Category[] = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Rent', 'Insurance', 'Vegetables', 'Medicines', 'Other'];

export function AddBudgetModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { addBudget } = useAppContext();
  const [limit, setLimit] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [customCategory, setCustomCategory] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    setError('');
    if (!limit || isNaN(parseFloat(limit))) {
      setError("Please enter a valid limit");
      return;
    }
    const finalCategory = category === 'Other' && customCategory.trim() ? customCategory.trim() : category;
    
    addBudget({ category: finalCategory, limit: parseFloat(limit), spent: 0 });
    
    setLimit('');
    setCategory('Food');
    setCustomCategory('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-t-[40px] sm:rounded-[40px] p-6 pt-8 shadow-2xl animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-8 duration-300">
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-gray-green/30 rounded-full sm:hidden" />
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-green hover:text-charcoal transition-colors">
          <X size={24} />
        </button>
        <h2 className="text-2xl font-extrabold text-charcoal mb-6">New Budget</h2>
        <div className="space-y-6">
          <div className="flex flex-col items-center justify-center py-4">
            <div className="flex items-center justify-center">
              <span className="text-4xl font-medium text-gray-green/80 mr-2">₹</span>
              <input type="number" value={limit} onChange={(e) => { setLimit(e.target.value); setError(''); }} placeholder="0.00" className="text-5xl font-extrabold text-charcoal bg-transparent border-none outline-none w-full max-w-[200px] placeholder:text-gray-green/40" autoFocus />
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
          <button onClick={handleSave} className="w-full bg-charcoal text-white font-bold text-lg py-4 rounded-2xl shadow-lg hover:bg-charcoal/90 transition-colors active:scale-[0.98]">
            Create Budget
          </button>
        </div>
      </div>
    </div>
  );
}
