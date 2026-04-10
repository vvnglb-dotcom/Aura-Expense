import { useState } from 'react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { Dashboard } from './components/Dashboard';
import { ExpensesList } from './components/ExpensesList';
import { Insights } from './components/Insights';
import { Budgets } from './components/Budgets';
import { Summary } from './components/Summary';
import { AddExpenseModal } from './components/AddExpenseModal';
import { AppProvider } from './context/AppContext';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  return (
    <AppProvider>
      <div className="min-h-screen bg-off-white max-w-md mx-auto relative shadow-2xl overflow-hidden flex flex-col">
        <Header />
        
        <main className="flex-1 overflow-y-auto no-scrollbar">
          {activeTab === 'home' && <Dashboard />}
          {activeTab === 'summary' && <Summary />}
          {activeTab === 'expenses' && <ExpensesList />}
          {activeTab === 'insights' && <Insights />}
          {activeTab === 'budgets' && <Budgets />}
        </main>

        <BottomNav 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          onAddClick={() => setIsAddModalOpen(true)} 
        />

        <AddExpenseModal 
          isOpen={isAddModalOpen} 
          onClose={() => setIsAddModalOpen(false)} 
        />
      </div>
    </AppProvider>
  );
}
