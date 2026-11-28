
import { Event, Ticket, Offer, Banner } from '../types';
import { getCurrentUser } from './auth';

const STORAGE_KEY = 'joyevents_data';
const OFFERS_KEY = 'joyevents_offers';
const BANNERS_KEY = 'joyevents_banners';

// --- EVENTS ---

// Récupère TOUS les événements (pour l'API publique / Booking)
export const getEvents = (): Event[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

// NOUVEAU : Récupère UNIQUEMENT les événements de l'utilisateur connecté (Pour l'Admin)
export const getMyEvents = (): Event[] => {
    const allEvents = getEvents();
    const currentUser = getCurrentUser();
    
    if (!currentUser) return [];
    
    // Si c'est l'utilisateur démo, il voit les événements démo + les siens
    if (currentUser === 'demo') {
        return allEvents.filter(e => e.ownerId === 'demo');
    }

    return allEvents.filter(e => e.ownerId === currentUser);
};

export const getEventById = (id: string): Event | undefined => {
  const events = getEvents();
  return events.find((e) => e.id === id);
};

export const saveEvent = (newEvent: Event): void => {
  const events = getEvents();
  const currentUser = getCurrentUser();

  // On force l'ownerId sur l'utilisateur connecté
  const eventToSave = {
      ...newEvent,
      ownerId: currentUser || 'anonymous'
  };

  const updatedEvents = [eventToSave, ...events];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedEvents));
};

export const updateEvent = (updatedEvent: Event): void => {
  const events = getEvents();
  const index = events.findIndex((e) => e.id === updatedEvent.id);
  
  if (index !== -1) {
    events[index] = updatedEvent;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }
};

export const deleteEvent = (id: string): void => {
  const events = getEvents();
  // On ne vérifie pas l'ownerId ici pour simplifier, l'UI protège déjà l'accès via getMyEvents
  const filteredEvents = events.filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredEvents));
};

export const scanTicket = (eventId: string, ticketId: string): { success: boolean; message: string; ticket?: Ticket } => {
  const events = getEvents();
  const eventIndex = events.findIndex((e) => e.id === eventId);

  if (eventIndex === -1) {
    return { success: false, message: "Événement introuvable." };
  }

  const event = events[eventIndex];
  const ticketIndex = event.tickets.findIndex((t) => t.id === ticketId);

  if (ticketIndex === -1) {
    return { success: false, message: "Ticket introuvable pour cet événement." };
  }

  const ticket = event.tickets[ticketIndex];

  if (ticket.status === 'SCANNED') {
    return { 
      success: false, 
      message: `Attention: Ce ticket (${ticket.guestName}) a déjà été scanné le ${new Date(ticket.scannedAt || '').toLocaleString()}.`,
      ticket 
    };
  }

  // Update Ticket
  const updatedTicket: Ticket = {
    ...ticket,
    status: 'SCANNED',
    scannedAt: new Date().toISOString(),
  };

  const updatedTickets = [...event.tickets];
  updatedTickets[ticketIndex] = updatedTicket;

  // Update Event Stats
  const updatedEvent: Event = {
    ...event,
    tickets: updatedTickets,
    scannedTickets: event.scannedTickets + 1,
  };

  events[eventIndex] = updatedEvent;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));

  return { success: true, message: `Succès ! Bienvenue ${updatedTicket.guestName}.`, ticket: updatedTicket };
};

// --- OFFERS (CMS) ---
export const getOffers = (): Offer[] => {
    const data = localStorage.getItem(OFFERS_KEY);
    return data ? JSON.parse(data) : [];
};

export const saveOffer = (offer: Offer): void => {
    const offers = getOffers();
    const updatedOffers = [offer, ...offers];
    localStorage.setItem(OFFERS_KEY, JSON.stringify(updatedOffers));
};

export const deleteOffer = (id: string): void => {
    const offers = getOffers();
    const filteredOffers = offers.filter(o => o.id !== id);
    localStorage.setItem(OFFERS_KEY, JSON.stringify(filteredOffers));
};

// --- BANNERS (CMS) ---
export const getBanners = (): Banner[] => {
    const data = localStorage.getItem(BANNERS_KEY);
    return data ? JSON.parse(data) : [];
};

export const saveBanner = (banner: Banner): void => {
    const banners = getBanners();
    const updatedBanners = [banner, ...banners];
    localStorage.setItem(BANNERS_KEY, JSON.stringify(updatedBanners));
};

export const deleteBanner = (id: string): void => {
    const banners = getBanners();
    const filteredBanners = banners.filter(b => b.id !== id);
    localStorage.setItem(BANNERS_KEY, JSON.stringify(filteredBanners));
};

// Fonction pour initialiser des données de démo
export const initDemoData = () => {
    // 1. Init Events
    const existingEvents = getEvents();
    if (existingEvents.length === 0) {
        const demoEvents: Event[] = [
            {
                id: 'demo-1',
                ownerId: 'demo', // Assigner au compte demo
                name: 'Gala de Charité 2025',
                date: '2025-06-15',
                time: '19:30',
                category: 'party',
                description: 'Une soirée élégante au profit des œuvres caritatives. Tenue de soirée exigée.',
                location: 'Grand Hôtel, Paris',
                vipCount: 0,
                standardCount: 0,
                totalTickets: 200,
                scannedTickets: 0,
                tickets: [],
                seatMapConfig: [
                    { id: 'r1', label: 'A', seatCount: 8, type: 'VIP' },
                    { id: 'r2', label: 'B', seatCount: 10, type: 'STANDARD' }
                ]
            },
            {
                id: 'demo-2',
                ownerId: 'demo', // Assigner au compte demo
                name: 'Festival Electro Open Air',
                date: '2025-07-20',
                time: '14:00',
                category: 'concert',
                description: '12 heures de musique non-stop avec les meilleurs DJs internationaux.',
                location: 'Parc des Expositions',
                vipCount: 0,
                standardCount: 0,
                totalTickets: 5000,
                scannedTickets: 0,
                tickets: [],
                seatMapConfig: [
                    { id: 'z1', label: 'Fosse', seatCount: 50, type: 'STANDARD' },
                    { id: 'z2', label: 'VIP Deck', seatCount: 20, type: 'VIP' }
                ]
            }
        ];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(demoEvents));
    }

    // 2. Init Offers (CMS Data)
    const existingOffers = getOffers();
    if (existingOffers.length === 0) {
        const demoOffers: Offer[] = [
            { id: '101', image: 'ad1.jpg', title: "Offre Étudiant", subtitle: "-50% sur présentation de la carte", color: "bg-orange-500", description: "Valable pour tous les étudiants munis d'une carte valide. Non cumulable.", isPromo: true },
            { id: '102', image: 'ad2.jpg', title: "Partenaire", subtitle: "Boisson offerte par Coca-Cola", color: "bg-red-600", description: "Une boisson 33cl offerte pour tout achat d'un menu VIP.", isPromo: true },
            { id: '103', image: 'ad3.jpg', title: "Pack Duo", subtitle: "1 place achetée = 1 place offerte", color: "bg-green-500", description: "Offre limitée aux 50 premiers acheteurs sur la catégorie Standard.", isPromo: true },
        ];
        localStorage.setItem(OFFERS_KEY, JSON.stringify(demoOffers));
    }

    // 3. Init Banners (CMS Data - Slider)
    const existingBanners = getBanners();
    if (existingBanners.length === 0) {
        const demoBanners: Banner[] = [
            {
                id: 'banner-1',
                image: 'banner1.jpg',
                title: "Événements 2025",
                subtitle: "Vivez l'extraordinaire.",
                gradient: "from-violet-900 via-purple-800 to-indigo-900"
            },
            {
                id: 'banner-2',
                image: 'banner2.jpg',
                title: "Festivals d'Été",
                subtitle: "Réservez vos pass maintenant.",
                gradient: "from-blue-800 via-cyan-700 to-teal-600"
            },
            {
                id: 'banner-3',
                image: 'banner3.jpg',
                title: "Expériences VIP",
                subtitle: "Un confort inégalé.",
                gradient: "from-rose-800 via-pink-700 to-fuchsia-800"
            }
        ];
        localStorage.setItem(BANNERS_KEY, JSON.stringify(demoBanners));
    }
};
