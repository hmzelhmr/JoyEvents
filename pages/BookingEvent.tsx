import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { Event, TicketType } from '../types';
import { api } from '../services/api';
import Button from '../components/Button';
import { Calendar, Info, ChevronLeft, AlertCircle, User, Users, Armchair } from 'lucide-react';

// --- SEAT TYPES ---
interface Seat {
  id: string; // "Row-Col"
  row: string;
  col: number;
  type: TicketType;
  status: 'available' | 'occupied' | 'selected';
}

const BookingEvent: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Seat Selection State
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);

  // Guest & Contact Info State
  const [customerEmail, setCustomerEmail] = useState('');
  const [guestNames, setGuestNames] = useState<Record<string, string>>({}); // Map Seat ID -> Name
  
  // Validation State
  const [emailError, setEmailError] = useState('');

  useEffect(() => {
    if (id) {
      api.getEventDetails(id).then(data => {
          setEvent(data);
          
          if (data && data.seatMapConfig) {
             // GENERATE MAP FROM ADMIN CONFIG
             const generatedSeats: Seat[] = [];
             
             data.seatMapConfig.forEach(rowConfig => {
                 for (let i = 1; i <= rowConfig.seatCount; i++) {
                     const seatId = `${rowConfig.label}-${i}`;
                     
                     // Check if this seat is already taken in the existing tickets
                     const isTaken = data.tickets.some(t => t.seatLabel === seatId);

                     generatedSeats.push({
                         id: seatId,
                         row: rowConfig.label,
                         col: i,
                         type: rowConfig.type,
                         status: isTaken ? 'occupied' : 'available'
                     });
                 }
             });
             setSeats(generatedSeats);

          } else if (data) {
             // FALLBACK FOR LEGACY EVENTS (No config)
             const mockSeats: Seat[] = [];
             ['A', 'B', 'C'].forEach((row, idx) => {
                 for(let i=1; i<=10; i++) {
                     const isVip = idx === 0;
                     mockSeats.push({
                         id: `${row}-${i}`, row, col: i, 
                         type: isVip ? 'VIP' : 'STANDARD',
                         status: Math.random() < 0.3 ? 'occupied' : 'available'
                     });
                 }
             });
             setSeats(mockSeats);
          }

      }).finally(() => setLoading(false));
    }
  }, [id]);

  const handleSeatClick = (seat: Seat) => {
    if (seat.status === 'occupied') return;

    const isSelected = selectedSeats.find(s => s.id === seat.id);

    if (isSelected) {
        // Deselect
        setSelectedSeats(prev => prev.filter(s => s.id !== seat.id));
        const newNames = { ...guestNames };
        delete newNames[seat.id];
        setGuestNames(newNames);
    } else {
        // Select (Max 2)
        if (selectedSeats.length >= 2) {
            alert("Vous ne pouvez sélectionner que 2 places maximum.");
            return;
        }
        setSelectedSeats(prev => [...prev, { ...seat, status: 'selected' }]);
        setGuestNames(prev => ({ ...prev, [seat.id]: '' }));
    }
  };

  const handleGuestNameChange = (seatId: string, value: string) => {
    setGuestNames(prev => ({ ...prev, [seatId]: value }));
  };

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;
    
    // Validation
    if (selectedSeats.length === 0) {
        alert("Veuillez sélectionner au moins une place sur le plan.");
        return;
    }

    if (!validateEmail(customerEmail)) {
        setEmailError("Veuillez entrer une adresse email valide.");
        return;
    }
    
    // Check if names are filled
    const missingName = selectedSeats.some(s => !guestNames[s.id] || guestNames[s.id].trim() === '');
    if (missingName) {
        alert("Veuillez remplir le nom de l'invité pour chaque place sélectionnée.");
        return;
    }

    setEmailError('');
    setSubmitting(true);

    try {
      const response = await api.bookTickets({
        event_id: event.id,
        buyer_email: customerEmail,
        guests: selectedSeats.map(seat => ({
            name: guestNames[seat.id],
            seatLabel: seat.id, // ID is already "Row-Col"
            ticketType: seat.type
        })),
      });
      
      navigate('/booking/success', { state: { bookingData: response, eventDate: event.date } });
    } catch (err) {
      alert("Erreur lors de la réservation");
      setSubmitting(false);
    }
  };

  if (loading) return <Layout isPublic><div className="p-10 text-center">Chargement...</div></Layout>;
  if (!event) return <Layout isPublic><div className="p-10 text-center">Événement introuvable</div></Layout>;

  // Group seats by row for display
  const seatsByRow = seats.reduce((acc, seat) => {
      if (!acc[seat.row]) acc[seat.row] = [];
      acc[seat.row].push(seat);
      return acc;
  }, {} as Record<string, Seat[]>);

  const rowLabels = Object.keys(seatsByRow);

  return (
    <Layout isPublic title="Réservation">
      <div className="relative pb-24">
        <button 
           onClick={() => navigate(-1)} 
           aria-label="Retour à la page précédente"
           className="absolute top-2 left-0 p-2 bg-white/50 rounded-full hover:bg-white transition-colors z-10 text-black"
        >
          <ChevronLeft size={24} />
        </button>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-6">
            {/* Header */}
            <div className="h-40 bg-gradient-to-br from-indigo-500 to-purple-600 p-6 flex flex-col justify-end text-white relative">
                <div className="absolute top-0 right-0 p-32 bg-white/10 rounded-full blur-3xl transform translate-x-10 -translate-y-10"></div>
                <h1 className="text-2xl font-bold drop-shadow-md z-10">{event.name}</h1>
                <div className="flex items-center text-indigo-50 text-sm mt-2 font-medium z-10">
                    <Calendar size={16} className="mr-2" />
                    {new Date(event.date).toLocaleDateString()}
                </div>
            </div>

            <div className="p-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Armchair size={18} className="text-primary-600" /> Choisissez vos places
                </h3>

                {/* --- VISUAL SEAT MAP --- */}
                <div className="bg-gray-900 rounded-2xl p-6 mb-8 shadow-inner overflow-x-auto">
                    <div className="min-w-[300px] flex flex-col items-center">
                        
                        {/* SCENE Graphic */}
                        <div className="mb-8 w-full flex flex-col items-center opacity-80">
                            <div className="w-10 h-10 bg-gradient-to-b from-yellow-100/20 to-transparent mb-1 rounded-t-full"></div>
                            <div className="text-white text-xs font-bold tracking-[0.3em] mb-2">SCÈNE</div>
                            <div className="h-2 w-3/4 bg-gradient-to-r from-transparent via-white/50 to-transparent rounded-full blur-[1px]"></div>
                            <div className="h-10 w-full bg-gradient-to-b from-white/10 to-transparent transform perspective-1000 rotate-x-12"></div>
                        </div>

                        {/* Dynamic Rows */}
                        <div className="flex flex-col gap-3">
                            {rowLabels.map(rowLabel => (
                                <div key={rowLabel} className="flex items-center gap-3 justify-center">
                                    <span className="text-gray-500 text-xs font-bold w-4 text-right">{rowLabel}</span>
                                    <div className="flex gap-2">
                                        {seatsByRow[rowLabel].sort((a,b) => a.col - b.col).map((seat) => {
                                            const isSelected = selectedSeats.some(s => s.id === seat.id);
                                            const isVip = seat.type === 'VIP';
                                            
                                            let seatColor = isVip ? 'bg-amber-400' : 'bg-gray-200'; 
                                            if (seat.status === 'occupied') seatColor = 'bg-gray-700 cursor-not-allowed opacity-40';
                                            if (isSelected) seatColor = 'bg-primary-600 ring-2 ring-white scale-110 shadow-[0_0_10px_rgba(124,58,237,0.8)]';

                                            return (
                                                <button
                                                    key={seat.id}
                                                    onClick={() => handleSeatClick(seat)}
                                                    disabled={seat.status === 'occupied'}
                                                    className={`
                                                        w-4 h-4 sm:w-5 sm:h-5 rounded-full transition-all duration-200
                                                        ${seatColor}
                                                        ${seat.status === 'available' ? 'hover:scale-125 hover:brightness-110' : ''}
                                                    `}
                                                    title={`${seat.type} - ${seat.id}`}
                                                />
                                            );
                                        })}
                                    </div>
                                    <span className="text-gray-500 text-xs font-bold w-4 text-left">{rowLabel}</span>
                                </div>
                            ))}
                        </div>

                        {/* Legend */}
                        <div className="flex flex-wrap justify-center gap-4 mt-8 text-xs text-gray-400 font-medium">
                            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber-400"></div>VIP</div>
                            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-gray-200"></div>Standard</div>
                            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-primary-600 ring-1 ring-white"></div>Sélection</div>
                            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-gray-700 opacity-50"></div>Occupé</div>
                        </div>
                    </div>
                </div>

                {/* FORM */}
                <form onSubmit={handleBooking} className="space-y-6">
                    
                    {/* Selected Seats Summary */}
                    {selectedSeats.length > 0 ? (
                        <div className="space-y-4 animate-in slide-in-from-bottom-4">
                            <div className="flex items-center justify-between">
                                <h4 className="font-bold text-gray-900">Invités</h4>
                                <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                    {selectedSeats.length}/2 places
                                </span>
                            </div>

                            {selectedSeats.map((seat, index) => (
                                <div key={seat.id} className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3 relative overflow-hidden">
                                    <div className={`absolute top-0 left-0 w-1.5 h-full ${seat.type === 'VIP' ? 'bg-amber-400' : 'bg-gray-300'}`}></div>
                                    
                                    <div className="flex justify-between items-center pl-2">
                                        <div className="flex items-center gap-2">
                                            <div className="bg-white p-1.5 rounded-lg border border-gray-200 shadow-sm">
                                                <Armchair size={16} className="text-gray-600" />
                                            </div>
                                            <div>
                                                <span className="text-xs font-bold text-gray-400 uppercase block">Siège</span>
                                                <span className="font-bold text-gray-900 text-lg">{seat.row}{seat.col}</span>
                                            </div>
                                        </div>
                                        <span className={`text-xs font-bold px-2 py-1 rounded border ${
                                            seat.type === 'VIP' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-gray-100 text-gray-600 border-gray-200'
                                        }`}>
                                            {seat.type}
                                        </span>
                                    </div>

                                    <div className="pl-2">
                                        <label className="text-xs font-bold text-gray-500 mb-1 block">Nom de l'invité</label>
                                        <input 
                                            required
                                            type="text" 
                                            className="w-full p-3 rounded-lg bg-white border border-gray-300 text-gray-900 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                                            placeholder="Ex: Jean Dupont"
                                            value={guestNames[seat.id] || ''}
                                            onChange={(e) => handleGuestNameChange(seat.id, e.target.value)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-6 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-gray-400 text-sm">
                            Sélectionnez un point sur le plan ci-dessus pour réserver.
                        </div>
                    )}

                    {/* Buyer Email */}
                    {selectedSeats.length > 0 && (
                        <div className="space-y-2 pt-4 border-t border-gray-100 animate-in fade-in">
                            <label className="text-sm font-bold text-gray-900">Email de contact (Réception)</label>
                            <input 
                                required
                                type="email" 
                                className={`w-full p-3.5 rounded-xl bg-white border text-gray-900 placeholder-gray-400 focus:ring-2 outline-none transition-all shadow-sm ${
                                    emailError 
                                    ? 'border-red-500 focus:ring-red-200' 
                                    : 'border-gray-300 focus:ring-primary-500 focus:border-transparent'
                                }`}
                                placeholder="votre@email.com"
                                value={customerEmail}
                                onChange={(e) => {
                                    setCustomerEmail(e.target.value);
                                    if(emailError) setEmailError('');
                                }}
                            />
                            {emailError && (
                                <div className="flex items-center text-red-600 text-xs mt-1 font-medium">
                                    <AlertCircle size={12} className="mr-1" />
                                    {emailError}
                                </div>
                            )}
                        </div>
                    )}

                    <Button 
                        type="submit" 
                        fullWidth 
                        disabled={submitting || selectedSeats.length === 0} 
                        className="mt-6 text-lg py-4 shadow-xl shadow-primary-200"
                    >
                        {submitting ? 'Traitement...' : `Confirmer (${selectedSeats.length} places)`}
                    </Button>
                </form>
            </div>
        </div>
      </div>
    </Layout>
  );
};

export default BookingEvent;