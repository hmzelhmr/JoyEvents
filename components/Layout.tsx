import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, PlusSquare, Ticket, User, Search, Globe, LogOut, ArrowLeft, Moon, Sun } from 'lucide-react';
import { logout } from '../services/auth';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
  isPublic?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, title, showBack, isPublic = false }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === '/';
  const isCreate = location.pathname === '/create';
  const isBookingHome = location.pathname === '/booking';

  // --- THEME LOGIC ---
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
        const savedTheme = localStorage.getItem('joyevents_theme');
        return savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
        root.classList.add('dark');
        localStorage.setItem('joyevents_theme', 'dark');
    } else {
        root.classList.remove('dark');
        localStorage.setItem('joyevents_theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  // Public/Booking Theme
  const bgClass = isPublic 
    ? "bg-slate-50 dark:bg-slate-950" // Fond simple pour l'app publique
    : (isHome ? 'bg-black' : 'bg-slate-50 dark:bg-slate-950');

  // Pour l'app publique, on veut que le header soit flottant (absolute) et transparent
  // pour que le Slider (Bannières) puisse monter tout en haut.
  const headerContainerClass = isPublic
    ? "absolute top-0 left-0 right-0 z-30 pointer-events-none" // Absolute + click-through
    : `sticky top-0 z-20 transition-all ${isHome ? 'bg-transparent text-white' : 'bg-primary-600 text-white shadow-md'}`;

  const handleLogout = () => {
      logout();
      navigate('/login');
  };

  return (
    <div className={`min-h-screen flex flex-col ${bgClass} transition-colors duration-300 relative`}>
      
      {/* --- BACKGROUNDS --- */}
      {/* Background pour Admin Home (Noir/Image) */}
      {isHome && !isPublic && (
        <div className="fixed inset-0 z-0">
          <img 
            src="backround.jpg" 
            alt="Background" 
            className="w-full h-full object-cover opacity-60"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.style.backgroundColor = '#1a1a1a';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-black/80"></div>
        </div>
      )}

      {/* Header */}
      <header className={`pt-safe-top ${headerContainerClass}`}>
        <div className="px-4 py-4 flex items-center justify-between max-w-2xl mx-auto w-full">
          
          {/* Left Side (Back or Logo) */}
          <div className="flex items-center gap-3 pointer-events-auto">
             {showBack && (
               <button 
                onClick={() => navigate(-1)} 
                aria-label="Retour"
                className={`p-2 rounded-full transition-colors backdrop-blur-md shadow-sm ${
                    isPublic ? 'bg-white/80 dark:bg-gray-800/80 text-gray-900 dark:text-white hover:bg-white dark:hover:bg-gray-700' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
               >
                 <ArrowLeft size={20} />
               </button>
             )}
            
            <div className="flex flex-col justify-center h-8">
                {/* MODIFICATION: On n'affiche le titre QUE sur l'espace Organisateur.
                    Si aucun titre spécifique n'est fourni, on affiche le LOGO image au lieu du texte. */}
                {!isPublic && (
                   title ? (
                       <h1 className="text-xl font-bold tracking-tight">
                            {title}
                       </h1>
                   ) : (
                       <img 
                           src="logom.png" 
                           alt="JoyEvents" 
                           className="h-8 w-auto object-contain"
                           onError={(e) => {
                               e.currentTarget.style.display = 'none';
                               const span = document.createElement('span');
                               span.innerText = "JoyEvents";
                               span.className = "text-xl font-bold tracking-tight";
                               e.currentTarget.parentElement?.appendChild(span);
                           }}
                       />
                   )
                )}
            </div>
          </div>
          
          {/* Right Side (Actions) */}
          <div className="flex items-center gap-2 pointer-events-auto">
             
             {/* THEME TOGGLE BUTTON - ONLY FOR PUBLIC APP */}
             {isPublic && (
                 <button 
                    onClick={toggleTheme}
                    className="p-2 rounded-full backdrop-blur-md transition-colors shadow-sm bg-white/80 dark:bg-gray-800/80 text-gray-600 dark:text-yellow-400 hover:bg-white dark:hover:bg-gray-700"
                    title="Changer le thème"
                 >
                    {isDark ? <Sun size={20} /> : <Moon size={20} />}
                 </button>
             )}

             {/* Admin Logout Button */}
             {!isPublic && (
                 <button 
                    onClick={handleLogout}
                    className={`p-2 rounded-full backdrop-blur-sm ${isHome ? 'bg-white/10 text-white hover:bg-white/20' : 'text-white/80 hover:bg-white/10'}`}
                    title="Se déconnecter"
                 >
                     <LogOut size={20} />
                 </button>
             )}

             {/* Ticket Icon (Toujours visible, sert de "Mon compte" ou "Mes billets") */}
             <div className={`p-2 rounded-full backdrop-blur-md shadow-sm ${
                 isPublic ? 'bg-white/80 dark:bg-gray-800/80 text-primary-600 dark:text-primary-400' : 'bg-white/20 text-white'
             }`}>
                <Ticket size={20} />
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 max-w-2xl mx-auto w-full p-4 animate-in fade-in duration-300 z-10 relative overflow-y-auto no-scrollbar flex flex-col ${isPublic ? '' : 'pb-20'}`}>
        {children}
      </main>

      {/* Bottom Navigation - Only for Admin App */}
      {!isPublic && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-gray-100 dark:border-gray-800 pb-safe-bottom z-30 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] transition-colors">
          <div className="flex justify-around items-center max-w-2xl mx-auto h-16">
            <button 
              onClick={() => navigate('/')}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isHome ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
            >
              <Home size={24} strokeWidth={isHome ? 2.5 : 2} />
              <span className="text-[10px] font-medium">Accueil</span>
            </button>
            
            <button 
              onClick={() => navigate('/create')}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isCreate ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
            >
              <PlusSquare size={24} strokeWidth={isCreate ? 2.5 : 2} />
              <span className="text-[10px] font-medium">Créer</span>
            </button>
          </div>
        </nav>
      )}

      {/* Footer for Booking App - Simplified and Isolated */}
      {isPublic && (
         <nav className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-t border-gray-200 dark:border-gray-800 z-30 pb-safe-bottom transition-colors">
             <div className="flex justify-center items-center max-w-2xl mx-auto h-16">
                <button onClick={() => navigate('/booking')} className={`flex items-center gap-2 justify-center w-full h-full ${isBookingHome ? 'text-violet-600 dark:text-violet-400' : 'text-gray-500 dark:text-gray-400'}`}>
                    <Globe size={20} />
                    <span className="text-sm font-bold">Explorer les événements</span>
                </button>
             </div>
         </nav>
      )}
    </div>
  );
};

export default Layout;