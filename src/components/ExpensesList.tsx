import { useState, useMemo } from 'react';
import { format, isAfter, isBefore, parseISO, startOfDay, endOfDay } from 'date-fns';
import { Search, Filter, Repeat, RefreshCw, Edit2, Trash2, CheckSquare, Square } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { Category, Expense } from '../types';
import { cn } from '../lib/utils';
import { EditExpenseModal } from './EditExpenseModal';

export function ExpensesList() {
  const { expenses, deleteExpenses } = useAppContext();
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  
  // Selection state
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const categories = useMemo(() => {
    const cats = new Set(expenses.map(e => e.category));
    return Array.from(cats);
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      const matchesSearch = e.notes.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory ? e.category === selectedCategory : true;
      
      let matchesDate = true;
      const expDate = parseISO(e.date);
      if (startDate) {
        matchesDate = matchesDate && !isBefore(expDate, startOfDay(parseISO(startDate)));
      }
      if (endDate) {
        matchesDate = matchesDate && !isAfter(expDate, endOfDay(parseISO(endDate)));
      }

      return matchesSearch && matchesCategory && matchesDate;
    });
  }, [expenses, search, selectedCategory, startDate, endDate]);

  // Sort expenses by date descending (newest first)
  const sortedFilteredExpenses = useMemo(() => {
    return [...filteredExpenses].sort((a, b) => {
      const diff = parseISO(b.date).getTime() - parseISO(a.date).getTime();
      return diff === 0 ? (b.createdAt || 0) - (a.createdAt || 0) : diff;
    });
  }, [filteredExpenses]);

  const displayExpenses = sortedFilteredExpenses;
  const totalValue = displayExpenses.reduce((sum, e) => e.type === 'income' ? sum + e.amount : sum - e.amount, 0);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    setSelectedIds(new Set());
  };

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === displayExpenses.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(displayExpenses.map(e => e.id)));
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.size === 0) return;
    
    // In a real app, you might want a confirmation dialog here
    await deleteExpenses(Array.from(selectedIds));
    setSelectedIds(new Set());
    setIsSelectionMode(false);
  };

  return (
    <div className="px-6 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-extrabold text-charcoal">All Expenses</h2>
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleSelectionMode} 
            className={cn(
              "text-sm font-bold px-3 py-1.5 rounded-full transition-colors",
              isSelectionMode ? "bg-charcoal text-white" : "bg-off-white text-charcoal"
            )}
          >
            {isSelectionMode ? 'Cancel' : 'Select'}
          </button>
          <button onClick={handleRefresh} className="text-gray-green hover:text-charcoal transition-colors">
            <RefreshCw size={20} className={isRefreshing ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Top Bar Summary */}
      <div className="flex items-center justify-between bg-[#2d2d2d] text-white px-4 py-3 rounded-xl mb-6 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-white/20"></div>
          <span className="text-sm font-medium">Transactions: {displayExpenses.length}</span>
        </div>
        <div className="text-sm font-bold">
          Total: <span className={totalValue >= 0 ? "text-[#10b981]" : "text-vibrant-red"}>
            {totalValue >= 0 ? '' : '-'}₹{Math.abs(totalValue).toFixed(2)}
          </span>
        </div>
      </div>
      
      <div className="flex gap-3 mb-6">
        <div className="flex-1 bg-white rounded-2xl px-4 py-3 flex items-center gap-3 shadow-sm border border-gray-green/10">
          <Search size={18} className="text-gray-green" />
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expenses..." 
            className="bg-transparent border-none outline-none w-full text-charcoal placeholder:text-gray-green/70 font-medium"
          />
        </div>
        <button 
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            "rounded-2xl p-3 shadow-sm border transition-colors",
            showFilters || selectedCategory || startDate || endDate ? "bg-charcoal text-white border-charcoal" : "bg-white border-gray-green/10 text-charcoal"
          )}
        >
          <Filter size={20} />
        </button>
      </div>

      {showFilters && (
        <div className="mb-6 space-y-4 animate-in fade-in slide-in-from-top-2 bg-white p-4 rounded-[24px] shadow-sm border border-gray-green/10">
          <div>
            <p className="text-xs font-bold tracking-widest text-gray-green uppercase mb-2">Category</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-bold transition-colors border",
                  selectedCategory === null ? "bg-vibrant-red text-white border-vibrant-red" : "bg-off-white text-charcoal border-transparent"
                )}
              >
                All
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-bold transition-colors border",
                    selectedCategory === cat ? "bg-vibrant-red text-white border-vibrant-red" : "bg-off-white text-charcoal border-transparent"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <p className="text-xs font-bold tracking-widest text-gray-green uppercase mb-2">Date Range</p>
            <div className="flex items-center gap-2">
              <input 
                type="date" 
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="flex-1 bg-off-white rounded-xl px-3 py-2 text-sm text-charcoal font-medium border-none outline-none"
              />
              <span className="text-gray-green font-bold">to</span>
              <input 
                type="date" 
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="flex-1 bg-off-white rounded-xl px-3 py-2 text-sm text-charcoal font-medium border-none outline-none"
              />
            </div>
            {(startDate || endDate) && (
              <button 
                onClick={() => { setStartDate(''); setEndDate(''); }}
                className="mt-2 text-xs font-bold text-vibrant-red"
              >
                Clear Dates
              </button>
            )}
          </div>
        </div>
      )}

      {isSelectionMode && displayExpenses.length > 0 && (
        <div className="flex items-center justify-between mb-4 bg-off-white p-3 rounded-xl animate-in fade-in">
          <button 
            onClick={toggleSelectAll}
            className="flex items-center gap-2 text-sm font-bold text-charcoal"
          >
            {selectedIds.size === displayExpenses.length ? (
              <CheckSquare size={18} className="text-vibrant-red" />
            ) : (
              <Square size={18} className="text-gray-green" />
            )}
            Select All
          </button>
          
          {selectedIds.size > 0 && (
            <button 
              onClick={handleDeleteSelected}
              className="flex items-center gap-2 text-sm font-bold bg-vibrant-red text-white px-3 py-1.5 rounded-lg shadow-sm hover:bg-vibrant-red/90 transition-colors"
            >
              <Trash2 size={16} />
              Delete ({selectedIds.size})
            </button>
          )}
        </div>
      )}

      <div className="space-y-2">
        {displayExpenses.length === 0 ? (
          <div className="text-center py-10 text-gray-green font-medium">No expenses found.</div>
        ) : (
          displayExpenses.map((expense) => (
            <div 
              key={expense.id} 
              className={cn(
                "bg-white rounded-[16px] p-3 flex items-center justify-between shadow-sm border transition-colors",
                isSelectionMode && selectedIds.has(expense.id) ? "border-vibrant-red bg-vibrant-red/5" : "border-gray-green/10",
                isSelectionMode ? "cursor-pointer" : ""
              )}
              onClick={() => isSelectionMode && toggleSelection(expense.id)}
            >
              <div className="flex items-center gap-3">
                {isSelectionMode && (
                  <div className="mr-1">
                    {selectedIds.has(expense.id) ? (
                      <CheckSquare size={20} className="text-vibrant-red" />
                    ) : (
                      <Square size={20} className="text-gray-green" />
                    )}
                  </div>
                )}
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
                {!isSelectionMode && (
                  <button onClick={(e) => { e.stopPropagation(); setEditingExpense(expense); }} className="p-1.5 text-gray-green hover:text-charcoal transition-colors bg-off-white rounded-full">
                    <Edit2 size={12} />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <EditExpenseModal expense={editingExpense} onClose={() => setEditingExpense(null)} />
    </div>
  );
}
