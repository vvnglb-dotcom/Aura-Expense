import { Home, PieChart, Target, Sparkles, Plus, CalendarDays } from 'lucide-react';
import { cn } from '../lib/utils';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onAddClick: () => void;
}

export function BottomNav({ activeTab, setActiveTab, onAddClick }: BottomNavProps) {
  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'summary', icon: CalendarDays, label: 'Summary' },
    { id: 'expenses', icon: PieChart, label: 'Expenses' },
    { id: 'insights', icon: Sparkles, label: 'Insights' },
    { id: 'budgets', icon: Target, label: 'Budgets' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-6 px-4 pointer-events-none">
      <div className="bg-white/90 backdrop-blur-md shadow-lg rounded-[32px] px-6 py-4 flex items-center justify-between w-full max-w-md pointer-events-auto relative border border-gray-green/10">
        
        {/* Floating Action Button */}
        <button 
          onClick={onAddClick}
          className="absolute -top-6 left-1/2 -translate-x-1/2 w-14 h-14 bg-vibrant-red rounded-full flex items-center justify-center shadow-lg shadow-vibrant-red/30 text-white hover:scale-105 active:scale-95 transition-transform"
        >
          <Plus size={28} strokeWidth={2.5} />
        </button>

        <div className="flex w-full justify-between items-center">
          {navItems.slice(0, 2).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex flex-col items-center justify-center w-10 transition-colors",
                activeTab === item.id ? "text-charcoal" : "text-gray-green hover:text-charcoal/70"
              )}
            >
              <item.icon size={22} strokeWidth={activeTab === item.id ? 2.5 : 2} />
            </button>
          ))}
          
          <div className="w-14 shrink-0"></div> {/* Spacer for FAB */}

          {navItems.slice(2, 5).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex flex-col items-center justify-center w-10 transition-colors",
                activeTab === item.id ? "text-charcoal" : "text-gray-green hover:text-charcoal/70"
              )}
            >
              <item.icon size={22} strokeWidth={activeTab === item.id ? 2.5 : 2} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
