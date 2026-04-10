import { useState } from 'react';
import { X, Cloud, HardDrive, LogOut, LogIn, Sun, Moon } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { cn } from '../lib/utils';

export function EditProfileModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { user, updateUser, storageMode, setStorageMode, theme, setTheme, isAuthenticated, login, logout } = useAppContext();
  const [name, setName] = useState(user.name);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);

  if (!isOpen) return null;

  const handleSave = () => {
    updateUser({ name, avatarUrl });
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
        <h2 className="text-2xl font-extrabold text-charcoal mb-6">Settings</h2>
        <div className="space-y-6">
          
          {/* Theme Toggle */}
          <div>
            <label className="text-xs font-bold tracking-widest text-gray-green uppercase mb-3 block">Appearance</label>
            <div className="flex bg-off-white rounded-2xl p-1">
              <button
                onClick={() => setTheme('light')}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all",
                  theme === 'light' ? "bg-white text-charcoal shadow-sm" : "text-gray-green hover:text-charcoal"
                )}
              >
                <Sun size={16} />
                Light
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all",
                  theme === 'dark' ? "bg-white text-charcoal shadow-sm" : "text-gray-green hover:text-charcoal"
                )}
              >
                <Moon size={16} />
                Dark
              </button>
            </div>
          </div>

          {/* Storage Mode Toggle */}
          <div>
            <label className="text-xs font-bold tracking-widest text-gray-green uppercase mb-3 block">Storage Mode</label>
            <div className="flex bg-off-white rounded-2xl p-1">
              <button
                onClick={() => setStorageMode('local')}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all",
                  storageMode === 'local' ? "bg-white text-charcoal shadow-sm" : "text-gray-green hover:text-charcoal"
                )}
              >
                <HardDrive size={16} />
                Local (Excel)
              </button>
              <button
                onClick={async () => {
                  if (!isAuthenticated) {
                    await login();
                  } else {
                    setStorageMode('cloud');
                  }
                }}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all",
                  storageMode === 'cloud' ? "bg-white text-charcoal shadow-sm" : "text-gray-green hover:text-charcoal"
                )}
              >
                <Cloud size={16} />
                Cloud (Firebase)
              </button>
            </div>
          </div>

          {/* Profile Fields */}
          <div>
            <label className="text-xs font-bold tracking-widest text-gray-green uppercase mb-3 block">Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-off-white rounded-2xl px-4 py-4 text-charcoal font-medium border-none outline-none" />
          </div>
          <div>
            <label className="text-xs font-bold tracking-widest text-gray-green uppercase mb-3 block">Avatar URL</label>
            <input type="text" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} className="w-full bg-off-white rounded-2xl px-4 py-4 text-charcoal font-medium border-none outline-none" />
          </div>

          <div className="pt-2">
            <button onClick={handleSave} className="w-full bg-charcoal text-white font-bold text-lg py-4 rounded-2xl shadow-lg hover:bg-charcoal/90 transition-colors active:scale-[0.98] mb-3">
              Save Changes
            </button>
            
            {isAuthenticated && (
              <button onClick={logout} className="w-full flex items-center justify-center gap-2 bg-vibrant-red/10 text-vibrant-red font-bold text-sm py-3 rounded-2xl hover:bg-vibrant-red/20 transition-colors">
                <LogOut size={16} />
                Log Out
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
