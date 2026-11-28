import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Offer } from '../types';
import { getOffers } from '../services/storage';
import { Sparkles, ArrowRight, Tag, X, Copy, ExternalLink, Gift } from 'lucide-react';

const BookingOffers: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);

  useEffect(() => {
    setOffers(getOffers());
  }, []);

  const handleCopyCode = () => {
    alert("Code PROMO2025 copié dans le presse-papier !");
  };

  return (
    <Layout title="Toutes les Offres" isPublic showBack>
      <div className="space-y-6 pb-20">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-3xl p-6 text-white shadow-lg mb-6 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>
             <div className="relative z-10">
                <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
                    <Sparkles className="text-yellow-300" /> Offres Exclusives
                </h1>
                <p className="text-white/90 text-sm">
                    Profitez de nos meilleurs bons plans et des avantages de nos partenaires.
                </p>
             </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offers.map((ad) => (
                <div 
                    key={ad.id} 
                    onClick={() => setSelectedOffer(ad)}
                    className="bg-white rounded-2xl overflow-hidden shadow-md border border-gray-100 hover:shadow-xl transition-all group cursor-pointer flex flex-col h-full active:scale-[0.98]"
                >
                    <div className={`h-32 relative ${ad.color} overflow-hidden`}>
                        <img 
                             src={ad.image}
                             alt={ad.title}
                             className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity mix-blend-overlay"
                             onError={(e) => { e.currentTarget.style.display = 'none'; }}
                         />
                         {ad.isPromo && (
                             <div className="absolute top-3 left-3 bg-white/20 backdrop-blur-md px-2 py-1 rounded text-[10px] text-white font-bold border border-white/20 flex items-center gap-1">
                                <Tag size={10} /> OFFRE
                             </div>
                         )}
                    </div>
                    
                    <div className="p-5 flex-1 flex flex-col">
                        <h3 className="text-lg font-bold text-gray-900">{ad.title}</h3>
                        <p className="text-violet-600 font-bold text-sm mb-2">{ad.subtitle}</p>
                        <p className="text-gray-500 text-xs leading-relaxed flex-1 line-clamp-2">
                            {ad.description}
                        </p>
                        
                        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedOffer(ad);
                                }}
                                className="text-gray-900 font-bold text-xs flex items-center gap-1 hover:text-violet-600 transition-colors"
                            >
                                En savoir plus <ArrowRight size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>

        {/* --- MODAL DE DÉTAILS --- */}
        {selectedOffer && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none">
                {/* Backdrop */}
                <div 
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto transition-opacity animate-in fade-in"
                    onClick={() => setSelectedOffer(null)}
                ></div>

                {/* Modal Content */}
                <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden relative pointer-events-auto animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-300 m-0 sm:m-4 flex flex-col max-h-[90vh]">
                    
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
                         <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-white via-white/80 to-transparent h-20"></div>
                         <div className="absolute bottom-4 left-6">
                            <span className="bg-white/90 backdrop-blur text-violet-600 px-3 py-1 rounded-full text-xs font-bold shadow-sm uppercase tracking-wide border border-violet-100">
                                Offre Exclusive
                            </span>
                         </div>
                    </div>

                    {/* Body */}
                    <div className="p-6 pt-2 overflow-y-auto">
                        <h2 className="text-2xl font-black text-gray-900 mb-1">{selectedOffer.title}</h2>
                        <p className="text-lg font-bold text-violet-600 mb-4">{selectedOffer.subtitle}</p>
                        
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mb-6">
                            <p className="text-gray-600 text-sm leading-relaxed">
                                {selectedOffer.description}
                            </p>
                        </div>

                        <div className="space-y-3">
                            <button 
                                onClick={handleCopyCode}
                                className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-violet-200 transition-all active:scale-95"
                            >
                                <Copy size={18} /> Copier le code promo
                            </button>
                            
                            <button className="w-full bg-white border-2 border-gray-100 hover:bg-gray-50 text-gray-900 font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors">
                                <ExternalLink size={18} /> Voir les conditions
                            </button>
                        </div>
                    </div>
                    
                    {/* Footer simulé */}
                    <div className="p-4 bg-gray-50 border-t border-gray-100 text-center text-xs text-gray-400">
                        Offre valable jusqu'au 31/12/2025 • JoyEvents Inc.
                    </div>
                </div>
            </div>
        )}

      </div>
    </Layout>
  );
};

export default BookingOffers;