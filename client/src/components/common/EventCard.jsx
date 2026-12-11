import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Bookmark, Users, Ticket, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function EventCard({ event, onSaveToggle }) {
  const { savedEventIds, toggleSaveEvent } = useAuth();
  const isSaved = savedEventIds?.includes(event._id);

  const handleBookmarkClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await toggleSaveEvent(event._id);
      if (onSaveToggle) onSaveToggle(event._id);
    } catch (err) {
      console.error(err);
    }
  };

  const formattedDate = new Date(event.date).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
  });

  const formattedWeekday = new Date(event.date).toLocaleDateString('en-IN', {
    weekday: 'short',
  });

  return (
    <div className="group relative bg-white rounded-card overflow-hidden border border-outline-variant/40 shadow-sm hover:shadow-elevated transition-all duration-300 flex flex-col h-full transform hover:-translate-y-1">
      {/* Poster Image & Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-low">
        <img
          src={event.poster || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80'}
          alt={event.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

        {/* Top Left: Category Pill */}
        <div className="absolute top-3 left-3">
          <span
            className="inline-flex items-center px-2.5 py-1 rounded-pill text-[11px] font-bold text-white shadow-sm backdrop-blur-md"
            style={{ backgroundColor: event.category?.color || '#a23a00' }}
          >
            {event.category?.name || 'Community'}
          </span>
        </div>

        {/* Top Right: Bookmark Button */}
        <button
          onClick={handleBookmarkClick}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-200 ${
            isSaved
              ? 'bg-primary text-white scale-110 shadow-md'
              : 'bg-white/80 text-on-surface hover:bg-white hover:text-primary'
          }`}
          title={isSaved ? 'Remove from Saved' : 'Save Event'}
          aria-label="Save Event"
        >
          <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
        </button>

        {/* Bottom Bar on image: Date & Time */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-semibold">
          <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-pill">
            <Calendar className="w-3.5 h-3.5 text-amber-300" />
            <span>{formattedWeekday}, {formattedDate} • {event.time}</span>
          </div>

          <div className="bg-black/50 backdrop-blur-md px-2 py-1 rounded-pill text-[11px] font-medium flex items-center gap-1">
            <Users className="w-3 h-3 text-primary-light" />
            <span>{event.rsvpCount || 0}</span>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-5 flex flex-col flex-grow">
        {/* Ward & Ticket Pill */}
        <div className="flex items-center justify-between text-xs text-on-surface-variant mb-2">
          <div className="flex items-center gap-1 text-tertiary font-semibold truncate max-w-[70%]">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">
              {event.ward ? `Ward ${event.ward.number} — ${event.ward.name}` : event.venue}
            </span>
          </div>

          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-pill uppercase tracking-wider ${
              event.ticketType === 'free'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}
          >
            {event.ticketType === 'free' ? 'Free Entry' : `₹${event.ticketPrice || 'Paid'}`}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-headline font-bold text-base text-on-surface line-clamp-2 group-hover:text-primary transition-colors mb-2">
          <Link to={`/events/${event.slug || event._id}`}>
            {event.title}
          </Link>
        </h3>

        {/* Snippet Description */}
        <p className="text-xs text-on-surface-variant line-clamp-2 mb-4 flex-grow leading-relaxed">
          {event.description}
        </p>

        {/* Card Footer: Organizer & Action Link */}
        <div className="pt-3 border-t border-surface-low flex items-center justify-between text-xs mt-auto">
          <div className="flex items-center gap-2 truncate">
            <img
              src={event.organizer?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=60&auto=format&fit=crop&q=80'}
              alt={event.organizer?.name || 'Organizer'}
              className="w-5 h-5 rounded-full object-cover border border-outline-variant/40"
            />
            <span className="text-[11px] text-on-surface-variant font-medium truncate">
              {event.organizer?.name || 'Hassan Community'}
            </span>
          </div>

          <Link
            to={`/events/${event.slug || event._id}`}
            className="inline-flex items-center gap-0.5 font-bold text-primary hover:text-primary-container text-xs transition group-hover:translate-x-0.5"
          >
            <span>Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
