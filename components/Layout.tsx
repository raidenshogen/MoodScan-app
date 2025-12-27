
import React from 'react';
import { NavLink } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex flex-col h-screen max-w-screen-xl mx-auto">
      <main className="flex-1 overflow-y-auto pb-24 p-4 md:p-8">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 px-6 py-4 flex justify-around items-center z-40 md:relative md:border-t-0 md:bg-transparent md:mb-4">
        <NavLink 
          to="/" 
          className={({ isActive }) => `flex flex-col items-center space-y-1 transition-colors ${isActive ? 'text-blue-600' : 'text-gray-400'}`}
        >
          <i className="fas fa-home text-xl"></i>
          <span className="text-[10px] font-bold uppercase tracking-wider">Home</span>
        </NavLink>

        <NavLink 
          to="/history" 
          className={({ isActive }) => `flex flex-col items-center space-y-1 transition-colors ${isActive ? 'text-blue-600' : 'text-gray-400'}`}
        >
          <i className="fas fa-chart-bar text-xl"></i>
          <span className="text-[10px] font-bold uppercase tracking-wider">Historique</span>
        </NavLink>

        <NavLink 
          to="/profile" 
          className={({ isActive }) => `flex flex-col items-center space-y-1 transition-colors ${isActive ? 'text-blue-600' : 'text-gray-400'}`}
        >
          <i className="fas fa-user text-xl"></i>
          <span className="text-[10px] font-bold uppercase tracking-wider">Profil</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default Layout;
