import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import QRCode from 'react-qr-code';
import Layout from '../components/Layout';
import { Event, QRPayload, Ticket } from '../types';
import { getEventById, deleteEvent } from '../services/storage';
import { Scan, Download, CheckCircle2, Clock, X, ZoomIn, Edit, Trash2, AlertTriangle } from 'lucide-react';

const EventDashboard: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<'overview' | 'tickets'>('overview');
  
  // États pour les Modales
  const [zoomedTicket, setZoomedTicket] = useState<Ticket | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (id) {
      const foundEvent = getEventById(id);
      if (foundEvent) {
        setEvent(foundEvent);
      } else {
        navigate('/');
      }
    }
  }, [id, navigate]);

  if (!event) return null;

  // Fonction réelle de suppression
  const performDelete = () => {
    if (event) {
        deleteEvent(event.id);
        navigate('/', { replace: true });
    }
  };

  const progressPercentage = event.totalTickets > 0 
    ? Math.round((event.scannedTickets / event.totalTickets) * 100) 
    : 0;

  return (
    <Layout title={event.name} showBack>
      
      {/* Action Bar */}
      <div className="flex justify-end gap-2 mb-4">
          <button 
             onClick={() => navigate(`/edit/${event.id}`)}
             className="flex items-center gap-1 px-3 py-2 text-sm font-bold text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
              <Edit size={14} /> Modifier
          </button>
          <button 
             onClick={() => setShowDeleteConfirm(true)}
             className="flex items-center gap-1 px-3 py-2 text-sm font-bold text-red-600 bg-red-50 border border-red-100 rounded-lg hover:bg-red-100 transition-colors"
          >
              <Trash2 size={14} /> Supprimer
          </button>
      </div>

      {/* Stats Card */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-3xl p-6 text-white shadow-xl shadow-primary-200 mb-6 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
        
        <div className="flex justify-between items-start mb-6 relative z-10">
          <div>
            <p className="text-primary-100 text-sm font-medium mb-1">Billets Scannés</p>
            <h2 className="text-4xl font-bold">{event.scannedTickets} <span className="text-xl text-primary-300 font-normal">/ {event.totalTickets}</span></h2>
          </div>
          <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-sm border border-white/10">
            <Scan size={32} className="text-white" />
          </div>
        </div>
        
        <div className="space-y-2 relative z-10">
          <div className="w-full bg-black/20 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-white h-full rounded-full transition-all duration-1000 ease-out" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
          <p className="text-right text-xs text-primary-200 font-medium">{progressPercentage}% complété</p>
        </div>

        <div className="mt-8 relative z-10">
          <button 
            onClick={() => navigate(`/scan/${event.id}`)}
            className="w-full flex items-center justify-center bg-white hover:bg-gray-50 text-purple-700 font-extrabold text-base py-3.5 px-4 rounded-xl transition-all shadow-md active:scale-95"
          >
            <Scan className="mr-2" size={20} /> 
            Scanner des billets
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          className={`flex-1 pb-3 text-sm font-medium transition-colors relative ${
            activeTab === 'overview' ? 'text-primary-600' : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('overview')}
        >
          Aperçu
          {activeTab === 'overview' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-600 rounded-t-full"></div>}
        </button>
        <button
          className={`flex-1 pb-3 text-sm font-medium transition-colors relative ${
            activeTab === 'tickets' ? 'text-primary-600' : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('tickets')}
        >
          Liste des Tickets
          {activeTab === 'tickets' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-600 rounded-t-full"></div>}
        </button>
      </div>

      {/* Content */}
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
        {activeTab === 'overview' ? (
          <OverviewTab event={event} />
        ) : (
          <TicketsTab event={event} onZoomTicket={setZoomedTicket} />
        )}
      </div>

      {/* MODAL SUPPRESSION ÉVÉNEMENT */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl p-6 shadow-2xl max-w-xs w-full text-center space-y-4">
                <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                    <AlertTriangle size={24} />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-900">Supprimer l'événement ?</h3>
                    <p className="text-sm text-gray-500 mt-2">
                        Cette action est irréversible. Tous les tickets générés seront perdus.
                    </p>
                </div>
                <div className="flex gap-3 pt-2">
                    <button 
                        onClick={() => setShowDeleteConfirm(false)}
                        className="flex-1 py-3 rounded-xl font-bold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                    >
                        Annuler
                    </button>
                    <button 
                        onClick={performDelete}
                        className="flex-1 py-3 rounded-xl font-bold bg-red-600 text-white hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
                    >
                        Supprimer
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* MODAL ZOOM QR CODE */}
      {zoomedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
           <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl relative">
              <button 
                onClick={() => setZoomedTicket(null)}
                aria-label='Fermer le ticket'
                className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full hover:bg-gray-200 z-10"
              >
                <X size={24} className="text-gray-900" />
              </button>

              <div className="p-8 flex flex-col items-center justify-center text-center space-y-6">
                <h3 className="text-2xl font-bold text-gray-900">{zoomedTicket.guestName}</h3>
                <div className="p-4 bg-white rounded-xl shadow-[0_0_40px_rgba(0,0,0,0.1)] border border-gray-100">
                  <QRCode 
                      value={JSON.stringify({ ticketId: zoomedTicket.id, eventId: event.id })}
                      size={256}
                      style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                      viewBox={`0 0 256 256`}
                      level='L' 
                  />
                </div>
                <div className={`px-4 py-2 rounded-full text-sm font-bold ${
                    zoomedTicket.type === 'VIP' ? 'bg-amber-100 text-amber-700' : 'bg-primary-100 text-primary-700'
                }`}>
                    {zoomedTicket.type}
                </div>
                <p className="text-gray-400 text-xs font-mono">ID: {zoomedTicket.id}</p>
              </div>
              
              <div className="bg-gray-50 p-4 text-center border-t border-gray-100">
                 <p className="text-sm text-gray-500">Présentez ce code au scanner</p>
              </div>
           </div>
        </div>
      )}

    </Layout>
  );
};

const OverviewTab: React.FC<{ event: Event }> = ({ event }) => (
  <div className="space-y-4">
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
      <h3 className="text-gray-900 font-bold mb-3">Détails</h3>
      <div className="space-y-3 text-sm">
        <div className="flex justify-between border-b border-gray-50 pb-2">
          <span className="text-gray-500">Date</span>
          <span className="font-medium text-gray-900">{new Date(event.date).toLocaleDateString()}</span>
        </div>
        <div className="flex justify-between border-b border-gray-50 pb-2">
          <span className="text-gray-500">Heure</span>
          <span className="font-medium text-gray-900">{event.time || '-'}</span>
        </div>
        <div className="flex justify-between border-b border-gray-50 pb-2">
           <span className="text-gray-500">Lieu</span>
           <span className="font-medium text-gray-900">{event.location || '-'}</span>
        </div>
        <div className="flex justify-between border-b border-gray-50 pb-2">
          <span className="text-gray-500">VIP</span>
          <span className="font-medium text-gray-900">{event.vipCount} billets</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Standard</span>
          <span className="font-medium text-gray-900">{event.standardCount} billets</span>
        </div>
      </div>
    </div>
    
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
      <h3 className="text-gray-900 font-bold mb-2">Description</h3>
      <p className="text-gray-600 text-sm leading-relaxed">
        {event.description || "Aucune description fournie pour cet événement."}
      </p>
    </div>
  </div>
);

const TicketsTab: React.FC<{ event: Event, onZoomTicket: (t: Ticket) => void }> = ({ event, onZoomTicket }) => {
  
  const downloadQR = (e: React.MouseEvent, ticketId: string, guestName: string) => {
    e.stopPropagation(); // Prevent opening zoom modal
    const svg = document.getElementById(`qr-${ticketId}`);
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    const padding = 20;
    
    img.onload = () => {
      canvas.width = img.width + padding * 2;
      canvas.height = img.height + padding * 2;
      if(ctx) {
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, padding, padding);
        const pngFile = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.download = `JoyEvents-${guestName.replace(/\s+/g, '-')}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      }
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <div className="space-y-4 pb-20">
      {event.tickets.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
              <p>Aucun billet généré pour le moment.</p>
          </div>
      ) : (
          event.tickets.map((ticket) => {
            const qrPayload: QRPayload = { ticketId: ticket.id, eventId: event.id };
            const qrString = JSON.stringify(qrPayload);

            return (
              <div 
                key={ticket.id} 
                className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4 transition-all hover:shadow-md cursor-pointer group"
                onClick={() => onZoomTicket(ticket)}
              >
                <div className="bg-gray-50 p-2 rounded-lg shrink-0 relative">
                  <div className="w-16 h-16 opacity-90 group-hover:opacity-50 transition-opacity">
                    <QRCode 
                        id={`qr-${ticket.id}`}
                        value={qrString}
                        size={256}
                        style={{ height: "100%", maxWidth: "100%", width: "100%" }}
                        viewBox={`0 0 256 256`}
                        level='L'
                    />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <ZoomIn size={20} className="text-primary-600" />
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-gray-900">{ticket.guestName}</h4>
                      <p className="text-xs text-gray-400 font-mono mt-1 truncate max-w-[120px]">ID: {ticket.id.substring(0, 8)}...</p>
                      <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full mt-2 ${
                        ticket.type === 'VIP' ? 'bg-amber-100 text-amber-700' : 'bg-blue-50 text-blue-600'
                      }`}>
                        {ticket.type}
                      </span>
                    </div>
                    
                    <div className={`px-2 py-1 rounded text-xs font-bold flex items-center gap-1 ${
                      ticket.status === 'VALID' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {ticket.status === 'VALID' ? 'Valide' : 'Scanné'}
                      {ticket.status === 'SCANNED' ? <CheckCircle2 size={12}/> : <Clock size={12}/>}
                    </div>
                  </div>

                  <div className="mt-3 flex justify-end">
                    <button 
                      onClick={(e) => downloadQR(e, ticket.id, ticket.guestName)}
                      className="text-primary-600 hover:text-primary-700 text-xs font-bold flex items-center gap-1 py-1 px-2 hover:bg-primary-50 rounded transition-colors z-10"
                    >
                      <Download size={14} /> PNG
                    </button>
                  </div>
                </div>
              </div>
            );
          })
      )}
    </div>
  );
};

export default EventDashboard;