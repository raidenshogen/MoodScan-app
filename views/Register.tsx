
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DatabaseService } from '../services/dbService';

interface RegisterProps {
  onLogin: (email: string, password: string) => Promise<boolean>;
}

const Register: React.FC<RegisterProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !confirmPassword) {
      setError('Veuillez remplir tous les champs');
      return;
    }
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (password.length < 6) {
      setError('Le mot de passe doit faire au moins 6 caractères');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const existing = await DatabaseService.getUser(email);
      if (existing) {
        setError('Cet email est déjà utilisé');
        setLoading(false);
        return;
      }

      await DatabaseService.createUser(email, password);
      // Auto-login après création
      await onLogin(email, password);
      navigate('/');
    } catch (err) {
      setError('Erreur lors de la création du compte');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 sm:p-12 relative bg-white dark:bg-slate-900">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-block p-4 bg-green-100 dark:bg-green-900/30 rounded-2xl mb-4">
            <i className="fas fa-user-plus text-green-600 dark:text-green-400 text-3xl"></i>
          </div>
          <h2 className="text-3xl font-bold dark:text-white">Rejoignez-nous</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Analysez vos émotions en toute sécurité</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm border border-red-100 dark:border-red-900/30 flex items-center">
              <i className="fas fa-circle-exclamation mr-2"></i>
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold mb-2 ml-1 dark:text-gray-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 focus:ring-4 focus:ring-green-100 dark:focus:ring-green-900/20 focus:border-green-500 transition-all outline-none dark:text-white"
              placeholder="votre@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 ml-1 dark:text-gray-300">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 focus:ring-4 focus:ring-green-100 dark:focus:ring-green-900/20 focus:border-green-500 transition-all outline-none dark:text-white"
              placeholder="Minimum 6 caractères"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 ml-1 dark:text-gray-300">Confirmer le mot de passe</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 focus:ring-4 focus:ring-green-100 dark:focus:ring-green-900/20 focus:border-green-500 transition-all outline-none dark:text-white"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-green-200 dark:shadow-none active:scale-95 transition-all flex items-center justify-center space-x-2"
          >
            {loading ? (
              <i className="fas fa-circle-notch fa-spin"></i>
            ) : (
              <>
                <span>Créer mon compte</span>
                <i className="fas fa-check"></i>
              </>
            )}
          </button>
        </form>

        <p className="text-center mt-8 text-gray-500 dark:text-gray-400">
          Déjà un compte ?{' '}
          <Link to="/login" className="text-green-600 dark:text-green-400 font-bold hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
