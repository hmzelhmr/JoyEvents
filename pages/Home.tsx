import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { Event } from '../types';
import { getMyEvents } from '../services/storage';
import { getCurrentUser } from '../services/auth';
import { Calendar, ChevronRight, Ticket, Plus, Globe } from 'lucide-react';

const Home: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [currentUser, setCurrentUser] = useState<string>('');
  const navigate = useNavigate();

  useEffect(() => {
    // Utilisation de getMyEvents pour filtrer par l'utilisateur connecté
    const data = getMyEvents();
    setEvents(data);
    const user = getCurrentUser();
    if(user) setCurrentUser(user);
  }, []);

  return (
    <Layout title="">
      <div className="flex flex-col items-center mb-8 pt-4">
        {/* Logo Section */}
        <div className="w-48 mb-6 drop-shadow-lg flex justify-center">
          <img 
            src="logom.png" 
            alt="JoyEvents Logo" 
            className="w-full h-auto object-contain max-h-24"
            onError={(e) => {
                // Fallback text if logom.png is missing
                e.currentTarget.style.display = 'none';
                const span = document.createElement('span');
                span.className = "text-4xl font-black text-white tracking-tighter italic";
                span.innerText = "JoyEvents";
                e.currentTarget.parentElement?.appendChild(span);
            }}
          />
        </div>
        
        {/* Actions */}
        <div className="flex gap-2 mb-4 w-full max-w-sm justify-center">
            <button 
               onClick={() => navigate('/booking')}
               className="bg-white/10 hover:bg-white/20 text-white backdrop-blur-md px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 border border-white/20 transition-all"
            >
               <Globe size={14} /> Voir Application de Réservation
            </button>
        </div>
        
        {events.length > 0 && (
          <h2 className="text-white text-lg font-medium tracking-wide opacity-90 self-start px-1 mt-2">
            Vos Événements ({currentUser})
          </h2>
        )}
      </div>

      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-6 bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center animate-pulse shadow-lg">
            <Ticket size={40} className="text-white" />
          </div>
          <div className="space-y-2 max-w-xs">
            <h2 className="text-2xl font-bold text-white">Bienvenue {currentUser}</h2>
            <p className="text-white/80">Commencez par créer votre premier événement pour générer des billets.</p>
          </div>
          <Button onClick={() => navigate('/create')} className="bg-white text-primary-700 hover:bg-gray-100 font-bold shadow-xl">
            Créer un événement
          </Button>
          <button onClick={() => navigate('/booking')} className="text-white/70 text-sm hover:text-white underline">
              Voir l'application de réservation publique
          </button>
        </div>
      ) : (
        <div className="space-y-4 pb-10">
          {events.map((event) => (
            <div 
              key={event.id}
              onClick={() => navigate(`/event/${event.id}`)}
              className="group bg-white/95 backdrop-blur-sm rounded-2xl p-5 shadow-lg border border-white/50 hover:bg-white hover:scale-[1.02] transition-all cursor-pointer relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-1.5 h-full bg-primary-600 rounded-l-2xl"></div>
              
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-gray-900">{event.name}</h3>
                  <div className="flex items-center text-sm text-gray-500 space-x-2">
                    <Calendar size={14} className="text-primary-500" />
                    <span>{new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                </div>
                <div className="flex items-center text-white bg-primary-600 px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                    {event.scannedTickets} / {event.totalTickets}
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                 <span className="text-xs text-gray-400 truncate max-w-[200px] italic">
                    {event.description || "Aucune description"}
                 </span>
                 <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-primary-50 transition-colors">
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-primary-600" />
                 </div>
              </div>
            </div>
          ))}
          
          <button 
            onClick={() => navigate('/create')}
            className="w-full py-4 rounded-2xl border-2 border-dashed border-white/40 text-white/80 font-medium hover:bg-white/10 hover:text-white hover:border-white transition-all flex items-center justify-center gap-2 mt-4 backdrop-blur-sm"
          >
            <Plus size={20} />
            Nouvel événement
          </button>
        </div>
      )}
    </Layout>
  );
};

export default Home;