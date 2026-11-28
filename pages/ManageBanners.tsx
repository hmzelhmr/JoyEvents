import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { Banner } from '../types';
import { getBanners, saveBanner, deleteBanner } from '../services/storage';
import { cmsLogout } from '../services/cmsAuth';
import { Plus, Trash2, Image, Type, Palette, LogOut, X, LayoutTemplate, Upload } from 'lucide-react';

const GRADIENTS = [
    { label: 'Transparent (Image seule)', value: 'from-transparent to-transparent' },
    { label: 'Violet', value: 'from-violet-900 via-purple-800 to-indigo-900' },
    { label: 'Bleu', value: 'from-blue-800 via-cyan-700 to-teal-600' },
    { label: 'Rose', value: 'from-rose-800 via-pink-700 to-fuchsia-800' },
    { label: 'Orange', value: 'from-orange-700 via-amber-600 to-yellow-500' },
    { label: 'Sombre', value: 'from-gray-900 via-gray-800 to-black' },
];

const ManageBanners: React.FC = () => {
  const navigate = useNavigate();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  
  const [formData, setFormData] = useState<Partial<Banner>>({
      title: '',
      subtitle: '',
      image: '',
      gradient: 'from-violet-900 via-purple-800 to-indigo-900',
  });

  useEffect(() => {
    setBanners(getBanners());
  }, []);

  const handleCreate = (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.title) return;

      const newBanner: Banner = {
          id: Date.now().toString(),
          title: formData.title,
          subtitle: formData.subtitle || '',
          image: formData.image || 'https://via.placeholder.com/800x400',
          gradient: formData.gradient || 'from-gray-900 to-black',
      };

      saveBanner(newBanner);
      setBanners(getBanners());
      setIsCreating(false);
      setFormData({ title: '', subtitle: '', image: '', gradient: GRADIENTS[1].value });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        if (file.size > 800000) { 
            alert("L'image est un peu lourde. Préférez des images < 500ko.");
        }
        
        const reader = new FileReader();
        reader.onloadend = () => {
            setFormData({ ...formData, image: reader.result as string });
        };
        reader.readAsDataURL(file);
    }
  };

  const handleDelete = (id: string) => {
      if (confirm('Supprimer cette bannière ?')) {
          deleteBanner(id);
          setBanners(getBanners());
      }
  };

  const handleLogout = () => {
      cmsLogout();
      navigate('/cms');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header CMS */}
        <header className="bg-gray-900 text-white p-4 sticky top-0 z-20 shadow-md">
            <div className="max-w-2xl mx-auto flex justify-between items-center">
                <div>
                    <h1 className="font-black text-xl tracking-tight">CMS Admin</h1>
                    <p className="text-xs text-gray-400">Gestion Panneau Haut</p>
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
                onClick={() => navigate('/cms/offers')}
                className="flex-1 py-3 bg-white text-gray-500 hover:text-gray-900 border border-gray-200 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2"
            >
                <LayoutTemplate size={16} /> 1. Gérer les Offres
            </button>
            <button 
                className="flex-1 py-3 bg-gray-900 text-white rounded-xl font-bold text-sm shadow-inner"
                disabled
            >
                2. Gérer le Panneau Haut
            </button>
        </div>

        {/* Header List */}
        {!isCreating && (
             <div className="bg-white rounded-3xl p-6 text-gray-900 shadow-sm border border-gray-100 flex justify-between items-center">
                <div>
                    <h2 className="text-lg font-bold">Liste des Bannières</h2>
                    <p className="text-gray-500 text-sm">Le "Slider" en haut de l'Application de reservation</p>
                </div>
                <button 
                    onClick={() => setIsCreating(true)}
                    className="bg-gray-900 text-white px-4 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-gray-800 transition-colors shadow-lg"
                >
                    <Plus size={18} /> Ajouter
                </button>
             </div>
        )}

        {/* Creation Form */}
        {isCreating && (
            <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6 animate-in slide-in-from-top-4">
                <div className="flex justify-between items-center mb-6 border-b border-gray-50 pb-4">
                    <h3 className="font-bold text-gray-900 text-lg">Nouvelle Bannière</h3>
                    <button onClick={() => setIsCreating(false)}  className="bg-gray-100 p-2 rounded-full hover:bg-gray-200" aria-label="Fermer">
                        <X size={18} aria-hidden="true" />
                    </button>
                </div>

                <form onSubmit={handleCreate} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                            <Type size={14}/> Gros Titre
                        </label>
                        <input 
                            required
                            type="text" 
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold"
                            placeholder="Ex: Événements 2025"
                            value={formData.title}
                            onChange={e => setFormData({...formData, title: e.target.value})}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase">Sous-titre</label>
                        <input 
                            required
                            type="text" 
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                            placeholder="Ex: Vivez l'extraordinaire."
                            value={formData.subtitle}
                            onChange={e => setFormData({...formData, subtitle: e.target.value})}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                            <Image size={14}/> Image de fond
                        </label>
                        
                        {/* Zone d'Upload */}
                        <div className="space-y-2">
                            <div className="relative">
                                <label htmlFor="bannerImage" className="sr-only">Image de fond</label>
                                <input 
                                    id="bannerImage"
                                    type="file" 
                                    accept="image/*"
                                    title="Importer une image de fond"
                                    aria-label="Importer une image de fond"
                                    onChange={handleImageUpload}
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
                            <Palette size={14}/> Dégradé de fond (Overlay)
                        </label>
                        <div className="flex flex-col gap-2">
                            {GRADIENTS.map(g => (
                                <button
                                    key={g.label}
                                    type="button"
                                    onClick={() => setFormData({...formData, gradient: g.value})}
                                    className={`w-full h-10 rounded-lg bg-gradient-to-r ${g.value} flex items-center justify-center ${g.value.includes('transparent') ? 'text-gray-900 border border-gray-200' : 'text-white'} text-xs font-bold shadow-sm ${formData.gradient === g.value ? 'ring-2 ring-gray-900 scale-[1.02]' : 'opacity-80'}`}
                                >
                                    {g.label} {formData.gradient === g.value && '✓'}
                                </button>
                            ))}
                        </div>
                    </div>

                    <Button type="submit" fullWidth className="shadow-xl mt-4">
                        Publier Bannière
                    </Button>
                </form>
            </div>
        )}

        {/* List Banners */}
        <div className="grid grid-cols-1 gap-4">
            {banners.length === 0 ? (
                <p className="text-center text-gray-400 py-10">Aucune bannière active.</p>
            ) : (
                banners.map(banner => {
                    const isTransparent = banner.gradient.includes('transparent');
                    return (
                        <div key={banner.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 group relative">
                            {/* Preview */}
                            <div className={`h-24 bg-gradient-to-r ${banner.gradient} relative`}>
                                <img 
                                    src={banner.image} 
                                    alt={banner.title || 'Banner image'}
                                    className={`w-full h-full object-cover ${isTransparent ? '' : 'opacity-60 mix-blend-overlay'}`}
                                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                />
                                <div className={`absolute inset-0 p-4 flex flex-col justify-end ${isTransparent ? 'text-white drop-shadow-md bg-gradient-to-t from-black/50 to-transparent' : 'text-white'}`}>
                                    <h4 className="font-bold leading-none">{banner.title}</h4>
                                    <p className="text-xs opacity-90">{banner.subtitle}</p>
                                </div>
                            </div>

                            <button 
                                onClick={() => handleDelete(banner.id)}
                                aria-label={`Supprimer la bannière "${banner.title || 'sans titre'}"`}
                                className="absolute top-2 right-2 bg-black/40 text-white p-2 rounded-full hover:bg-red-600 transition-colors backdrop-blur-md"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    );
                })
            )}
        </div>

      </main>
    </div>
  );
};

export default ManageBanners;