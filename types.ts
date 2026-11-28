
export type TicketStatus = 'VALID' | 'SCANNED';
export type TicketType = 'VIP' | 'STANDARD';

export interface RowConfig {
  id: string;
  label: string; // e.g., "A", "B", "Orchestre"
  seatCount: number;
  type: TicketType;
}

export interface Ticket {
  id: string;
  eventId: string;
  type: TicketType;
  guestName: string; // e.g., "Invité #1"
  status: TicketStatus;
  scannedAt?: string; // ISO Date string
  seatLabel?: string; // Added: e.g., "A-1"
}

export interface Event {
  id: string;
  ownerId: string; // NOUVEAU : Identifiant du créateur (admin)
  name: string;
  date: string;
  time?: string;
  category?: string;
  description: string;
  vipCount: number;
  standardCount: number;
  totalTickets: number;
  scannedTickets: number;
  tickets: Ticket[];
  location?: string;
  price?: number;
  seatMapConfig?: RowConfig[];
}

// Interface pour les Offres/Pubs
export interface Offer {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string; // URL de l'image
  color: string; // Classe Tailwind (ex: bg-red-500)
  isPromo?: boolean; // Si vrai, affiche le badge PROMO
}

// Nouvelle interface pour les Bannières (Slider du haut)
export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  gradient: string; // ex: "from-violet-900 to-indigo-900"
}

export interface QRPayload {
  ticketId: string;
  eventId: string;
}

// API Types for Booking App
export interface GuestInfo {
  name: string;
  seatLabel?: string;
  ticketType: TicketType;
}

export interface CreateTicketRequest {
  event_id: string;
  buyer_email: string;
  guests: GuestInfo[];
}

export interface CreatedTicketData {
  ticket_id: string;
  qr_code_payload: string; 
  guest_name: string;
  event_name: string;
  event_location?: string; 
  event_time?: string;
  seat_label?: string;
}

export interface CreateTicketResponse {
  tickets: CreatedTicketData[];
}
