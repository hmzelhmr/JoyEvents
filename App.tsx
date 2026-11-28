import React, { useEffect, PropsWithChildren } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { isAuthenticated } from './services/auth';
import { isCmsAuthenticated } from './services/cmsAuth';
import { initDemoData } from './services/storage';

// APP 1: Admin / Organizer
import Home from './pages/Home';
import CreateEvent from './pages/CreateEvent';
import EditEvent from './pages/EditEvent';
import EventDashboard from './pages/EventDashboard';
import Scanner from './pages/Scanner';
import Login from './pages/Login';
import Signup from './pages/Signup';

// APP 2: Public / Booking
import BookingHome from './pages/BookingHome';
import BookingEvent from './pages/BookingEvent';
import BookingSuccess from './pages/BookingSuccess';
import BookingOffers from './pages/BookingOffers';

// APP 3: CMS / Super Admin
import CMSLogin from './pages/CMSLogin';
import ManageOffers from './pages/ManageOffers';
import ManageBanners from './pages/ManageBanners';

// --- ROUTE GUARDS ---

// Wrapper pour protéger les routes Organisateur (App 1)
const OrganizerRoute = ({ children }: PropsWithChildren) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

// Wrapper pour protéger les routes CMS (App 3)
const CMSRoute = ({ children }: PropsWithChildren) => {
  if (!isCmsAuthenticated()) {
    return <Navigate to="/cms" replace />;
  }
  return <>{children}</>;
};

// Composant pour initialiser les données si vide
const DataInitializer = () => {
    useEffect(() => {
        initDemoData();
    }, []);
    return null;
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <DataInitializer />
      <Routes>
        {/* =========================================================
            APP 1 : ORGANISATEUR (Auth Standard)
           ========================================================= */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        <Route path="/" element={
          <OrganizerRoute>
            <Home />
          </OrganizerRoute>
        } />
        <Route path="/create" element={
          <OrganizerRoute>
            <CreateEvent />
          </OrganizerRoute>
        } />
        <Route path="/edit/:id" element={
          <OrganizerRoute>
            <EditEvent />
          </OrganizerRoute>
        } />
        <Route path="/event/:id" element={
          <OrganizerRoute>
            <EventDashboard />
          </OrganizerRoute>
        } />
        <Route path="/scan/:eventId" element={
          <OrganizerRoute>
            <Scanner />
          </OrganizerRoute>
        } />


        {/* =========================================================
            APP 2 : PUBLIC BOOKING (Ouvert)
           ========================================================= */}
        <Route path="/booking" element={<BookingHome />} />
        <Route path="/booking/event/:id" element={<BookingEvent />} />
        <Route path="/booking/success" element={<BookingSuccess />} />
        <Route path="/booking/offers" element={<BookingOffers />} />


        {/* =========================================================
            APP 3 : CMS / SUPER ADMIN (Auth Unique Séparée)
           ========================================================= */}
        
        {/* Route d'entrée pour le CMS (Login) */}
        <Route path="/cms" element={<CMSLogin />} />

        {/* Dashboard CMS Protégé */}
        <Route path="/cms/offers" element={
          <CMSRoute>
            <ManageOffers />
          </CMSRoute>
        } />
        <Route path="/cms/banners" element={
          <CMSRoute>
            <ManageBanners />
          </CMSRoute>
        } />


        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
};

export default App;