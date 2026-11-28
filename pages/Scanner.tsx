import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { scanTicket } from '../services/storage';
import { Ticket } from '../types';
import { CheckCircle, XCircle, RefreshCw, Camera, AlertTriangle, Power } from 'lucide-react';

const Scanner: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  
  // États
  const [cameraActive, setCameraActive] = useState(false);
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    message: string;
    ticket?: Ticket;
  } | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  // Ref pour contrôler l'instance du scanner
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handleSafeExit = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
        try { scannerRef.current.clear(); } catch(e) {}
      } catch (err) {
        console.warn("Stop on exit failed", err);
      }
    }
    navigate(-1);
  };

  const handleScanSuccess = (decodedText: string) => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().then(() => {
         if (isMountedRef.current) {
             try { scannerRef.current?.clear(); } catch(e) {}
             setCameraActive(false);
         }
      }).catch(err => console.error("Erreur stop scan success", err));
    } else {
      if (isMountedRef.current) setCameraActive(false);
    }

    try {
        const payload = JSON.parse(decodedText);
        if (payload.eventId && payload.ticketId) {
            if (payload.eventId !== eventId) {
                setScanResult({ success: false, message: "Ce ticket appartient à un autre événement." });
                return;
            }
            const outcome = scanTicket(eventId!, payload.ticketId);
            setScanResult(outcome);
        } else {
            setScanResult({ success: false, message: "Format QR Code invalide." });
        }
    } catch (e) {
        setScanResult({ success: false, message: "Erreur de lecture : QR Code non reconnu." });
    }
  };

  useEffect(() => {
    const startScanner = async () => {
      if (!cameraActive || scanResult || !isMountedRef.current) return;

      if (scannerRef.current) {
          try {
              if (scannerRef.current.isScanning) {
                  await scannerRef.current.stop();
              }
              scannerRef.current.clear();
          } catch(e) { /* ignore */ }
      }

      try {
        // Mode Standard
        const html5QrCode = new Html5Qrcode("reader", { 
            verbose: false 
        });
        scannerRef.current = html5QrCode;

        // Configuration Robuste avec qrbox responsive
        const config = { 
          fps: 15, // Un bon équilibre
          qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
             // On utilise 70% de la plus petite dimension pour la zone de scan
             const minEdgePercentage = 0.7; 
             const minEdgeSize = Math.min(viewfinderWidth, viewfinderHeight);
             const qrboxSize = Math.floor(minEdgeSize * minEdgePercentage);
             return {
                 width: qrboxSize,
                 height: qrboxSize,
             };
          },
          aspectRatio: 1.0, 
          videoConstraints: {
             facingMode: "environment", // Caméra arrière préférée
             focusMode: "continuous" // Tentative d'autofocus
          }
        };

        try {
          await html5QrCode.start(
            { facingMode: "environment" }, 
            config, 
            (text) => { if(isMountedRef.current) handleScanSuccess(text) },
            () => {} 
          );
        } catch (envError) {
          console.warn("Switch to user camera", envError);
          if(!isMountedRef.current) return;
          
          await html5QrCode.start(
            { facingMode: "user" }, 
            config, 
            (text) => { if(isMountedRef.current) handleScanSuccess(text) },
            () => {}
          );
        }

      } catch (err) {
        console.error("Erreur fatale caméra:", err);
        if (isMountedRef.current) {
            setCameraError("Impossible d'accéder à la caméra.");
            setCameraActive(false);
        }
      }
    };

    if (cameraActive) {
      const timer = setTimeout(startScanner, 200); 
      return () => clearTimeout(timer);
    }

    return () => {
      if (scannerRef.current) {
        try {
            if (scannerRef.current.isScanning) {
                scannerRef.current.stop().catch(() => {});
            } else {
                scannerRef.current.clear();
            }
        } catch (e) {
            console.error("Cleanup safe error", e);
        }
      }
    };
  }, [cameraActive, scanResult]);

  const resetScanner = () => {
    setScanResult(null);
    setCameraActive(true);
  };

  return (
    <Layout title="Scanner un billet" showBack={false}> 
      <div className="absolute top-4 left-4 z-50">
          <button 
            onClick={handleSafeExit}
            aria-label="Retour"
            className="p-2 bg-white/20 hover:bg-white/30 rounded-full backdrop-blur-md text-white transition-colors"
          >
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
      </div>

      <div className="flex flex-col h-[75vh] w-full bg-black rounded-3xl overflow-hidden shadow-2xl relative border border-gray-800">
        {scanResult ? (
          <div className="absolute inset-0 z-50 bg-white flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in duration-300">
            {scanResult.success ? (
               <div className="flex flex-col items-center w-full text-center">
                  <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle size={64} className="text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Ticket Valide !</h2>
                  <p className="text-gray-600 mb-6">{scanResult.message}</p>
                  {scanResult.ticket && (
                    <div className="bg-gray-50 p-6 rounded-2xl w-full border border-gray-200 mb-8">
                       <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Invité</p>
                       <p className="text-2xl font-black text-gray-900 mb-3">{scanResult.ticket.guestName}</p>
                       <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold ${
                         scanResult.ticket.type === 'VIP' ? 'bg-amber-100 text-amber-700' : 'bg-primary-100 text-primary-700'
                       }`}>
                         {scanResult.ticket.type}
                       </span>
                    </div>
                  )}
               </div>
            ) : (
                <div className="flex flex-col items-center w-full text-center">
                   <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mb-6">
                     <XCircle size={64} className="text-red-600" />
                   </div>
                   <h2 className="text-2xl font-bold text-gray-900 mb-2">Erreur</h2>
                   <p className="text-red-600 font-medium mb-8 bg-red-50 p-4 rounded-xl">{scanResult.message}</p>
                </div>
            )}
            <Button onClick={resetScanner} fullWidth className="mt-auto">
               <RefreshCw size={20} className="mr-2" /> Scanner un autre
            </Button>
          </div>
        ) : (
          <div className="relative w-full h-full flex flex-col bg-black items-center justify-center overflow-hidden">
             {!cameraActive ? (
               <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900 p-8 text-center z-30">
                  <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mb-6 animate-pulse">
                    <Camera size={40} className="text-white" />
                  </div>
                  <h3 className="text-white text-xl font-bold mb-3">Scanner de Tickets</h3>
                  <p className="text-gray-400 mb-8 text-sm">Cliquez pour activer la caméra.</p>
                  {cameraError && (
                    <div className="mb-6 p-3 bg-red-900/50 border border-red-500/50 rounded-lg text-red-200 text-sm flex items-center gap-2">
                      <AlertTriangle size={16} /> {cameraError}
                    </div>
                  )}
                  <Button onClick={() => { setCameraError(null); setCameraActive(true); }} className="bg-primary-600 hover:bg-primary-500 text-white border-none shadow-[0_0_20px_rgba(124,58,237,0.5)]">
                    <Power size={20} className="mr-2" /> Activer la caméra
                  </Button>
               </div>
             ) : (
               <>
                 <div id="reader" className="w-full h-full bg-black"></div>
                 
                 {/* Overlay Visuel - Cadre de visée */}
                 <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center z-20">
                    {/* Le cadre doit correspondre visuellement à la qrbox définie dans le code (70% de la plus petite dimension) */}
                    <div className="relative w-[70vw] h-[70vw] max-w-[300px] max-h-[300px] border border-white/40 rounded-xl overflow-hidden shadow-[0_0_0_9999px_rgba(0,0,0,0.6)]">
                      <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary-500 rounded-tl-lg"></div>
                      <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary-500 rounded-tr-lg"></div>
                      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary-500 rounded-bl-lg"></div>
                      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary-500 rounded-br-lg"></div>
                      <div className="absolute w-full h-0.5 bg-red-500 shadow-[0_0_20px_rgba(239,68,68,1)] animate-[scan_2.5s_ease-in-out_infinite]"></div>
                    </div>
                    <p className="mt-8 text-white/90 font-medium bg-black/50 px-4 py-2 rounded-full backdrop-blur-md border border-white/10 text-sm">
                      Placez le code dans le cadre
                    </p>
                 </div>
                 
                 <div className="absolute top-4 right-4 z-50 pointer-events-auto">
                    <button onClick={() => setCameraActive(false)} aria-label="Fermer la caméra" className="bg-black/50 text-white p-2 rounded-full hover:bg-black/70 backdrop-blur-md">
                      <XCircle size={24} />
                    </button>
                 </div>
               </>
             )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0.8; }
          50% { opacity: 1; }
          100% { top: 100%; opacity: 0.8; }
        }
      `}</style>
      
      <div className="mt-6 text-center">
         <button onClick={handleSafeExit} className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
            Retour au tableau de bord
         </button>
      </div>
    </Layout>
  );
};

export default Scanner;