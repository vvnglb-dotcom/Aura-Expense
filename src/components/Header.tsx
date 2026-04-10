import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { EditProfileModal } from './EditProfileModal';
import { Edit2, Users } from 'lucide-react';

export function Header() {
  const { user } = useAppContext();
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [liveUsers, setLiveUsers] = useState(1);

  // Mock live users counter for demonstration
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveUsers(prev => Math.max(1, prev + Math.floor(Math.random() * 3) - 1));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <header className="flex items-center justify-between px-6 py-8">
        <div 
          className="cursor-pointer group flex items-center gap-2" 
          onClick={() => setIsEditProfileOpen(true)}
        >
          <div>
            <p className="text-[10px] font-bold tracking-widest text-gray-green uppercase mb-1">Good Morning</p>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-charcoal">{user.name}</h1>
              <Edit2 size={14} className="text-gray-green opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full shadow-sm border border-gray-green/10" title="Live Users (Mock Data)">
            <div className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse"></div>
            <Users size={12} className="text-gray-green" />
            <span className="text-[10px] font-bold text-charcoal">{liveUsers}</span>
          </div>

          <div className="relative cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setIsEditProfileOpen(true)}>
            <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center overflow-hidden border border-gray-green/20">
              <img src={user.avatarUrl} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-vibrant-red rounded-full border-2 border-off-white"></div>
          </div>
        </div>
      </header>
      <EditProfileModal isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)} />
    </>
  );
}
