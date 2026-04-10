import { useState } from 'react';
import { Target, Edit2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAppContext } from '../context/AppContext';
import { AddBudgetModal } from './AddBudgetModal';
import { EditBudgetModal } from './EditBudgetModal';
import { Budget } from '../types';

export function Budgets() {
  const { budgets } = useAppContext();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  return (
    <div className="px-6 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-extrabold text-charcoal">Budgets</h2>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="text-sm font-bold text-gray-green hover:text-charcoal transition-colors"
        >
          + New
        </button>
      </div>

      <div className="space-y-4">
        {budgets.length === 0 ? (
          <p className="text-sm text-gray-green text-center py-8">No budgets set. Create one to start tracking!</p>
        ) : (
          budgets.map((budget) => {
            const percentage = Math.min((budget.spent / budget.limit) * 100, 100);
            const isNearLimit = percentage > 80;
            const isOverLimit = percentage >= 100;

            return (
              <div key={budget.category} className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-green/10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-off-white flex items-center justify-center text-charcoal font-bold">
                      {budget.category.charAt(0).toUpperCase()}
                    </div>
                    <h3 className="font-bold text-charcoal">{budget.category}</h3>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-extrabold text-charcoal">₹{budget.spent.toFixed(0)}</p>
                      <p className="text-xs text-gray-green font-medium">of ₹{budget.limit}</p>
                    </div>
                    <button onClick={() => setEditingBudget(budget)} className="p-2 text-gray-green hover:text-charcoal transition-colors bg-off-white rounded-full">
                      <Edit2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-3 w-full bg-off-white rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-1000 ease-out",
                      isOverLimit ? "bg-vibrant-red" : isNearLimit ? "bg-orange-400" : "bg-charcoal"
                    )}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                
                {isNearLimit && !isOverLimit && (
                  <p className="text-xs text-orange-500 font-bold mt-2">Almost at limit</p>
                )}
                {isOverLimit && (
                  <p className="text-xs text-vibrant-red font-bold mt-2">Over budget</p>
                )}
              </div>
            );
          })
        )}
      </div>
      
      <AddBudgetModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
      <EditBudgetModal budget={editingBudget} onClose={() => setEditingBudget(null)} />
    </div>
  );
}
