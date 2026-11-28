import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { getEventById, updateEvent } from '../services/storage';
import { Event } from '../types';
import { Tag } from 'lucide-react';

const EditEvent: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    time: '',
    category: 'concert',
    description: '',
    location: '',
  });

  useEffect(() => {
    if (id) {
      const foundEvent = getEventById(id);
      if (foundEvent) {
        setEvent(foundEvent);
        setFormData({
          name: foundEvent.name,
          date: foundEvent.date,
          time: foundEvent.time || '',
          category: foundEvent.category || 'concert',
          description: foundEvent.description,
          location: foundEvent.location || '',
        });
      } else {
        navigate('/');
      }
    }
  }, [id, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;

    setIsLoading(true);

    const updatedEvent: Event = {
      ...event,
      name: formData.name,
      date: formData.date,
      time: formData.time,
      category: formData.category,
      description: formData.description,
      location: formData.location,
    };

    setTimeout(() => {
      updateEvent(updatedEvent);
      setIsLoading(false);
      navigate(`/event/${event.id}`);
    }, 500);
  };

  if (!event) return null;

  return (
    <Layout title="Modifier l'événement" showBack>
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
            
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-bold text-gray-900">Nom de l'événement</label>
            <input
              required
              id="name"
              name="name"
              type="text"
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 focus:ring-2 focus:ring-primary-500 outline-none"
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
                <Tag size={16} /> Catégorie (Filtre App)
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
            <label htmlFor="location" className="text-sm font-bold text-gray-900">Lieu / Ville</label>
            <input
              id="location"
              name="location"
              type="text"
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 outline-none"
              value={formData.location}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-bold text-gray-900">Description</label>
            <textarea
              id="description"
              name="description"
              rows={4}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 outline-none resize-none"
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="pt-4 flex gap-3">
             <Button type="button" variant="secondary" onClick={() => navigate(-1)} className="flex-1">
               Annuler
             </Button>
             <Button type="submit" disabled={isLoading} className="flex-[2]">
               {isLoading ? "Enregistrement..." : "Sauvegarder les modifications"}
             </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default EditEvent;