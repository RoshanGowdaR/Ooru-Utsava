import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Home from './pages/Home';
import EventsListing from './pages/EventsListing';
import EventDetail from './pages/EventDetail';
import FestivalDetail from './pages/FestivalDetail';
import CalendarView from './pages/CalendarView';
import SavedEvents from './pages/SavedEvents';
import Login from './pages/Login';
import Register from './pages/Register';
import OrganizerDashboard from './pages/OrganizerDashboard';
import AdminPanel from './pages/AdminPanel';
import NotFound from './pages/NotFound';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <div className="flex flex-col min-h-screen bg-surface">
      <ScrollToTop />
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<EventsListing />} />
          <Route path="/events/:slugOrId" element={<EventDetail />} />
          <Route path="/festivals/:slugOrId" element={<FestivalDetail />} />
          <Route path="/calendar" element={<CalendarView />} />
          <Route path="/saved" element={<SavedEvents />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<OrganizerDashboard />} />
          <Route path="/dashboard/create" element={<OrganizerDashboard />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
