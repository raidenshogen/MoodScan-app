
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface LoginProps {
  onLogin: (email: string, password: string) => Promise<boolean>;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const success = await onLogin(email, password);
      if (success) navigate('/');
      else setError('Identifiants incorrects');
    } catch (err) {
      setError('Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md text-center">
        <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-200">
          <i className="fas fa-face-smile text-3xl text-white"></i>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white mb-2">EmotiScan</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-10 font-medium">Détection émotionnelle intelligente</p>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {error && <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm font-bold border border-red-100">{error}</div>}
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Email</label>
            <div className="relative">
              <i className="fas fa-envelope absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                className="w-full bg-slate-50 dark:bg-slate-800 py-4 pl-14 pr-5 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Mot de passe</label>
            <div className="relative">
              <i className="fas fa-lock absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 dark:bg-slate-800 py-4 pl-14 pr-5 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-bold shadow-xl shadow-blue-200 flex items-center justify-center space-x-3 active:scale-95 transition-all mt-6"
          >
            {loading ? <i className="fas fa-circle-notch animate-spin"></i> : <span>Se connecter</span>}
          </button>
        </form>

        <p className="mt-8 text-sm text-slate-500">
          Pas de compte ? <Link to="/register" className="text-blue-600 font-bold">S'inscrire</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
