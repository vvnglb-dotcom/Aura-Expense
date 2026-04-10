import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

interface EditTotalBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EditTotalBudgetModal({ isOpen, onClose }: EditTotalBudgetModalProps) {
  const { globalBudget, updateGlobalBudget } = useAppContext();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setAmount(globalBudget.toString());
      setError('');
    }
  }, [isOpen, globalBudget]);

  if (!isOpen) return null;

  const handleSave = () => {
    setError('');
    if (!amount || isNaN(parseFloat(amount))) {
      setError("Please enter a valid amount");
      return;
    }
    
    updateGlobalBudget(parseFloat(amount));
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
        <h2 className="text-2xl font-extrabold text-charcoal mb-6">Edit Total Budget</h2>
        
        <div className="space-y-6">
          <div className="flex flex-col items-center justify-center py-4">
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
          
          <button onClick={handleSave} className="w-full bg-charcoal text-white font-bold text-lg py-4 rounded-2xl shadow-lg hover:bg-charcoal/90 transition-colors active:scale-[0.98]">
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
