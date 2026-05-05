/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User 
} from 'firebase/auth';
import { 
  LayoutDashboard, 
  UserPlus, 
  Users, 
  LogOut, 
  LogIn,
  HeartPulse,
  Menu,
  X,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from './lib/firebase.ts';
import RegistrationForm from './components/RegistrationForm.tsx';
import ChildList from './components/ChildList.tsx';
import AdminDashboard from './components/AdminDashboard.tsx';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const BionaturalLogo = ({ className }: { className?: string }) => (
  <div className={cn("flex items-center gap-3 px-4 py-3 bg-green-50 rounded-2xl border border-green-100/50 shadow-sm transition-transform active:scale-95", className)}>
    <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white shadow-lg ring-2 ring-white">
      <HeartPulse size={20} />
    </div>
    <div className="flex flex-col">
      <span className="text-[12px] font-black text-green-800 leading-none tracking-tight">BIONATURAL</span>
      <span className="text-[9px] font-bold text-green-600 leading-none mt-1">LIFESTYLE & WELLNESS</span>
    </div>
  </div>
);

const HealthyNationLogo = ({ className }: { className?: string }) => (
  <div className={cn("flex items-center gap-3 px-4 py-3 bg-blue-50 rounded-2xl border border-blue-100/50 shadow-sm transition-transform active:scale-95", className)}>
    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg ring-2 ring-white">
      <Users size={20} />
    </div>
    <div className="flex flex-col">
      <span className="text-[12px] font-black text-blue-800 leading-none tracking-tight">HEALTHY NATION</span>
      <span className="text-[9px] font-bold text-blue-600 leading-none mt-1">BANGLADESH</span>
    </div>
  </div>
);

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'register' | 'list'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = () => signOut(auth);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F8FAFC]">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-blue-600"
        >
          <HeartPulse size={64} className="drop-shadow-xl" />
        </motion.div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'register', label: 'Registration', icon: UserPlus },
    { id: 'list', label: 'Child Records', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row font-sans">
      {/* Mobile Header - High End */}
      <div className="md:hidden bg-white/80 backdrop-blur-lg border-b border-slate-200/60 px-5 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <HeartPulse size={20} />
          </div>
          <span className="font-display font-bold text-lg text-slate-800 tracking-tight">HealthCamp</span>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
          className="p-2.5 rounded-xl bg-slate-50 text-slate-600 active:scale-95 transition-all"
        >
          {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar - Premium Design */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-[60] w-72 bg-white border-r border-slate-200/60 transform transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] md:relative md:translate-x-0 shadow-2xl md:shadow-none flex flex-col h-screen",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-8 hidden md:flex items-center gap-3 shrink-0">
          <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-200 rotate-3">
            <HeartPulse size={24} />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-2xl text-slate-900 leading-none">HealthTrack</h1>
            <p className="text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em] mt-1">Camp Edition</p>
          </div>
        </div>

        <nav className="px-5 space-y-1.5 flex-1 overflow-y-auto pt-4 md:pt-0 pb-32 md:pb-4">
          <div className="md:hidden mt-6 mb-10 px-3">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Navigational Menu</h2>
          </div>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id as any);
                setIsSidebarOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3.5 px-5 py-4 rounded-2xl transition-all duration-300 group",
                activeTab === item.id 
                  ? "nav-active text-white shadow-lg shadow-blue-500/20" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <item.icon size={20} className={cn("transition-transform duration-300", activeTab === item.id ? "scale-110" : "group-hover:scale-110")} />
              <span className="font-semibold">{item.label}</span>
              {activeTab === item.id && (
                <motion.div layoutId="activeNav" className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60" />
              )}
            </button>
          ))}
        </nav>

        <div className="shrink-0 p-6 space-y-6 bg-white border-t border-slate-100 mt-auto">
          {/* User Profile */}
          {user ? (
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-200/50">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative">
                  <img src={user.photoURL || ''} alt="" className="w-11 h-11 rounded-2xl border-2 border-white shadow-md relative z-10" />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full z-20 shadow-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{user.displayName}</p>
                  <p className="text-[10px] font-medium text-slate-400 truncate uppercase tracking-wider">Administrator</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-bold text-red-500 bg-white border border-red-100 hover:bg-red-50 rounded-xl transition-all active:scale-95"
              >
                <LogOut size={14} />
                Secure Sign Out
              </button>
            </div>
          ) : (
            <button 
              onClick={handleLogin}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black transition-all shadow-xl shadow-slate-200 active:scale-95"
            >
              <LogIn size={20} />
              Admin Login
            </button>
          )}

          {/* Organizational Logos */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-col gap-3">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1 pl-1">Authorized By</p>
              <div className="flex flex-col gap-2">
                <HealthyNationLogo className="px-3 py-2 scale-90 origin-left" />
                <BionaturalLogo className="px-3 py-2 scale-90 origin-left" />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 h-screen overflow-y-auto bg-white md:bg-transparent pb-32 md:pb-0">
        <div className="max-w-[1400px] mx-auto p-5 md:p-10 lg:p-14">
          {user && !user.emailVerified && (
            <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3 text-amber-800 shadow-sm animate-in fade-in slide-in-from-top-2">
              <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm">Email Not Verified</p>
                <p className="text-xs opacity-80">Please check your inbox to verify your email. Most database operations are restricted to verified accounts.</p>
              </div>
            </div>
          )}

          {!user && activeTab !== 'register' ? (
            <div className="flex flex-col items-center justify-center h-[70vh] text-center">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-10 rounded-[2.5rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.08)] border border-slate-100 max-w-lg w-full relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-bl-[100px] -mr-10 -mt-10" />
                
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl flex items-center justify-center text-white mx-auto mb-8 shadow-2xl shadow-blue-200 rotate-6 relative z-10">
                  <LayoutDashboard size={40} />
                </div>
                
                <h2 className="text-3xl font-display font-extrabold text-slate-900 mb-4 tracking-tight">Access Management Console</h2>
                <p className="text-slate-500 mb-10 leading-relaxed text-lg">Verify your administrator credentials to manage registrations, health records, and global analytics.</p>
                
                <button 
                  onClick={handleLogin}
                  className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-blue-600 text-white rounded-[1.25rem] font-bold text-lg hover:bg-blue-700 transition-all shadow-2xl shadow-blue-200 active:scale-[0.98] group"
                >
                  <LogIn size={22} className="group-hover:translate-x-1 transition-transform" />
                  Continue with Google
                </button>
              </motion.div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.02, y: -10 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab === 'dashboard' && <AdminDashboard />}
                {activeTab === 'register' && <RegistrationForm onComplete={() => setActiveTab('list')} />}
                {activeTab === 'list' && <ChildList />}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation - High End */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-48px)] max-w-md">
        <div className="bg-slate-900/90 backdrop-blur-xl rounded-[2rem] border border-white/10 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex items-center justify-between">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "flex-1 flex flex-col items-center gap-1 py-2 px-1 rounded-2xl transition-all duration-300",
                activeTab === item.id 
                  ? "bg-white text-slate-900 shadow-xl scale-105" 
                  : "text-slate-400 hover:text-white"
              )}
            >
              <item.icon size={20} className={activeTab === item.id ? "scale-110" : ""} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[55] md:hidden transition-opacity duration-500"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}
