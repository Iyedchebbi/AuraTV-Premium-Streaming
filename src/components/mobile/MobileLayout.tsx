import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Tv, Heart, Search } from 'lucide-react';
import { motion } from 'framer-motion';

interface MobileLayoutProps {
  children: ReactNode;
}

export default function MobileLayout({ children }: MobileLayoutProps) {
  const location = useLocation();
  const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/categories', icon: Tv, label: 'Categories' },
    { to: '/favorites', icon: Heart, label: 'Favorites' },
    { to: '/search', icon: Search, label: 'Search' },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-blue-500/30">
      {/* Background Aura */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute top-[20%] -right-[10%] w-[30%] h-[30%] bg-cyan-600/5 blur-[100px] rounded-full" />
      </div>

      <header className="glass-dark sticky top-0 z-40 border-b border-white/5">
        <div className="max-w-md mx-auto px-6 py-4 flex items-center justify-between">
          <motion.h1 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-bold tracking-tighter"
          >
            Aura<span className="text-blue-500">TV</span>
          </motion.h1>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-400 p-[2px]">
            <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-[10px] font-bold">
              TV
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-4 pb-24 relative z-10">
        {children}
      </main>

      <nav className="fixed bottom-6 left-4 right-4 z-50">
        <div className="max-w-md mx-auto glass-dark rounded-3xl p-2 flex justify-around items-center shadow-2xl shadow-blue-900/20 border border-white/10">
          {navItems.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className="relative flex flex-col items-center py-2 px-6 transition-colors duration-300"
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 bg-blue-600/20 rounded-2xl"
                    transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }}
                  />
                )}
                <item.icon 
                  className={`w-5 h-5 relative z-10 transition-all duration-300 ${
                    isActive ? 'text-blue-400 scale-110' : 'text-gray-500 hover:text-gray-300'
                  }`} 
                />
                <span className={`text-[10px] mt-1 font-medium relative z-10 transition-colors duration-300 ${
                  isActive ? 'text-blue-400' : 'text-gray-500'
                }`}>
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
