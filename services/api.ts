import { Event, CreateTicketRequest, CreateTicketResponse, Ticket } from '../types';
import { getEvents, saveEvent, getEventById } from './storage';

// MOCK API SERVICE
// This mimics calls to https://api.joyevents.com

const DELAY_MS = 800; // Simulate network latency

export const api = {
  // GET /events
  getEvents: async (): Promise<Event[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const events = getEvents();
        resolve(events);
      }, DELAY_MS);
    });
  },

  // GET /events/{id}
  getEventDetails: async (id: string): Promise<Event | undefined> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const event = getEventById(id);
        resolve(event);
      }, DELAY_MS);
    });
  },

  // POST /tickets/create
  bookTickets: async (data: CreateTicketRequest): Promise<CreateTicketResponse> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const event = getEventById(data.event_id);
        if (!event) {
          reject(new Error("Event not found"));
          return;
        }

        const quantity = data.guests.length;
        const newTickets: Ticket[] = [];
        const responseTickets: any[] = [];

        // Loop through the provided guests array
        data.guests.forEach((guest) => {
          const ticketId = Math.random().toString(36).substr(2, 9);
          
          // Create ticket in database format
          const dbTicket: Ticket = {
            id: ticketId,
            eventId: event.id,
            type: guest.ticketType,
            guestName: guest.name,
            status: 'VALID',
            seatLabel: guest.seatLabel
          };
          newTickets.push(dbTicket);

          // Prepare response format
          responseTickets.push({
            ticket_id: ticketId,
            qr_code_payload: JSON.stringify({ ticketId: ticketId, eventId: event.id }),
            guest_name: dbTicket.guestName,
            event_name: event.name,
            event_location: event.location, // Pass location for PDF
            event_time: event.time,         // Pass time for PDF
            seat_label: dbTicket.seatLabel
          });
        });

        // Update Backend (LocalStorage)
        const allEvents = getEvents();
        const eventIndex = allEvents.findIndex(e => e.id === event.id);
        
        if (eventIndex >= 0) {
          // Count new VIP/Standard based on the actual seats selected
          const newVips = data.guests.filter(g => g.ticketType === 'VIP').length;
          const newStandards = data.guests.filter(g => g.ticketType === 'STANDARD').length;

          const updatedEvent = {
            ...event,
            tickets: [...event.tickets, ...newTickets],
            totalTickets: event.totalTickets + quantity,
            vipCount: event.vipCount + newVips,
            standardCount: event.standardCount + newStandards
          };
          
          allEvents[eventIndex] = updatedEvent;
          localStorage.setItem('joyevents_data', JSON.stringify(allEvents));
        }

        resolve({
          tickets: responseTickets
        });
      }, DELAY_MS);
    });
  }
};
