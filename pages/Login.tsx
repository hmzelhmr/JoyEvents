import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/auth';
import Button from '../components/Button';
import { Lock, User, Eye, EyeOff, Mail, Phone, Globe, ExternalLink } from 'lucide-react';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(username, password)) {
      navigate('/');
    } else {
      setError('Identifiants incorrects');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors">
      
      <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl shadow-xl w-full max-w-sm border border-gray-100 dark:border-gray-800 transition-colors">
        <div className="text-center mb-8 flex flex-col items-center">
           {/* Remplacement du texte par l'image logom.png */}
           <img 
             src="logom.png" 
             alt="JoyEvents Logo" 
             className="h-16 w-auto object-contain mb-2"
             onError={(e) => {
                // Fallback si l'image n'est pas encore dans le dossier public
                e.currentTarget.style.display = 'none';
                const span = document.createElement('span');
                span.className = "text-3xl font-black text-primary-600 tracking-tighter italic mb-2 block";
                span.innerText = "JoyEvents";
                e.currentTarget.parentElement?.appendChild(span);
             }}
           />
           <p className="text-gray-400 dark:text-gray-500 text-sm font-medium">Espace Organisateur</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase">Utilisateur</label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all placeholder-gray-400"
                placeholder="Votre identifiant"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
             <label className="text-xs font-bold text-gray-500 uppercase">Mot de passe</label>
             <div className="relative">
               <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
               <input
                 type={showPassword ? "text" : "password"}
                 className="w-full pl-10 pr-12 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all placeholder-gray-400"
                 placeholder="••••••••"
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
               />
               <button
                 type="button"
                 onClick={() => setShowPassword(!showPassword)}
                 className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none transition-colors"
               >
                 {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
               </button>
             </div>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs p-3 rounded-lg font-bold text-center border border-red-100 dark:border-red-900/30">
              {error}
            </div>
          )}

          <Button type="submit" fullWidth className="shadow-xl shadow-primary-200/50 mt-4">
            Se connecter
          </Button>
        </form>

        <div className="mt-4 text-center">
           <button 
             onClick={() => navigate('/signup')}
             className="text-sm font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
           >
             Créer un compte
           </button>
        </div>
        
        {/* Footer Refondu */}
        <div className="mt-8 text-center flex flex-col items-center w-full">
           
           {/* 1. Lien Simple vers Réservation */}
           <button 
             onClick={() => navigate('/booking')}
             className="text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 text-sm font-bold hover:underline flex items-center gap-2 mb-6 transition-all"
           >
             Accéder à la Billetterie (Public) <ExternalLink size={14} />
           </button>

           {/* 2. Ligne de Séparation */}
           <div className="w-full border-t-2 border-gray-200 dark:border-gray-800 mb-6"></div>

           {/* 3. Section Contact - Titre Foncé, Fond Transparent */}
           <div className="w-full">
              <p className="text-xs font-black uppercase tracking-widest text-gray-900 dark:text-white mb-4">
                Contact & Support
              </p>
              
              <div className="flex flex-col items-center gap-3 text-sm font-semibold text-gray-600 dark:text-gray-400">
                  <a href="mailto:contact@joyevents.com" className="flex items-center gap-2 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                      <Mail size={16} /> contact@joyevents.com
                  </a>
                  <a href="tel:+212621617278" className="flex items-center gap-2 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                      <Phone size={16} /> +212 6 21 61 72 78
                  </a>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Login;