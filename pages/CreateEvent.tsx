import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { saveEvent } from '../services/storage';
import { Event, RowConfig, TicketType } from '../types';
import { Plus, Trash2, Armchair, LayoutGrid, Eye, Tag } from 'lucide-react';
import { getCurrentUser } from '../services/auth';

const generateId = () => Math.random().toString(36).substr(2, 9);

const CreateEvent: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1); // Step 1: Info, Step 2: Scene Design
  const [isLoading, setIsLoading] = useState(false);
  
  // Basic Info
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    time: '',
    category: 'concert', // Default category
    description: '',
    location: '',
  });

  // Scene Configuration
  const [rows, setRows] = useState<RowConfig[]>([
    { id: '1', label: 'A', seatCount: 8, type: 'VIP' },
    { id: '2', label: 'B', seatCount: 10, type: 'STANDARD' },
    { id: '3', label: 'C', seatCount: 12, type: 'STANDARD' },
  ]);

  // Derived Stats
  const totalVip = rows.filter(r => r.type === 'VIP').reduce((acc, r) => acc + r.seatCount, 0);
  const totalStandard = rows.filter(r => r.type === 'STANDARD').reduce((acc, r) => acc + r.seatCount, 0);
  const totalCapacity = totalVip + totalStandard;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddRow = () => {
    const nextLabel = String.fromCharCode(65 + rows.length); // A, B, C...
    setRows(prev => [...prev, { 
      id: generateId(), 
      label: nextLabel, 
      seatCount: 10, 
      type: 'STANDARD' 
    }]);
  };

  const handleRemoveRow = (id: string) => {
    setRows(prev => prev.filter(r => r.id !== id));
  };

  const updateRow = (id: string, field: keyof RowConfig, value: any) => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      const eventId = generateId();
      
      const newEvent: Event = {
        id: eventId,
        ownerId: getCurrentUser() || 'anonymous',
        name: formData.name,
        date: formData.date,
        time: formData.time,
        category: formData.category,
        description: formData.description,
        location: formData.location,
        vipCount: totalVip,
        standardCount: totalStandard,
        totalTickets: totalCapacity,
        scannedTickets: 0,
        tickets: [], // Starts empty, filled by bookings
        seatMapConfig: rows
      };

      saveEvent(newEvent);
      setIsLoading(false);
      navigate('/');
    }, 800);
  };

  return (
    <Layout title="Créer un événement" showBack>
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        
        {/* Progress Bar */}
        <div className="flex border-b border-gray-100">
            <button 
                onClick={() => setStep(1)}
                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 ${step === 1 ? 'bg-primary-50 text-primary-700' : 'text-gray-400'}`}
            >
                1. Informations
            </button>
            <button 
                 onClick={() => formData.name && setStep(2)}
                 disabled={!formData.name}
                 className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 ${step === 2 ? 'bg-primary-50 text-primary-700' : 'text-gray-400'}`}
            >
                2. Plan de Salle
            </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          
          {/* STEP 1: BASIC INFO */}
          {step === 1 && (
            <div className="space-y-6 animate-in slide-in-from-left-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-900">Nom de l'événement</label>
                <input
                  required
                  name="name"
                  type="text"
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="Ex: Concert 2025"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="flex gap-4">
                  <div className="space-y-2 flex-1">
                    <label htmlFor="date" className="text-sm font-bold text-gray-900">Date</label>
                    <input
                      required
                      id="date"
                      name="date"
                      type="date"
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 outline-none"
                      value={formData.date}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2 flex-1">
                    <label htmlFor="time" className="text-sm font-bold text-gray-900">Heure</label>
                    <input
                      id="time"
                      name="time"
                      type="time"
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 outline-none"
                      value={formData.time}
                      onChange={handleChange}
                    />
                  </div>
              </div>

              <div className="space-y-2">
                 <label htmlFor="category" className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    <Tag size={16} /> Catégories
                 </label>
                 <select
                    id="category"
                    name="category"
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 focus:ring-2 focus:ring-primary-500 outline-none appearance-none"
                    value={formData.category}
                    onChange={handleChange}
                 >
                    <option value="concert">Concert</option>
                    <option value="sport">Sport</option>
                    <option value="art">Arts & Culture</option>
                    <option value="party">Soirée / Gala</option>
                    <option value="other">Autre</option>
                 </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-900">Lieu / Ville</label>
                <input
                  name="location"
                  type="text"
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 outline-none"
                  placeholder="Ex: Paris, Salle Pleyel"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-900">Description</label>
                <textarea
                  name="description"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 outline-none resize-none"
                  placeholder="Détails..."
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div className="pt-4">
                <Button type="button" onClick={() => setStep(2)} fullWidth>
                  Suivant : Configurer la salle
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: SCENE DESIGNER */}
          {step === 2 && (
            <div className="space-y-8 animate-in slide-in-from-right-4">
                
                {/* Visual Preview */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-bold text-gray-900 flex items-center gap-2">
                            <Eye size={16} className="text-primary-600"/> Aperçu Live
                        </label>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded font-mono">
                            Capacité: {totalCapacity} places
                        </span>
                    </div>
                    
                    <div className="bg-gray-900 rounded-2xl p-6 shadow-inner overflow-x-auto min-h-[200px] flex flex-col items-center justify-center">
                         {/* Scene Graphic */}
                         <div className="mb-6 opacity-70 flex flex-col items-center w-full">
                            <div className="text-white text-[10px] font-bold tracking-[0.3em] mb-1">SCÈNE</div>
                            <div className="h-1 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent rounded-full blur-[1px]"></div>
                        </div>

                        {rows.length === 0 ? (
                            <p className="text-gray-600 text-sm">Ajoutez des rangées pour voir le plan.</p>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {rows.map((row) => (
                                    <div key={row.id} className="flex items-center gap-3 justify-center">
                                        <span className="text-gray-500 text-xs font-bold w-4 text-right">{row.label}</span>
                                        <div className="flex gap-1">
                                            {Array.from({ length: Math.min(row.seatCount, 20) }).map((_, i) => (
                                                <div 
                                                    key={i} 
                                                    className={`w-3 h-3 rounded-full ${row.type === 'VIP' ? 'bg-amber-400' : 'bg-gray-400'}`}
                                                    title={`${row.type} - ${row.label}${i+1}`}
                                                ></div>
                                            ))}
                                            {row.seatCount > 20 && <span className="text-gray-500 text-xs">...</span>}
                                        </div>
                                        <span className="text-gray-500 text-xs font-bold w-4 text-left">{row.label}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Configuration List */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-bold text-gray-900 flex items-center gap-2">
                            <LayoutGrid size={16} className="text-primary-600"/> Configuration des Rangées
                        </label>
                        <button 
                            type="button" 
                            onClick={handleAddRow}
                            className="text-xs bg-primary-50 text-primary-700 px-3 py-1.5 rounded-lg font-bold hover:bg-primary-100 transition-colors flex items-center gap-1"
                        >
                            <Plus size={14} /> Ajouter Rangée
                        </button>
                    </div>

                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                        {rows.map((row, index) => (
                            <div key={row.id} className="flex items-center gap-2 bg-gray-50 p-3 rounded-xl border border-gray-200">
                                <div className="w-16">
                                    <label htmlFor="label" className="text-[10px] uppercase text-gray-400 font-bold block mb-1">Nom</label>
                                    <input 
                                        id="label"
                                        type="text" 
                                        className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-sm font-bold text-center text-gray-900"
                                        value={row.label}
                                        onChange={(e) => updateRow(row.id, 'label', e.target.value)}
                                    />
                                </div>
                                <div className="w-20">
                                    <label htmlFor="seatCount" className="text-[10px] uppercase text-gray-400 font-bold block mb-1">Sièges</label>
                                    <input 
                                        id="seatCount"
                                        type="number" 
                                        min="1"
                                        max="50"
                                        className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-sm font-bold text-center text-gray-900"
                                        value={row.seatCount}
                                        onChange={(e) => updateRow(row.id, 'seatCount', parseInt(e.target.value) || 0)}
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <label className="text-[10px] uppercase text-gray-400 font-bold block mb-1">Type</label>
                                    <div className="flex bg-white rounded border border-gray-300 overflow-hidden">
                                        <button 
                                            type="button"
                                            onClick={() => updateRow(row.id, 'type', 'STANDARD')}
                                            className={`flex-1 py-1 text-xs font-bold ${row.type === 'STANDARD' ? 'bg-gray-200 text-gray-900' : 'text-gray-400 hover:bg-gray-50'}`}
                                        >
                                            STD
                                        </button>
                                        <button 
                                            type="button"
                                            onClick={() => updateRow(row.id, 'type', 'VIP')}
                                            className={`flex-1 py-1 text-xs font-bold ${row.type === 'VIP' ? 'bg-amber-100 text-amber-700' : 'text-gray-400 hover:bg-gray-50'}`}
                                        >
                                            VIP
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center justify-center shrink-0 pt-3">
                                    <button 
                                        type="button"
                                        onClick={() => handleRemoveRow(row.id)}
                                        className="w-9 h-9 flex items-center justify-center text-red-500 bg-red-50 rounded-lg hover:bg-red-100 transition-colors cursor-pointer self-center"
                                        title="Supprimer la rangée"
                                    >
                                        <Trash2 size={16} className="pointer-events-none" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="pt-4 flex gap-3">
                    <Button type="button" variant="secondary" onClick={() => setStep(1)} className="flex-1">
                        Retour
                    </Button>
                    <Button type="submit" disabled={isLoading} className="flex-[2]">
                        {isLoading ? "Création..." : "Valider et Créer l'événement"}
                    </Button>
                </div>
            </div>
          )}
        </form>
      </div>
    </Layout>
  );
};

export default CreateEvent;