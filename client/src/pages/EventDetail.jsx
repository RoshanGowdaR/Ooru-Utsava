import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getEvent, getEvents, getEventRsvpStatus } from '../services/supabaseApi';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/common/EventCard';
import RSVPModal from '../components/common/RSVPModal';
import ShareModal from '../components/common/ShareModal';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Ticket,
  Bookmark,
  Share2,
  CalendarPlus,
  ArrowLeft,
  CheckCircle2,
  Building,
  Phone,
  Mail,
  ShieldCheck,
} from 'lucide-react';

export default function EventDetail() {
  const { slugOrId } = useParams();
  const navigate = useNavigate();
  const { user, savedEventIds, toggleSaveEvent, isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState(null);
  const [isRsvpModalOpen, setIsRsvpModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchEvent = async () => {
      setLoading(true);
      setFetchError('');
      try {
        const eventData = await getEvent(slugOrId);
        if (cancelled) return;
        setEvent(eventData);

        // Check RSVP status if authenticated
        if (isAuthenticated && user?.id) {
          try {
            const rsvpData = await getEventRsvpStatus(eventData._id, user.id);
            if (!cancelled) setRsvpStatus(rsvpData.status);
          } catch (e) {
            // ignore
          }
        } else {
          setRsvpStatus(null);
        }

        // Fetch related events
        if (eventData.category?._id) {
          const relRes = await getEvents({ category: eventData.category._id, limit: 3 });
          if (!cancelled) {
            setRelatedEvents(relRes.data.filter((e) => e._id !== eventData._id));
          }
        }
      } catch (err) {
        if (!cancelled) {
          if (err.message === 'Event not found') {
            setEvent(null);
          } else {
            setFetchError(err.message || 'Failed to load event');
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchEvent();
    return () => {
      cancelled = true;
    };
  }, [slugOrId, isAuthenticated, user?.id]);

  const isSaved = savedEventIds?.includes(event?._id);

  const handleSave = async () => {
    if (!event) return;
    try {
      await toggleSaveEvent(event._id);
    } catch (e) {
      console.error(e);
    }
  };

  // Generate .ics Calendar Download
  const handleAddToCalendar = () => {
    if (!event) return;
    const start = new Date(event.date);
    if (Number.isNaN(start.getTime())) return;
    const parsedEnd = event.endDate ? new Date(event.endDate) : null;
    const end =
      parsedEnd && !Number.isNaN(parsedEnd.getTime())
        ? parsedEnd
        : new Date(start.getTime() + 3 * 60 * 60 * 1000);

    const escapeIcs = (str) =>
      String(str || '')
        .replace(/\\/g, '\\\\')
        .replace(/\r/g, '')
        .replace(/\n/g, '\\n')
        .replace(/,/g, '\\,')
        .replace(/;/g, '\\;');

    const formatTime = (d) => d.toISOString().replace(/-|:|\.\d+/g, '');
    const icsData = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Ooru Utsava//Hassan Events//EN',
      'BEGIN:VEVENT',
      `SUMMARY:${escapeIcs(event.title)}`,
      `DESCRIPTION:${escapeIcs(event.description)}`,
      `LOCATION:${escapeIcs([event.venue, event.address].filter(Boolean).join(', '))}`,
      `DTSTART:${formatTime(start)}`,
      `DTEND:${formatTime(end)}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
    const objectUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.setAttribute('download', `${event.slug || 'event'}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(objectUrl);
  };

  if (loading) {
    return <LoadingSkeleton type="detail" />;
  }

  if (fetchError) {
    return (
      <div className="text-center py-20 space-y-3">
        <h2 className="text-xl font-bold text-rose-600">{fetchError}</h2>
        <Link to="/events" className="text-primary font-bold inline-block">
          ← Back to Events
        </Link>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-on-surface">Event not found</h2>
        <Link to="/events" className="text-primary font-bold mt-4 inline-block">
          ← Back to Events
        </Link>
      </div>
    );
  }

  const coordinates = event.location?.coordinates || [76.0968, 13.0072];
  // Leaflet expects [lat, lng] while GeoJSON is [lng, lat]
  const mapCenter = [coordinates[1], coordinates[0]];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Back navigation */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface-variant hover:text-primary transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to previous</span>
        </button>
      </div>

      {/* Hero Poster Banner */}
      <div className="relative rounded-3xl overflow-hidden aspect-[21/9] sm:aspect-[21/8] bg-surface-low shadow-elevated border border-outline-variant/30">
        <img
          src={event.poster || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80'}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        {/* Hero Overlay Top */}
        <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-3">
          <span
            className="px-3 py-1 rounded-pill text-xs font-bold text-white shadow-md backdrop-blur-md"
            style={{ backgroundColor: event.category?.color || '#a23a00' }}
          >
            {event.category?.name}
          </span>
          <span className="px-3 py-1 bg-black/60 text-white rounded-pill text-xs font-semibold backdrop-blur-md">
            {event.ticketType === 'free' ? 'Free Entry' : `Ticket: ₹${event.ticketPrice}`}
          </span>
        </div>

        {/* Hero Overlay Bottom */}
        <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 text-white space-y-2">
          <div className="flex items-center gap-2 text-amber-300 text-xs sm:text-sm font-semibold">
            <Calendar className="w-4 h-4" />
            <span>
              {new Date(event.date).toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}{' '}
              • {event.time}
            </span>
          </div>
          <h1 className="font-headline text-2xl sm:text-4xl lg:text-5xl font-extrabold leading-tight drop-shadow-md">
            {event.title}
          </h1>
        </div>
      </div>

      {/* Quick Action Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-outline-variant/40 shadow-sm flex flex-wrap items-center justify-between gap-4">
        {/* Attendees stats */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-light/40 text-primary flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="font-headline font-bold text-sm text-on-surface">
              {event.rsvpCount || 0} Citizens Attending
            </div>
            <div className="text-[11px] text-on-surface-variant">
              {event.capacity ? `Venue capacity: ${event.capacity} seats` : 'Open public attendance'}
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsRsvpModalOpen(true)}
            className={`px-5 py-2.5 rounded-pill text-xs font-bold transition shadow-sm flex items-center gap-1.5 ${
              rsvpStatus
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-primary text-white hover:bg-primary-container'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{rsvpStatus ? `Attending (${rsvpStatus})` : 'RSVP Now'}</span>
          </button>

          <button
            onClick={handleSave}
            className={`p-2.5 rounded-full border transition ${
              isSaved
                ? 'bg-primary text-white border-primary shadow-sm'
                : 'border-outline-variant/60 hover:bg-surface-low text-on-surface'
            }`}
            title={isSaved ? 'Remove from Saved' : 'Save Event'}
          >
            <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>

          <button
            onClick={handleAddToCalendar}
            className="px-3.5 py-2.5 rounded-pill border border-outline-variant/60 text-xs font-semibold text-on-surface hover:bg-surface-low transition flex items-center gap-1.5"
            title="Add to Google / Apple Calendar"
          >
            <CalendarPlus className="w-4 h-4 text-tertiary" />
            <span className="hidden sm:inline">Add to Calendar</span>
          </button>

          <button
            onClick={() => setIsShareModalOpen(true)}
            className="p-2.5 rounded-full border border-outline-variant/60 text-on-surface hover:bg-surface-low transition"
            title="Share with friends"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Layout: Left 2 Cols (Details) + Right 1 Col (Venue & Organizer) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Col: Description, Schedule, Tags */}
        <div className="lg:col-span-2 space-y-8">
          {/* About Event */}
          <section className="bg-white p-6 sm:p-8 rounded-2xl border border-outline-variant/40 shadow-sm space-y-4">
            <h2 className="font-headline font-bold text-xl text-on-surface">About This Event</h2>
            <div className="text-xs sm:text-sm text-on-surface leading-relaxed whitespace-pre-line space-y-3">
              {event.description}
            </div>

            {/* Tags */}
            {event.tags?.length > 0 && (
              <div className="pt-4 border-t border-surface-low flex flex-wrap gap-2">
                {event.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-surface-low text-on-surface-variant text-[11px] font-medium rounded-pill border border-outline-variant/40"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Time & Venue Summary Card */}
          <section className="bg-white p-6 rounded-2xl border border-outline-variant/40 shadow-sm space-y-4">
            <h3 className="font-headline font-bold text-base text-on-surface">Event Logistics</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-surface-low">
                <Clock className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-on-surface">Schedule</div>
                  <div className="text-on-surface-variant mt-0.5">
                    {event.time} {event.endTime ? `until ${event.endTime}` : ''}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-surface-low">
                <Ticket className="w-5 h-5 text-tertiary flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-on-surface">Admission</div>
                  <div className="text-on-surface-variant mt-0.5">
                    {event.ticketType === 'free' ? 'Free for all citizens' : `₹${event.ticketPrice} per person`}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Leaflet Map for Venue */}
          <section className="bg-white p-6 rounded-2xl border border-outline-variant/40 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-headline font-bold text-base text-on-surface">Venue Location</h3>
                <p className="text-xs text-on-surface-variant mt-0.5">{event.venue} • {event.address}</p>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapCenter[0]},${mapCenter[1]}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-primary hover:underline"
              >
                Open in Google Maps →
              </a>
            </div>

            <div className="h-72 rounded-xl overflow-hidden border border-outline-variant/30">
              <MapContainer
                center={mapCenter}
                zoom={14}
                scrollWheelZoom={false}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={mapCenter}>
                  <Popup>
                    <div className="text-xs">
                      <strong>{event.venue}</strong>
                      <br />
                      {event.address}
                    </div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          </section>
        </div>

        {/* Right Col: Ward & Organizer info */}
        <div className="space-y-6">
          {/* Ward Card */}
          {event.ward && (
            <div className="bg-white p-6 rounded-2xl border border-outline-variant/40 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-tertiary font-bold text-xs uppercase tracking-wider">
                <Building className="w-4 h-4" />
                <span>Municipal Jurisdiction</span>
              </div>
              <h4 className="font-headline font-bold text-base text-on-surface">
                Ward {event.ward.number} — {event.ward.name}
              </h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {event.ward.area || 'Hassan City Municipal Council territory'}
              </p>
              <Link
                to={`/events?ward=${event.ward.number}`}
                className="inline-block text-xs font-bold text-tertiary hover:underline pt-2"
              >
                See all events in this ward →
              </Link>
            </div>
          )}

          {/* Organizer Card */}
          <div className="bg-white p-6 rounded-2xl border border-outline-variant/40 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Event Organizer</span>
            </div>

            <div className="flex items-center gap-3">
              <img
                src={event.organizer?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80'}
                alt={event.organizer?.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-primary/20"
              />
              <div>
                <h4 className="font-headline font-bold text-sm text-on-surface">
                  {event.organizer?.name || 'Hassan Community Committee'}
                </h4>
                <p className="text-[11px] text-on-surface-variant">Verified Community Organizer</p>
              </div>
            </div>

            {event.organizer?.bio && (
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {event.organizer.bio}
              </p>
            )}

            <div className="pt-2 border-t border-surface-low space-y-1.5 text-xs text-on-surface-variant">
              {event.organizer?.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-primary" />
                  <span>{event.organizer.phone}</span>
                </div>
              )}
              {event.organizer?.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-primary" />
                  <span>{event.organizer.email}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Events Carousel / Grid */}
      {relatedEvents.length > 0 && (
        <section className="pt-10 border-t border-outline-variant/30 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline font-bold text-xl sm:text-2xl text-on-surface">
                Related Celebrations in {event.category?.name}
              </h2>
              <p className="text-xs text-on-surface-variant mt-1">Explore similar upcoming events in Hassan</p>
            </div>
            <Link
              to={`/events?category=${event.category?.slug}`}
              className="text-xs font-bold text-primary hover:underline"
            >
              Browse Category →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedEvents.map((rel) => (
              <EventCard key={rel._id} event={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Modals */}
      <RSVPModal
        event={event}
        isOpen={isRsvpModalOpen}
        onClose={() => setIsRsvpModalOpen(false)}
        currentStatus={rsvpStatus}
        onRsvpUpdated={(data) => {
          const wasRsvpd = Boolean(rsvpStatus);
          const nowRsvpd = Boolean(data.isRsvpd);
          const delta = !wasRsvpd && nowRsvpd ? 1 : wasRsvpd && !nowRsvpd ? -1 : 0;
          setRsvpStatus(data.status);
          setEvent((prev) => ({
            ...prev,
            rsvpCount: Math.max(0, (prev.rsvpCount || 0) + delta),
          }));
        }}
      />

      <ShareModal
        event={event}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />
    </div>
  );
}
