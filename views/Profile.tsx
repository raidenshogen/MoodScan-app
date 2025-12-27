
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { User, UserPreferences } from '../types';
import { DatabaseService } from '../services/dbService';

interface ProfileProps {
  user: User;
  prefs: UserPreferences;
  onLogout: () => void;
  onToggleTheme: () => void;
}

const Profile: React.FC<ProfileProps> = ({ user, prefs, onLogout, onToggleTheme }) => {
  const [dbStatus, setDbStatus] = useState<boolean>(true);

  useEffect(() => {
    setDbStatus(DatabaseService.checkConnectionStatus());
  }, []);

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <header className="text-center pt-8">
          <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white dark:border-slate-800 shadow-xl relative">
            <span className="text-5xl">🙂</span>
            <div className={`absolute bottom-0 right-0 w-6 h-6 rounded-full border-4 border-white dark:border-slate-800 ${dbStatus ? 'bg-green-500' : 'bg-red-500'}`}></div>
          </div>
          <h1 className="text-2xl font-bold break-all px-4">{user.email}</h1>
          <p className="text-gray-500 text-sm mt-1">
            Membre depuis : {new Date(user.createdAt).toLocaleDateString()}
          </p>
        </header>

        <section className="space-y-4">
          <h3 className="font-bold text-lg px-2">Statut Système</h3>
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-gray-100 dark:border-slate-700 space-y-4">
             <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <i className={`fas fa-cloud ${dbStatus ? 'text-green-500' : 'text-red-500'}`}></i>
                  <span className="font-semibold">Cloud Database</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${dbStatus ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {dbStatus ? 'Supabase Connecté' : 'Erreur Connexion'}
                </span>
             </div>
             <p className="text-[11px] text-gray-500 italic">
               Vos analyses et préférences sont synchronisées sur le cloud Supabase pour un accès multi-appareils sécurisé.
             </p>
          </div>

          <h3 className="font-bold text-lg px-2">Paramètres</h3>
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-gray-100 dark:border-slate-700 overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-slate-700">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <i className={`fas ${prefs.theme === 'dark' ? 'fa-moon' : 'fa-sun'}`}></i>
                </div>
                <span className="font-semibold">Mode Sombre</span>
              </div>
              <button 
                onClick={onToggleTheme}
                className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${prefs.theme === 'dark' ? 'bg-blue-600' : 'bg-gray-200'}`}
              >
                <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${prefs.theme === 'dark' ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </button>
            </div>
          </div>

          <button 
            onClick={onLogout}
            className="w-full bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 py-5 rounded-3xl font-bold flex items-center justify-center space-x-2 active:scale-95 transition-all"
          >
            <i className="fas fa-sign-out-alt"></i>
            <span>Se déconnecter</span>
          </button>
        </section>
      </div>
    </Layout>
  );
};

export default Profile;
