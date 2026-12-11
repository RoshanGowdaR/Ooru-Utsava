import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getSavedEvents } from '../services/supabaseApi';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/common/EventCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { Bookmark, Sparkles } from 'lucide-react';

export default function SavedEvents() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [savedEvents, setSavedEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSaved = async () => {
      if (!isAuthenticated || !user?.id) {
        setLoading(false);
        return;
      }
      try {
        const list = await getSavedEvents(user.id);
        setSavedEvents(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSaved();
  }, [isAuthenticated, user?.id]);

  const handleRemove = (eventId) => {
    setSavedEvents((prev) => prev.filter((e) => e._id !== eventId));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-outline-variant/30 pb-6">
        <div className="flex items-center gap-2 text-xs text-on-surface-variant mb-2">
          <Link to="/" className="hover:text-primary transition">Home</Link>
          <span>/</span>
          <span className="font-semibold text-on-surface">Bookmarked Events</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-light/40 text-primary flex items-center justify-center">
            <Bookmark className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-headline text-3xl font-extrabold text-on-surface">
              My Saved Events
            </h1>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Quick access to celebrations and gatherings you bookmarked
            </p>
          </div>
        </div>
      </div>

      {!isAuthenticated ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-outline-variant/40 shadow-sm max-w-md mx-auto p-8 space-y-4">
          <Bookmark className="w-12 h-12 text-primary/40 mx-auto" />
          <h3 className="font-headline font-bold text-lg text-on-surface">
            Sign In to View Your Bookmarks
          </h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Create an account or sign in to save interesting events and sync them across your devices.
          </p>
          <Link
            to="/login?redirect=/saved"
            className="inline-block px-6 py-2.5 bg-primary text-white text-xs font-bold rounded-pill shadow hover:bg-primary-container transition"
          >
            Sign In / Register
          </Link>
        </div>
      ) : loading ? (
        <LoadingSkeleton count={3} />
      ) : savedEvents.length === 0 ? (
        <EmptyState
          title="No saved events yet"
          description="Click the bookmark icon on any event card to save it here for easy reference."
          actionText="Browse Events"
          onAction={() => navigate('/events')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {savedEvents.map((evt) => (
            <EventCard key={evt._id} event={evt} onSaveToggle={handleRemove} />
          ))}
        </div>
      )}
    </div>
  );
}
