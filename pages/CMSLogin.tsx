import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cmsLogin } from '../services/cmsAuth';
import Button from '../components/Button';
import { ShieldCheck, Lock, User, LayoutDashboard } from 'lucide-react';

const CMSLogin: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (cmsLogin(username, password)) {
      navigate('/cms/offers');
    } else {
      setError('Accès refusé. Identifiants incorrects.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
      <div className="bg-gray-800 p-8 rounded-3xl shadow-2xl w-full max-w-sm border border-gray-700">
        <div className="text-center mb-8">
           <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-900/50">
              <ShieldCheck size={32} className="text-white" />
           </div>
           <h1 className="text-2xl font-black text-white tracking-tight">CMS Admin</h1>
           <p className="text-gray-400 text-xs font-mono mt-1">GESTION DES OFFRES</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase">Super Admin ID</label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-gray-500" size={18} />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-900 border border-gray-600 text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all placeholder-gray-600"
                placeholder="superadmin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
             <label className="text-xs font-bold text-gray-500 uppercase">Mot de passe</label>
             <div className="relative">
               <Lock className="absolute left-3 top-3 text-gray-500" size={18} />
               <input
                 type="password"
                 className="w-full pl-10 pr-12 py-3 rounded-xl bg-gray-900 border border-gray-600 text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all placeholder-gray-600"
                 placeholder="••••••••"
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
               />
             </div>
          </div>

          {error && (
            <div className="bg-red-900/30 text-red-400 text-xs p-3 rounded-lg font-bold text-center border border-red-900/50">
              {error}
            </div>
          )}

          <Button type="submit" fullWidth className="bg-white text-gray-900 hover:bg-gray-200 mt-4 font-black">
            Connexion Sécurisée
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-700 text-center">
             <button 
                onClick={() => navigate('/login')}
                className="text-gray-500 hover:text-white text-xs transition-colors"
             >
                Retour Login (Organisateur)
             </button>
        </div>
      </div>
    </div>
  );
};

export default CMSLogin;