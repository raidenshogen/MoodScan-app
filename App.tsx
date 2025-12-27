
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthState, User, UserPreferences } from './types';
import { DatabaseService } from './services/dbService';

// Views
import SplashScreen from './views/SplashScreen';
import Login from './views/Login';
import Register from './views/Register';
import Home from './views/Home';
import History from './views/History';
import Profile from './views/Profile';
import ResultPage from './views/ResultPage';

const App: React.FC = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    preferences: { theme: 'light' }
  });
  const [isInitializing, setIsInitializing] = useState(true);

  // Appliquer le thème au document HTML
  const applyTheme = useCallback((theme: 'dark' | 'light') => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      await DatabaseService.initDb();

      const savedUser = localStorage.getItem('emo_current_user');
      let finalTheme: 'dark' | 'light' = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

      if (savedUser) {
        try {
          const localUser = JSON.parse(savedUser);
          const remoteUser = await DatabaseService.getUser(localUser.email);
          if (remoteUser) {
            const prefs = await DatabaseService.getPreferences(remoteUser.id);
            finalTheme = prefs.theme;
            setAuthState({ user: remoteUser, isAuthenticated: true, preferences: prefs });
          } else {
            localStorage.removeItem('emo_current_user');
          }
        } catch (e) {
          console.error("Session sync error", e);
        }
      }
      
      applyTheme(finalTheme);
      setTimeout(() => setIsInitializing(false), 2000);
    };

    bootstrap();

    // Ecouteur pour les changements de thème système
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      // On ne change automatiquement que si l'utilisateur n'est pas connecté 
      // ou s'il n'a pas encore défini de préférence manuelle (optionnel, ici on suit le système par défaut)
      if (!localStorage.getItem('theme_manually_set')) {
        const newTheme = e.matches ? 'dark' : 'light';
        applyTheme(newTheme);
        setAuthState(prev => ({ ...prev, preferences: { theme: newTheme } }));
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [applyTheme]);

  const login = async (email: string, password?: string) => {
    let user;
    if (password) {
      user = await DatabaseService.verifyUser(email, password);
    } else {
      user = await DatabaseService.getUser(email);
    }

    if (user) {
      const prefs = await DatabaseService.getPreferences(user.id);
      setAuthState({ user, isAuthenticated: true, preferences: prefs });
      applyTheme(prefs.theme);
      localStorage.setItem('emo_current_user', JSON.stringify(user));
      return true;
    }
    return false;
  };

  const logout = () => {
    setAuthState({ user: null, isAuthenticated: false, preferences: { theme: 'light' } });
    localStorage.removeItem('emo_current_user');
    // Revenir au thème système au logout
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    applyTheme(systemTheme);
  };

  const toggleTheme = async () => {
    if (!authState.user) return;
    const newTheme = authState.preferences.theme === 'light' ? 'dark' : 'light';
    const newPrefs = { theme: newTheme as 'light' | 'dark' };
    
    applyTheme(newTheme);
    localStorage.setItem('theme_manually_set', 'true');
    
    setAuthState(prev => ({ ...prev, preferences: newPrefs }));
    await DatabaseService.updatePreferences(authState.user.id, newPrefs);
  };

  if (isInitializing) return <SplashScreen />;

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-900 text-slate-900 dark:text-white transition-colors duration-500">
      <HashRouter>
        <Routes>
          <Route path="/login" element={!authState.isAuthenticated ? <Login onLogin={login} /> : <Navigate to="/" />} />
          <Route path="/register" element={!authState.isAuthenticated ? <Register onLogin={login} /> : <Navigate to="/" />} />
          
          <Route path="/" element={authState.isAuthenticated ? <Home user={authState.user!} /> : <Navigate to="/login" />} />
          <Route path="/history" element={authState.isAuthenticated ? <History user={authState.user!} /> : <Navigate to="/login" />} />
          <Route path="/profile" element={authState.isAuthenticated ? <Profile user={authState.user!} prefs={authState.preferences} onLogout={logout} onToggleTheme={toggleTheme} /> : <Navigate to="/login" />} />
          <Route path="/result" element={authState.isAuthenticated ? <ResultPage /> : <Navigate to="/login" />} />
        </Routes>
      </HashRouter>
    </div>
  );
};

export default App;
