import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import QRCode from 'react-qr-code';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { CheckCircle, Download, Search, Ticket } from 'lucide-react';
import { CreateTicketResponse, CreatedTicketData } from '../types';

const BookingSuccess: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { bookingData: CreateTicketResponse; eventDate: string } | undefined;
  const [generatingPdf, setGeneratingPdf] = useState<string | null>(null);

  if (!state) {
    navigate('/booking');
    return null;
  }

  const { bookingData, eventDate } = state;

  const getQrImage = async (ticketId: string): Promise<string | null> => {
    const svg = document.getElementById(`qr-${ticketId}`);
    if (!svg) return null;

    return new Promise((resolve) => {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width + 20; 
        canvas.height = img.height + 20;
        if (ctx) {
            ctx.fillStyle = "white";
            ctx.fillRect(0,0, canvas.width, canvas.height);
            ctx.drawImage(img, 10, 10);
            resolve(canvas.toDataURL("image/png"));
        } else {
            resolve(null);
        }
      };

      img.src = "data:image/svg+xml;base64," + btoa(svgData);
    });
  };

  const generateSinglePDF = async (ticket: CreatedTicketData) => {
    setGeneratingPdf(ticket.ticket_id);
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // 1. Header (Logo Text)
    doc.setFillColor(30, 30, 30);
    doc.rect(0, 0, pageWidth, 30, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("JoyEvents", 20, 20);

    // Ticket ID
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`TICKET #${ticket.ticket_id.toUpperCase()}`, pageWidth - 20, 20, { align: 'right' });

    // 2. Main Event Title
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    const titleLines = doc.splitTextToSize(ticket.event_name.toUpperCase(), 110);
    doc.text(titleLines, 20, 50);

    // 3. Date & Time
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    const timeStr = ticket.event_time ? ` à ${ticket.event_time}` : '';
    doc.text(`Date: ${new Date(eventDate).toLocaleDateString()}${timeStr}`, 20, 70);
    
    // 4. Location (Address)
    let currentY = 80;
    if (ticket.event_location) {
         doc.setFontSize(11);
         doc.text(`Lieu: ${ticket.event_location}`, 20, currentY);
         currentY += 15;
    } else {
         currentY += 5;
    }
    
    // 5. Guest Info
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(`INVITÉ: ${ticket.guest_name.toUpperCase()}`, 20, currentY);

    // 6. Seat Number (Prominent)
    doc.setFontSize(16);
    doc.setTextColor(124, 58, 237); // Purple
    doc.text(`PLACE: ${ticket.seat_label || 'LIBRE'}`, 20, currentY + 15);
    
    // 7. QR Code
    const qrDataUrl = await getQrImage(ticket.ticket_id);
    if (qrDataUrl) {
      doc.addImage(qrDataUrl, "PNG", 140, 45, 50, 50);
    }

    // 8. Footer
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 120, pageWidth - 20, 120);
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text("Ce billet est soumis aux conditions générales.", 20, 130);
    
    doc.save(`Ticket_${ticket.guest_name.replace(/\s+/g, '_')}.pdf`);
    setGeneratingPdf(null);
  };

  return (
    <Layout isPublic title="Confirmation">
      <div className="flex flex-col items-center justify-center pt-8 pb-12 space-y-6 text-center">
        
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center animate-bounce-short">
            <CheckCircle size={48} className="text-green-600" />
        </div>

        <div>
            <h2 className="text-3xl font-black text-gray-900 mb-2">Réservation Réussie !</h2>
            <p className="text-gray-500 max-w-xs mx-auto">
                Vos billets sont prêts. Veuillez les télécharger individuellement.
            </p>
        </div>

        <div className="w-full max-w-md space-y-4">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2 text-left">Vos Billets ({bookingData.tickets.length})</h3>
            
            {bookingData.tickets.map(ticket => (
                <div key={ticket.ticket_id} className="bg-white p-4 rounded-2xl shadow-md border border-gray-100 flex flex-col gap-4">
                    {/* Ticket Visual Info */}
                    <div className="flex justify-between items-start">
                        <div className="text-left">
                             <p className="font-bold text-gray-900 text-lg">{ticket.guest_name}</p>
                             <p className="text-sm text-gray-500">{bookingData.tickets[0].event_name}</p>
                             <div className="mt-2 inline-block bg-violet-50 border border-violet-100 text-violet-700 px-3 py-1 rounded-md text-sm font-black">
                                PLACE {ticket.seat_label || '-'}
                             </div>
                             <p className="text-xs text-gray-400 font-mono mt-2">#{ticket.ticket_id.substring(0,8)}</p>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-gray-100 shadow-inner">
                            <QRCode 
                                id={`qr-${ticket.ticket_id}`}
                                value={ticket.qr_code_payload}
                                size={64}
                                level="M"
                            />
                        </div>
                    </div>

                    {/* Individual Download Button */}
                    <button 
                        onClick={() => generateSinglePDF(ticket)}
                        disabled={generatingPdf === ticket.ticket_id}
                        className="w-full bg-gray-900 hover:bg-black text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70"
                    >
                        {generatingPdf === ticket.ticket_id ? (
                           <span>Génération...</span>
                        ) : (
                           <>
                             <Download size={18} /> Télécharger ce billet
                           </>
                        )}
                    </button>
                </div>
            ))}
        </div>

        <div className="w-full space-y-3 max-w-md mt-6">
            <Button onClick={() => navigate('/booking')} variant="secondary" fullWidth className="py-3">
                <Search size={18} className="mr-2" /> Réserver un autre événement
            </Button>
        </div>

      </div>
    </Layout>
  );
};

export default BookingSuccess;
