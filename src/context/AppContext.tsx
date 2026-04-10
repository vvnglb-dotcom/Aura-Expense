import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Expense, Budget } from '../types';
import { mockExpenses, mockBudgets } from '../data/mockData';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { collection, doc, setDoc, onSnapshot, writeBatch } from 'firebase/firestore';

interface UserProfile {
  name: string;
  avatarUrl: string;
}

interface AppContextType {
  user: UserProfile;
  updateUser: (user: UserProfile) => void;
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  addExpenses: (expenses: Omit<Expense, 'id'>[]) => void;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  deleteExpenses: (ids: string[]) => Promise<void>;
  budgets: Budget[];
  addBudget: (budget: Budget) => void;
  globalBudget: number;
  updateGlobalBudget: (amount: number) => void;
  storageMode: 'local' | 'cloud';
  setStorageMode: (mode: 'local' | 'cloud') => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'expense_manager_data';

export function AppProvider({ children }: { children: ReactNode }) {
  const [storageMode, setStorageMode] = useState<'local' | 'cloud'>(() => {
    return (localStorage.getItem('expense_manager_storage_mode') as 'local' | 'cloud') || 'local';
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('expense_manager_theme') as 'light' | 'dark') || 'light';
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [firebaseUserId, setFirebaseUserId] = useState<string | null>(null);

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved).user;
    return { name: 'Alex', avatarUrl: 'https://picsum.photos/seed/alex/100/100' };
  });

  const [expenses, setExpenses] = useState<Expense[]>(mockExpenses);
  const [budgets, setBudgets] = useState<Budget[]>(mockBudgets);
  const [globalBudget, setGlobalBudget] = useState<number>(5000);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Apply theme to document
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('expense_manager_theme', theme);
  }, [theme]);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setIsAuthenticated(true);
        setFirebaseUserId(firebaseUser.uid);
        setUser({
          name: firebaseUser.displayName || 'User',
          avatarUrl: firebaseUser.photoURL || 'https://picsum.photos/seed/user/100/100'
        });
      } else {
        setIsAuthenticated(false);
        setFirebaseUserId(null);
        if (storageMode === 'cloud') {
          setStorageMode('local'); // Fallback if logged out
        }
      }
    });
    return () => unsubscribe();
  }, [storageMode]);

  // Load initial data based on mode
  useEffect(() => {
    if (storageMode === 'local') {
      // Load from Backend API
      fetch('/api/data')
        .then(res => res.json())
        .then(data => {
          if (data.expenses && data.expenses.length > 0) {
            setExpenses(data.expenses.map((e: any) => ({
              id: e.ID || e.id,
              date: e.Date || e.date || new Date().toISOString(),
              category: e.Category || e.category,
              amount: Number(e.Amount ?? e.amount) || 0,
              type: e.Type || e.type || 'expense',
              notes: e.Notes || e.notes || '',
              isRecurring: e.Recurring === 'Yes' || e.isRecurring === true,
              createdAt: e.CreatedAt || e.createdAt || Date.now()
            })));
          } else {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
              const parsed = JSON.parse(saved);
              setExpenses(parsed.expenses?.map((e: any) => ({ ...e, amount: Number(e.amount) || 0 })) || []);
            }
          }
          
          if (data.budgets && data.budgets.length > 0) {
            setBudgets(data.budgets.map((b: any) => ({
              category: b.Category || b.category,
              limit: Number(b.Limit ?? b.limit) || 0,
              spent: Number(b.Spent ?? b.spent) || 0
            })));
          } else {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
              const parsed = JSON.parse(saved);
              setBudgets(parsed.budgets?.map((b: any) => ({ ...b, limit: Number(b.limit) || 0, spent: Number(b.spent) || 0 })) || []);
            }
          }
          
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) setGlobalBudget(Number(JSON.parse(saved).globalBudget) || 5000);
          
          setIsDataLoaded(true);
        })
        .catch(err => {
          console.error('Failed to load local data:', err);
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) {
            const parsed = JSON.parse(saved);
            setExpenses(parsed.expenses?.map((e: any) => ({ ...e, amount: Number(e.amount) || 0 })) || []);
            setBudgets(parsed.budgets?.map((b: any) => ({ ...b, limit: Number(b.limit) || 0, spent: Number(b.spent) || 0 })) || []);
            setGlobalBudget(Number(parsed.globalBudget) || 5000);
          }
          setIsDataLoaded(true);
        });
    } else if (storageMode === 'cloud' && firebaseUserId) {
      // Load from Firebase
      const unsubscribeExpenses = onSnapshot(collection(db, `users/${firebaseUserId}/expenses`), (snapshot) => {
        const cloudExpenses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
        setExpenses(cloudExpenses);
      });
      
      const unsubscribeBudgets = onSnapshot(collection(db, `users/${firebaseUserId}/budgets`), (snapshot) => {
        const cloudBudgets = snapshot.docs.map(doc => ({ category: doc.id, ...doc.data() } as Budget));
        setBudgets(cloudBudgets);
      });

      const unsubscribeSettings = onSnapshot(doc(db, `users/${firebaseUserId}/settings/global`), (doc) => {
        if (doc.exists() && doc.data().globalBudget) {
          setGlobalBudget(doc.data().globalBudget);
        }
      });

      setIsDataLoaded(true);

      return () => {
        unsubscribeExpenses();
        unsubscribeBudgets();
        unsubscribeSettings();
      };
    }
  }, [storageMode, firebaseUserId]);

  // Save data when it changes
  useEffect(() => {
    if (!isDataLoaded) return;

    // Always save to LocalStorage as backup
    const dataToSave = { user, expenses, budgets, globalBudget };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    localStorage.setItem('expense_manager_storage_mode', storageMode);

    if (storageMode === 'local') {
      // Sync to backend Excel
      fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expenses, budgets })
      }).catch(err => console.error('Failed to sync to Excel:', err));
    } else if (storageMode === 'cloud' && firebaseUserId) {
      // Sync to Firebase (handled individually in add/update functions, but we can sync global settings here)
      setDoc(doc(db, `users/${firebaseUserId}/settings/global`), { globalBudget }, { merge: true });
    }
  }, [user, expenses, budgets, globalBudget, storageMode, isDataLoaded, firebaseUserId]);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      setStorageMode('cloud');
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        console.log('User closed the login popup.');
      } else {
        console.error('Login failed:', error);
      }
    }
  };

  const logout = async () => {
    await signOut(auth);
    setStorageMode('local');
  };

  const updateUser = (newUser: UserProfile) => setUser(newUser);
  const updateGlobalBudget = (amount: number) => setGlobalBudget(amount);
  
  const addExpense = async (expense: Omit<Expense, 'id'>) => {
    const newExpense = { ...expense, id: Math.random().toString(36).substr(2, 9), createdAt: Date.now() };
    
    if (storageMode === 'cloud' && firebaseUserId) {
      await setDoc(doc(db, `users/${firebaseUserId}/expenses/${newExpense.id}`), newExpense);
      
      const budget = budgets.find(b => b.category === expense.category);
      if (budget) {
        await setDoc(doc(db, `users/${firebaseUserId}/budgets/${budget.category}`), {
          limit: budget.limit,
          spent: budget.spent + expense.amount
        });
      }
    } else {
      setExpenses(prev => [newExpense, ...prev]);
      setBudgets(prev => prev.map(b => 
        b.category === expense.category 
          ? { ...b, spent: b.spent + expense.amount }
          : b
      ));
    }
  };

  const addExpenses = async (newExpenses: Omit<Expense, 'id'>[]) => {
    const expensesWithIds = newExpenses.map(e => ({ ...e, id: Math.random().toString(36).substr(2, 9), createdAt: Date.now() }));
    
    if (storageMode === 'cloud' && firebaseUserId) {
      const batch = writeBatch(db);
      expensesWithIds.forEach(exp => {
        const expRef = doc(db, `users/${firebaseUserId}/expenses/${exp.id}`);
        batch.set(expRef, exp);
      });
      
      const newBudgets = [...budgets];
      expensesWithIds.forEach(exp => {
        const bIdx = newBudgets.findIndex(b => b.category === exp.category);
        if (bIdx >= 0) {
          newBudgets[bIdx] = { ...newBudgets[bIdx], spent: newBudgets[bIdx].spent + exp.amount };
          const budgetRef = doc(db, `users/${firebaseUserId}/budgets/${newBudgets[bIdx].category}`);
          batch.set(budgetRef, { limit: newBudgets[bIdx].limit, spent: newBudgets[bIdx].spent });
        }
      });
      await batch.commit();
    } else {
      setExpenses(prev => [...expensesWithIds, ...prev]);
      setBudgets(prev => {
        const newBudgets = [...prev];
        expensesWithIds.forEach(exp => {
          const bIdx = newBudgets.findIndex(b => b.category === exp.category);
          if (bIdx >= 0) {
            newBudgets[bIdx] = { ...newBudgets[bIdx], spent: newBudgets[bIdx].spent + exp.amount };
          }
        });
        return newBudgets;
      });
    }
  };

  const updateExpense = async (id: string, updatedExpense: Partial<Expense>) => {
    if (storageMode === 'cloud' && firebaseUserId) {
      const oldExpense = expenses.find(e => e.id === id);
      if (oldExpense) {
        await setDoc(doc(db, `users/${firebaseUserId}/expenses/${id}`), updatedExpense, { merge: true });
        
        if (updatedExpense.amount !== undefined && updatedExpense.amount !== oldExpense.amount) {
          const diff = updatedExpense.amount - oldExpense.amount;
          const budget = budgets.find(b => b.category === oldExpense.category);
          if (budget) {
            await setDoc(doc(db, `users/${firebaseUserId}/budgets/${budget.category}`), {
              limit: budget.limit,
              spent: budget.spent + diff
            }, { merge: true });
          }
        }
      }
    } else {
      setExpenses(prev => {
        const oldExpense = prev.find(e => e.id === id);
        if (!oldExpense) return prev;

        if (updatedExpense.amount !== undefined && updatedExpense.amount !== oldExpense.amount) {
          const diff = updatedExpense.amount - oldExpense.amount;
          setBudgets(bPrev => bPrev.map(b => 
            b.category === oldExpense.category 
              ? { ...b, spent: b.spent + diff }
              : b
          ));
        }

        return prev.map(e => e.id === id ? { ...e, ...updatedExpense } : e);
      });
    }
  };

  const deleteExpenses = async (ids: string[]) => {
    const expensesToDelete = expenses.filter(e => ids.includes(e.id));
    
    if (storageMode === 'cloud' && firebaseUserId) {
      const { deleteDoc } = await import('firebase/firestore');
      const batch = writeBatch(db);
      
      expensesToDelete.forEach(exp => {
        const expRef = doc(db, `users/${firebaseUserId}/expenses/${exp.id}`);
        batch.delete(expRef);
      });
      
      const newBudgets = [...budgets];
      expensesToDelete.forEach(exp => {
        const bIdx = newBudgets.findIndex(b => b.category === exp.category);
        if (bIdx >= 0) {
          newBudgets[bIdx] = { ...newBudgets[bIdx], spent: newBudgets[bIdx].spent - exp.amount };
          const budgetRef = doc(db, `users/${firebaseUserId}/budgets/${newBudgets[bIdx].category}`);
          batch.set(budgetRef, { limit: newBudgets[bIdx].limit, spent: newBudgets[bIdx].spent });
        }
      });
      
      await batch.commit();
    } else {
      setExpenses(prev => prev.filter(e => !ids.includes(e.id)));
      setBudgets(prev => {
        const newBudgets = [...prev];
        expensesToDelete.forEach(exp => {
          const bIdx = newBudgets.findIndex(b => b.category === exp.category);
          if (bIdx >= 0) {
            newBudgets[bIdx] = { ...newBudgets[bIdx], spent: newBudgets[bIdx].spent - exp.amount };
          }
        });
        return newBudgets;
      });
    }
  };
  
  const addBudget = async (budget: Budget) => {
    if (storageMode === 'cloud' && firebaseUserId) {
      await setDoc(doc(db, `users/${firebaseUserId}/budgets/${budget.category}`), {
        limit: budget.limit,
        spent: budget.spent
      });
    } else {
      setBudgets(prev => {
        const existing = prev.find(b => b.category === budget.category);
        if (existing) {
          return prev.map(b => b.category === budget.category ? { ...b, limit: budget.limit } : b);
        }
        return [...prev, budget];
      });
    }
  };

  return (
    <AppContext.Provider value={{ 
      user, updateUser, expenses, addExpense, addExpenses, updateExpense, deleteExpenses,
      budgets, addBudget, globalBudget, updateGlobalBudget,
      storageMode, setStorageMode, theme, setTheme, isAuthenticated, login, logout
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
