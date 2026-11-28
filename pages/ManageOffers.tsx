import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { Offer } from '../types';
import { getOffers, saveOffer, deleteOffer } from '../services/storage';
import { cmsLogout } from '../services/cmsAuth';
import { Plus, Trash2, Image, Type, Palette, LogOut, X, Presentation, Upload } from 'lucide-react';

const COLORS = [
    { label: 'Transparent', value: 'bg-transparent border-2 border-dashed border-gray-300' },
    { label: 'Violet', value: 'bg-violet-600' },
    { label: 'Bleu', value: 'bg-blue-600' },
    { label: 'Rouge', value: 'bg-red-600' },
    { label: 'Vert', value: 'bg-green-600' },
    { label: 'Orange', value: 'bg-orange-500' },
    { label: 'Rose', value: 'bg-pink-500' },
    { label: 'Indigo', value: 'bg-indigo-500' },
    { label: 'Teal', value: 'bg-teal-500' },
    { label: 'Noir', value: 'bg-gray-900' },
];

const ManageOffers: React.FC = () => {
  const navigate = useNavigate();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState<Partial<Offer>>({
      title: '',
      subtitle: '',
      description: '',
      image: '',
      color: 'bg-violet-600',
      isPromo: true
  });

  useEffect(() => {
    setOffers(getOffers());
  }, []);

  const handleCreate = (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.title || !formData.subtitle) return;

      const newOffer: Offer = {
          id: Date.now().toString(),
          title: formData.title,
          subtitle: formData.subtitle,
          description: formData.description || '',
          image: formData.image || 'https://via.placeholder.com/400x200',
          color: formData.color?.includes('bg-transparent') ? 'bg-transparent' : (formData.color || 'bg-violet-600'),
          isPromo: formData.isPromo
      };

      saveOffer(newOffer);
      setOffers(getOffers());
      setIsCreating(false);
      setFormData({ title: '', subtitle: '', description: '', image: '', color: 'bg-violet-600', isPromo: true });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        // Limite basique pour éviter de faire planter le localStorage
        if (file.size > 800000) { // ~800kb
            alert("L'image est un peu lourde. Préférez des images < 500ko pour la performance.");
        }
        
        const reader = new FileReader();
        reader.onloadend = () => {
            setFormData({ ...formData, image: reader.result as string });
        };
        reader.readAsDataURL(file);
    }
  };

  const handleDelete = (id: string) => {
      if (confirm('Supprimer cette offre ?')) {
          deleteOffer(id);
          setOffers(getOffers());
      }
  };

  const handleLogout = () => {
      cmsLogout();
      navigate('/cms');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header Spécifique CMS */}
        <header className="bg-gray-900 text-white p-4 sticky top-0 z-20 shadow-md">
            <div className="max-w-2xl mx-auto flex justify-between items-center">
                <div>
                    <h1 className="font-black text-xl tracking-tight">CMS Admin</h1>
                    <p className="text-xs text-gray-400">Gestion Offres & Pubs</p>
                </div>
                <button 
                    onClick={handleLogout}
                    className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition-colors"
                    title="Déconnexion"
                >
                    <LogOut size={18} />
                </button>
            </div>
        </header>

      <main className="flex-1 max-w-2xl mx-auto w-full p-4 space-y-6 pb-20">
        
        {/* Navigation CMS */}
        <div className="flex gap-2">
            <button 
                className="flex-1 py-3 bg-gray-900 text-white rounded-xl font-bold text-sm shadow-inner"
                disabled
            >
                1. Gérer les Offres
            </button>
            <button 
                onClick={() => navigate('/cms/banners')}
                className="flex-1 py-3 bg-white text-gray-500 hover:text-gray-900 border border-gray-200 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2"
            >
                <Presentation size={16} /> 2. Gérer le Panneau Haut
            </button>
        </div>

        {/* En-tête avec bouton Ajouter */}
        {!isCreating && (
             <div className="bg-white rounded-3xl p-6 text-gray-900 shadow-sm border border-gray-100 flex justify-between items-center">
                <div>
                    <h2 className="text-lg font-bold">Liste des Offres</h2>
                    <p className="text-gray-500 text-sm">Carrousel "À la une" (App 2)</p>
                </div>
                <button 
                    onClick={() => setIsCreating(true)}
                    className="bg-gray-900 text-white px-4 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-gray-800 transition-colors shadow-lg"
                >
                    <Plus size={18} /> Ajouter
                </button>
             </div>
        )}

        {/* Formulaire de création */}
        {isCreating && (
            <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6 animate-in slide-in-from-top-4">
                <div className="flex justify-between items-center mb-6 border-b border-gray-50 pb-4">
                    <h3 className="font-bold text-gray-900 text-lg">Nouvelle Offre</h3>
                    <button type="button" onClick={() => setIsCreating(false)} title="Fermer" aria-label="Fermer" className="bg-gray-100 p-2 rounded-full hover:bg-gray-200">
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleCreate} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                            <Type size={14}/> Titre
                        </label>
                        <input 
                            required
                            type="text" 
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold"
                            placeholder="Ex: Offre Étudiant"
                            value={formData.title}
                            onChange={e => setFormData({...formData, title: e.target.value})}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase">Sous-titre (Accroche)</label>
                        <input 
                            required
                            type="text" 
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                            placeholder="Ex: -50% ce weekend"
                            value={formData.subtitle}
                            onChange={e => setFormData({...formData, subtitle: e.target.value})}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                            <Image size={14}/> Image
                        </label>
                        
                        {/* Zone d'Upload */}
                        <div className="space-y-2">
                            <div className="relative">
                                <input 
                                    type="file" 
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    title="Choisir une image"
                                    aria-label="Choisir une image ou coller une URL"
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                <div className="w-full px-4 py-3 bg-gray-50 border border-dashed border-gray-300 rounded-xl flex items-center gap-3 text-gray-500 hover:bg-gray-100 transition-colors">
                                    <Upload size={18} />
                                    <span className="text-sm font-medium truncate">
                                        {formData.image?.startsWith('data:') ? 'Image chargée avec succès !' : 'Cliquez pour importer une image...'}
                                    </span>
                                </div>
                            </div>

                            {/* Fallback Text Input */}
                            <input 
                                type="text" 
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-xs font-mono text-gray-400"
                                placeholder="Ou collez une URL (https://...)"
                                value={formData.image?.startsWith('data:') ? '(Image importée)' : formData.image}
                                onChange={e => setFormData({...formData, image: e.target.value})}
                            />
                        </div>
                        
                        {/* Preview */}
                        {formData.image && (
                            <div className="mt-2 h-32 w-full rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                                <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                         <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                            <Palette size={14}/> Couleur de fond
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {COLORS.map(c => (
                                <button
                                    key={c.value}
                                    type="button"
                                    onClick={() => setFormData({...formData, color: c.value})}
                                    className={`w-8 h-8 rounded-full ${formData.color === c.value ? 'ring-2 ring-gray-900 scale-110' : ''} ${c.value} transition-all`}
                                    title={c.label}
                                >
                                    {c.label === 'Transparent' && <div className="w-full h-full rounded-full bg-gray-100 opacity-50"></div>}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase">Description Détaillée</label>
                        <textarea 
                            rows={3}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                            placeholder="Conditions de l'offre..."
                            value={formData.description}
                            onChange={e => setFormData({...formData, description: e.target.value})}
                        />
                    </div>
                    
                    <div className="flex items-center gap-3 py-2">
                        <input 
                            type="checkbox" 
                            id="isPromo"
                            checked={formData.isPromo}
                            onChange={e => setFormData({...formData, isPromo: e.target.checked})}
                            className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                        />
                        <label htmlFor="isPromo" className="text-sm font-bold text-gray-700">Afficher badge "PROMO"</label>
                    </div>

                    <Button type="submit" fullWidth className="shadow-xl">
                        Publier l'Offre
                    </Button>
                </form>
            </div>
        )}

        {/* Liste des Offres */}
        <div className="grid grid-cols-1 gap-4">
            {offers.length === 0 ? (
                <p className="text-center text-gray-400 py-10">Aucune offre active.</p>
            ) : (
                offers.map(offer => (
                    <div key={offer.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex gap-4 items-start relative group">
                        {/* Preview Image/Color */}
                        <div className={`w-20 h-20 rounded-xl shrink-0 ${offer.color === 'bg-transparent' ? 'bg-gray-100 border border-dashed border-gray-300' : offer.color} relative overflow-hidden`}>
                             <img 
                                src={offer.image} 
                                alt={offer.title ? `${offer.title} - ${offer.subtitle}` : 'Offre'}
                                title={offer.title || offer.subtitle || 'Offre'}
                                className="w-full h-full object-cover opacity-80 mix-blend-overlay"
                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                             />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-gray-900 truncate">{offer.title}</h4>
                            <p className="text-xs text-primary-600 font-bold mb-1">{offer.subtitle}</p>
                            <p className="text-xs text-gray-400 line-clamp-2">{offer.description}</p>
                        </div>

                        <button 
                            type="button"
                            onClick={() => handleDelete(offer.id)}
                            className="text-gray-300 hover:text-red-500 p-2 transition-colors"
                            title={`Supprimer ${offer.title || "l'offre"}`}
                            aria-label={`Supprimer ${offer.title || "l'offre"}`}
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                ))
            )}
        </div>

      </main>
    </div>
  );
};

export default ManageOffers;