import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { Event, Offer, Banner } from '../types';
import { api } from '../services/api';
import { getOffers, getBanners } from '../services/storage';
import { Calendar, MapPin, Ticket as TicketIcon, ArrowRight, Search, X, Sparkles, Music, Trophy, Palette, Zap, Copy, ExternalLink, Tag } from 'lucide-react';

// Catégories
const CATEGORIES = [
  { id: 'all', label: 'Tout', icon: Sparkles },
  { id: 'concert', label: 'Concerts', icon: Music },
  { id: 'sport', label: 'Sport', icon: Trophy },
  { id: 'art', label: 'Arts', icon: Palette },
  { id: 'party', label: 'Soirées', icon: Zap },
];

const BookingHome: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]); 
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // State pour le Slider
  const [currentSlide, setCurrentSlide] = useState(0);
  const timeoutRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // State pour la Modale d'offre
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      try {
        const eventData = await api.getEvents();
        setEvents(eventData);
        setOffers(getOffers());
        setBanners(getBanners());
      } catch (e) {
        console.error("Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Gestion du défilement automatique
  useEffect(() => {
    if (banners.length <= 1) return;
    
    const nextSlide = () => {
      setCurrentSlide((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
    };

    timeoutRef.current = setInterval(nextSlide, 5000); 

    return () => {
      if (timeoutRef.current) clearInterval(timeoutRef.current);
    };
  }, [banners.length]);

  // Filtrage avancé
  const filteredEvents = events.filter(event => {
    const matchesSearch = event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (event.location && event.location.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Filtre par catégorie (utilise event.category)
    const matchesCategory = selectedCategory === 'all' || event.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const handleCopyCode = () => {
    alert("Code PROMO2025 copié dans le presse-papier !");
  };

  return (
    <Layout title="JoyBooking" isPublic>
      <div className="space-y-8 pb-24">
        
        {/* --- HERO SLIDER (DYNAMIQUE) --- 
            Modifié pour prendre toute la largeur en haut (Full Bleed)
            On utilise des marges négatives pour annuler le padding du Layout
        */}
        <div className="-mt-4 -mx-4 mb-4">
            {banners.length > 0 ? (
                <div className="relative w-full aspect-[4/3] md:aspect-[21/9] rounded-b-[2rem] overflow-hidden shadow-2xl shadow-violet-900/20 group">
                <div 
                    className="flex h-full w-full transition-transform duration-700 ease-in-out"
                    style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                >
                    {banners.map((banner) => {
                        const isTransparent = banner.gradient.includes('transparent');
                        return (
                            <div key={banner.id} className={`min-w-full h-full relative bg-gradient-to-br ${banner.gradient}`}>
                                <img 
                                    src={banner.image}
                                    alt={banner.title}
                                    className={`w-full h-full object-cover transition-opacity ${
                                        isTransparent ? 'opacity-100' : 'opacity-60 mix-blend-overlay'
                                    }`}
                                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                />
                                {/* Overlay contenu en bas */}
                                <div className="absolute inset-0 flex flex-col justify-end p-6 pb-16 md:p-10 text-white bg-gradient-to-t from-black/60 to-transparent">
                                    <div className="animate-in slide-in-from-bottom-4 duration-700 fade-in">
                                        <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter mb-2 drop-shadow-lg">
                                            {banner.title}
                                        </h1>
                                        <p className="text-white/90 font-medium text-lg max-w-xs drop-shadow-md">
                                            {banner.subtitle}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
                {/* Indicateurs */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                    {banners.map((_, index) => (
                    <div
                        key={index}
                        className={`h-1.5 rounded-full transition-all duration-300 shadow-sm ${
                        currentSlide === index ? "w-8 bg-white" : "w-2 bg-white/40 backdrop-blur-sm"
                        }`}
                    />
                    ))}
                </div>
                </div>
            ) : (
                // Skeleton / Fallback if no banners
                <div className="w-full aspect-[4/3] bg-gray-200 dark:bg-gray-800 rounded-b-[2rem] animate-pulse flex items-center justify-center">
                    <span className="text-gray-400 font-bold">Chargement Bannières...</span>
                </div>
            )}
        </div>

        {/* --- SEARCH & CATEGORIES --- */}
        <div className="space-y-4 sticky top-4 z-20 px-2">
            {/* Search */}
            <div className="relative drop-shadow-xl">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                    <Search size={18} className="text-gray-400" />
                </div>
                <input 
                    type="text"
                    placeholder="Artiste, salle, ville..."
                    className="w-full pl-10 pr-10 py-4 rounded-2xl bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border border-white/50 dark:border-gray-700 shadow-sm focus:ring-2 focus:ring-violet-500 outline-none text-sm font-medium transition-all text-gray-900 dark:text-white"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                    <button onClick={() => setSearchTerm('')} aria-label="Effacer la recherche" className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600">
                    <X size={16} />
                    </button>
                )}
            </div>

            {/* Categories Pills */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 pt-1 -mx-2 px-2">
                {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const isSelected = selectedCategory === cat.id;
                    return (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border shadow-sm
                                ${isSelected 
                                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white shadow-md transform scale-105' 
                                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-750'
                                }
                            `}
                        >
                            <Icon size={14} />
                            {cat.label}
                        </button>
                    )
                })}
            </div>
        </div>

        {/* --- OFFRES & PARTENAIRES (DYNAMIQUE) --- */}
        {offers.length > 0 && (
            <div className="space-y-3 animate-in slide-in-from-right-8 duration-500">
                <div className="flex items-center justify-between px-1">
                    <h3 className="text-gray-900 dark:text-white font-bold text-lg">À la une</h3>
                    <button 
                      onClick={() => navigate('/booking/offers')}
                      className="text-violet-600 dark:text-violet-400 text-xs font-bold hover:text-violet-800 dark:hover:text-violet-300 transition-colors"
                    >
                      Voir tout
                    </button>
                </div>
                
                <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scroll-smooth no-scrollbar snap-x">
                    {offers.map((ad) => (
                        <div 
                            key={ad.id} 
                            onClick={() => setSelectedOffer(ad)}
                            className={`relative w-[220px] h-[140px] rounded-2xl overflow-hidden shadow-lg snap-start shrink-0 group cursor-pointer ${ad.color} transition-all hover:scale-[1.02] active:scale-95`}
                        >
                             {/* Image de fond */}
                             <img 
                                 src={ad.image}
                                 alt={ad.title}
                                 className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity mix-blend-overlay"
                                 onError={(e) => { e.currentTarget.style.display = 'none'; }}
                             />
                             
                             {/* Contenu Overlay */}
                             <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-4 flex flex-col justify-end">
                                 <h4 className="text-white font-bold text-lg leading-none mb-1 shadow-black/50 drop-shadow-sm">{ad.title}</h4>
                                 <p className="text-white/90 text-xs font-medium line-clamp-1">{ad.subtitle}</p>
                             </div>

                             {/* Badge "PROMO" */}
                             {ad.isPromo && (
                                 <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-md px-2 py-1 rounded text-[10px] text-white font-bold border border-white/20">
                                    PROMO
                                 </div>
                             )}
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* --- LISTE DES ÉVÉNEMENTS --- */}
        <div className="space-y-4">
             <div className="flex items-center gap-2 px-1">
                 <h3 className="text-gray-900 dark:text-white font-bold text-lg">Prochains événements</h3>
                 <span className="bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 px-2 py-0.5 rounded-full text-xs font-bold">{filteredEvents.length}</span>
             </div>
             
             {loading ? (
                <div className="flex justify-center p-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600"></div>
                </div>
             ) : filteredEvents.length === 0 ? (
               <div className="text-center p-12 bg-white dark:bg-gray-900 rounded-3xl border border-dashed border-gray-300 dark:border-gray-700">
                 <p className="text-gray-400 font-medium">Aucun résultat.</p>
               </div>
             ) : (
               <div className="grid grid-cols-1 gap-5">
                   {filteredEvents.map((event) => (
                     <div 
                       key={event.id}
                       className="bg-white dark:bg-gray-900 rounded-3xl p-3 shadow-lg shadow-gray-100/80 dark:shadow-none border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-all cursor-pointer flex gap-4 group"
                       onClick={() => navigate(`/booking/event/${event.id}`)}
                     >
                       {/* Date Box (Left) */}
                       <div className="w-20 bg-gray-50 dark:bg-gray-800 rounded-2xl flex flex-col items-center justify-center text-center shrink-0 border border-gray-100 dark:border-gray-700 group-hover:border-violet-200 dark:group-hover:border-violet-900 group-hover:bg-violet-50 dark:group-hover:bg-violet-900/20 transition-colors">
                          <span className="text-xs font-bold text-gray-400 uppercase">{new Date(event.date).toLocaleDateString(undefined, { month: 'short' })}</span>
                          <span className="text-2xl font-black text-gray-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400">{new Date(event.date).getDate()}</span>
                       </div>
                       
                       {/* Content */}
                       <div className="flex-1 py-1 min-w-0 flex flex-col justify-between">
                          <div>
                              <div className="flex items-start justify-between">
                                  <h3 className="font-bold text-gray-900 dark:text-white truncate pr-2 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">{event.name}</h3>
                                  {event.category && (
                                    <span className="text-[10px] bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider shrink-0">
                                        {event.category === 'party' ? 'Soirée' : event.category}
                                    </span>
                                  )}
                              </div>
                              <div className="flex items-center text-gray-500 dark:text-gray-400 text-xs mt-1">
                                <MapPin size={12} className="mr-1" />
                                <span className="truncate">{event.location || 'Lieu à définir'}</span>
                              </div>
                          </div>
                          
                          <div className="flex items-center justify-between mt-3">
                              <span className="text-xs text-gray-400 font-medium bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded">
                                  À partir de 45€
                              </span>
                              <button aria-label="Voir les détails" className="w-8 h-8 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center group-hover:bg-violet-600 dark:group-hover:bg-violet-400 transition-colors shadow-md">
                                  <ArrowRight size={14} />
                              </button>
                          </div>
                       </div>
                     </div>
                   ))}
               </div>
             )}
        </div>

        {/* --- MODAL DE DÉTAILS (Copie de BookingOffers) --- */}
        {selectedOffer && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none">
                {/* Backdrop */}
                <div 
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto transition-opacity animate-in fade-in"
                    onClick={() => setSelectedOffer(null)}
                ></div>

                {/* Modal Content */}
                <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden relative pointer-events-auto animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-300 m-0 sm:m-4 flex flex-col max-h-[90vh]">
                    
                    {/* Close Button */}
                    <button 
                        onClick={() => setSelectedOffer(null)}
                        aria-label="Fermer le modal"
                        className="absolute top-4 right-4 z-10 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-md transition-colors"
                    >
                        <X size={20} />
                    </button>

                    {/* Header Image */}
                    <div className={`h-48 relative ${selectedOffer.color} shrink-0`}>
                        <img 
                            src={selectedOffer.image} 
                            alt={selectedOffer.title}
                            className="w-full h-full object-cover opacity-80 mix-blend-overlay"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                         <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-white dark:from-gray-900 via-white/80 dark:via-gray-900/80 to-transparent h-20"></div>
                         <div className="absolute bottom-4 left-6">
                            <span className="bg-white/90 backdrop-blur text-violet-600 px-3 py-1 rounded-full text-xs font-bold shadow-sm uppercase tracking-wide border border-violet-100">
                                Offre Exclusive
                            </span>
                         </div>
                    </div>

                    {/* Body */}
                    <div className="p-6 pt-2 overflow-y-auto">
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-1">{selectedOffer.title}</h2>
                        <p className="text-lg font-bold text-violet-600 dark:text-violet-400 mb-4">{selectedOffer.subtitle}</p>
                        
                        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 mb-6">
                            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                                {selectedOffer.description}
                            </p>
                        </div>

                        <div className="space-y-3">
                            <button 
                                onClick={handleCopyCode}
                                className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-violet-200 dark:shadow-none transition-all active:scale-95"
                            >
                                <Copy size={18} /> Copier le code promo
                            </button>
                            
                            <button className="w-full bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors">
                                <ExternalLink size={18} /> Voir les conditions
                            </button>
                        </div>
                    </div>
                    
                    {/* Footer simulé */}
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 text-center text-xs text-gray-400">
                        Offre valable jusqu'au 31/12/2025 • JoyEvents Inc.
                    </div>
                </div>
            </div>
        )}

      </div>
    </Layout>
  );
};

export default BookingHome;