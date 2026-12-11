import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  getEvents,
  getCategories,
  getWards,
  createEvent,
  deleteEvent,
  parseCoordinates,
} from '../services/supabaseApi';
import { useAuth } from '../context/AuthContext';
import {
  PlusCircle,
  Calendar,
  Users,
  MapPin,
  Trash2,
  ExternalLink,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export default function OrganizerDashboard() {
  const { user, isOrganizer, isAdmin } = useAuth();
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    ward: '',
    date: '',
    time: '10:00 AM',
    endTime: '4:00 PM',
    venue: '',
    coordinates: '',
    address: '',
    poster: '',
    ticketType: 'free',
    ticketPrice: 0,
    tags: '',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const fetchOrganizerEvents = async () => {
    if (!user?.id || !isOrganizer) {
      setLoading(false);
      return;
    }
    try {
      const [evtRes, catList, wardList] = await Promise.all([
        getEvents({
          limit: 100,
          status: '',
          organizerId: isAdmin ? undefined : user.id,
        }),
        getCategories(),
        getWards(),
      ]);

      setEvents(evtRes.data);
      setCategories(catList);
      setWards(wardList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizerEvents();
  }, [user?.id, isOrganizer, isAdmin]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setFormSubmitting(true);

    try {
      const parsedCoords = parseCoordinates(formData.coordinates);
      if (!parsedCoords) {
        setFormError('Please enter exact Location Coordinates as "latitude, longitude" (e.g. 13.0211, 76.0945).');
        setFormSubmitting(false);
        return;
      }

      const posterUrl = formData.poster.trim();
      if (!posterUrl) {
        setFormError('Please enter a Poster Image URL.');
        setFormSubmitting(false);
        return;
      }

      const payload = {
        ...formData,
        venue: formData.venue.trim(),
        address: formData.address.trim(),
        latitude: parsedCoords.latitude,
        longitude: parsedCoords.longitude,
        tags: formData.tags ? formData.tags.split(',').map((t) => t.trim()) : [],
        poster: posterUrl,
      };

      const created = await createEvent(payload, user);
      if (created) {
        setFormSuccess(
          created.status === 'approved'
            ? 'Event published successfully!'
            : 'Event submitted for admin approval!'
        );
        setShowCreateModal(false);
        await fetchOrganizerEvents();
        // Reset form
        setFormData({
          title: '',
          description: '',
          category: '',
          ward: '',
          date: '',
          time: '10:00 AM',
          endTime: '4:00 PM',
          venue: '',
          coordinates: '',
          address: '',
          poster: '',
          ticketType: 'free',
          ticketPrice: 0,
          tags: '',
        });
      }
    } catch (err) {
      setFormError(err.message || 'Failed to create event');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await deleteEvent(id);
      setEvents((prev) => prev.filter((e) => e._id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete event');
    }
  };

  const totalRsvps = events.reduce((acc, curr) => acc + (curr.rsvpCount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/30 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-on-surface-variant mb-1">
            <span>Organizer Portal</span>
            <span>•</span>
            <span className="text-primary font-bold">{user?.name}</span>
          </div>
          <h1 className="font-headline text-3xl font-extrabold text-on-surface">
            My Events & Dashboards
          </h1>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-pill hover:bg-primary-container shadow transition transform hover:-translate-y-0.5 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Post New Event</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {formSuccess && (
        <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200 flex items-center justify-between">
          <span>{formSuccess}</span>
          <button type="button" onClick={() => setFormSuccess('')} className="text-emerald-700 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-outline-variant/40 shadow-sm">
          <div className="text-xs text-on-surface-variant font-medium">My Active Events</div>
          <div className="font-headline text-3xl font-bold text-on-surface mt-2">{events.length}</div>
          <div className="text-[11px] text-tertiary font-semibold mt-1">Listed on Hassan Portal</div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-outline-variant/40 shadow-sm">
          <div className="text-xs text-on-surface-variant font-medium">Citizen RSVPs Received</div>
          <div className="font-headline text-3xl font-bold text-primary mt-2">{totalRsvps}</div>
          <div className="text-[11px] text-on-surface-variant mt-1">Total attendee confirmations</div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-outline-variant/40 shadow-sm">
          <div className="text-xs text-on-surface-variant font-medium">Verification Status</div>
          <div className="font-headline text-xl font-bold text-emerald-600 mt-2 flex items-center gap-1.5">
            <CheckCircle className="w-5 h-5" />
            <span>Verified Organizer</span>
          </div>
          <div className="text-[11px] text-on-surface-variant mt-1">
            {isAdmin ? 'Admin instant publishing active' : 'New events require admin approval'}
          </div>
        </div>
      </div>

      {/* Events Table / Cards */}
      <div className="bg-white rounded-2xl border border-outline-variant/40 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-surface-low flex items-center justify-between">
          <h3 className="font-headline font-bold text-base text-on-surface">Manage Published Events</h3>
          <span className="text-xs text-on-surface-variant">{events.length} items</span>
        </div>

        {loading ? (
          <div className="p-6 text-center text-xs text-on-surface-variant">Loading your events...</div>
        ) : events.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <Calendar className="w-10 h-10 text-on-surface-variant/40 mx-auto" />
            <p className="text-xs text-on-surface-variant">You have not published any events yet.</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-xs font-bold text-primary hover:underline"
            >
              + Create your first event
            </button>
          </div>
        ) : (
          <div className="divide-y divide-surface-low">
            {events.map((evt) => (
              <div
                key={evt._id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-low/40 transition"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={evt.poster || 'https://ssqmsaiycdlyqqucgtqs.supabase.co/storage/v1/object/public/festival-images/yakshagana.jpg'}
                    alt={evt.title}
                    className="w-16 h-16 rounded-xl object-cover border border-outline-variant/40 flex-shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-pill text-[10px] font-bold bg-primary-light/40 text-primary">
                        {evt.category?.name || 'Event'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-pill text-[10px] font-bold capitalize ${
                          evt.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-700'
                            : evt.status === 'rejected'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {evt.status || 'pending'}
                      </span>
                      <span className="text-xs text-on-surface-variant">
                        {new Date(evt.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} • {evt.time}
                      </span>
                    </div>
                    <h4 className="font-headline font-bold text-sm text-on-surface">
                      {evt.title}
                    </h4>
                    {evt.status === 'rejected' && evt.rejectReason && (
                      <p className="text-[11px] text-rose-600">Reason: {evt.rejectReason}</p>
                    )}
                    <p className="text-[11px] text-on-surface-variant flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-tertiary" />
                      <span>{evt.venue} {evt.ward ? `(Ward ${evt.ward.number})` : ''}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <div className="text-right mr-2 hidden sm:block">
                    <div className="text-xs font-bold text-primary flex items-center gap-1 justify-end">
                      <Users className="w-3.5 h-3.5" />
                      <span>{evt.rsvpCount || 0} RSVPs</span>
                    </div>
                    <div className="text-[10px] text-on-surface-variant capitalize">{evt.ticketType}</div>
                  </div>

                  <Link
                    to={`/events/${evt.slug || evt._id}`}
                    className="p-2 border border-outline-variant/60 rounded-lg hover:bg-surface-low text-on-surface transition"
                    title="View public page"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>

                  <button
                    onClick={() => handleDelete(evt._id)}
                    className="p-2 border border-rose-200 rounded-lg hover:bg-rose-50 text-rose-600 transition"
                    title="Delete event"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Event Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-outline-variant/30 relative my-8">
            <div className="flex items-center justify-between border-b border-surface-low pb-4 mb-6">
              <div>
                <h3 className="font-headline font-bold text-xl text-on-surface">Publish New Event</h3>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Submit details for Hassan citizens and cultural enthusiasts
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-on-surface-variant hover:text-on-surface text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mb-4 flex items-center gap-2 p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200">
                <AlertCircle className="w-4 h-4" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-on-surface mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Hassan Grand Folk Janapada Mela"
                  className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-on-surface mb-1">Category *</label>
                  <select
                    aria-label="Select Category"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary bg-white"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-on-surface mb-1">Hassan Ward *</label>
                  <select
                    aria-label="Select Ward"
                    required
                    value={formData.ward}
                    onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary bg-white"
                  >
                    <option value="">Select Ward</option>
                    {wards.map((w) => (
                      <option key={w._id} value={w._id}>
                        Ward {w.number} — {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-on-surface mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block font-bold text-on-surface mb-1">Start Time *</label>
                  <input
                    type="text"
                    required
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    placeholder="e.g. 6:30 PM"
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block font-bold text-on-surface mb-1">End Time</label>
                  <input
                    type="text"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    placeholder="e.g. 10:00 PM"
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-on-surface mb-1">Location Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    placeholder="e.g. MCE Hassan"
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block font-bold text-on-surface mb-1">Location Exact Coordinates (Lat, Lng) *</label>
                  <input
                    type="text"
                    required
                    value={formData.coordinates}
                    onChange={(e) => setFormData({ ...formData, coordinates: e.target.value })}
                    placeholder="e.g. 13.0211, 76.0945"
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
                  />
                  {(() => {
                    const parsed = parseCoordinates(formData.coordinates);
                    if (!formData.coordinates.trim()) {
                      return (
                        <p className="text-[11px] text-on-surface-variant mt-1">
                          Right-click the spot on Google Maps, click the coordinates to copy, and paste here.
                        </p>
                      );
                    }
                    if (!parsed) {
                      return (
                        <p className="text-[11px] text-error mt-1">
                          Invalid format. Enter decimal Latitude, Longitude (e.g. 13.0211, 76.0945).
                        </p>
                      );
                    }
                    return (
                      <div className="flex items-center justify-between text-[11px] mt-1">
                        <span className="text-emerald-700 font-medium">
                          Pin: {parsed.latitude.toFixed(5)}, {parsed.longitude.toFixed(5)}
                        </span>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${parsed.latitude},${parsed.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary font-bold hover:underline inline-flex items-center gap-0.5"
                        >
                          Verify on Google Maps <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div>
                <label className="block font-bold text-on-surface mb-1">Full Address / Landmark *</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. Salagame Road, Ward 08, Hassan"
                  className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-on-surface mb-1">Ticket Type</label>
                  <select
                    aria-label="Ticket Type"
                    value={formData.ticketType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        ticketType: e.target.value,
                        ticketPrice: e.target.value === 'free' ? 0 : formData.ticketPrice,
                      })
                    }
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary bg-white"
                  >
                    <option value="free">Free Entry</option>
                    <option value="paid">Paid Ticket</option>
                  </select>
                </div>
                {formData.ticketType === 'paid' && (
                  <div>
                    <label className="block font-bold text-on-surface mb-1">Price (₹)</label>
                    <input
                      type="number"
                      value={formData.ticketPrice}
                      onChange={(e) => setFormData({ ...formData, ticketPrice: e.target.value })}
                      placeholder="e.g. 150"
                      className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-on-surface mb-1">Poster Image URL *</label>
                <input
                  type="url"
                  required
                  value={formData.poster}
                  onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                  placeholder="https://example.com/event-poster.jpg"
                  className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
                />
                <p className="text-[11px] text-on-surface-variant mt-1">
                  Enter a direct public image URL (http:// or https://) for the event banner.
                </p>
              </div>

              <div>
                <label className="block font-bold text-on-surface mb-1">Description *</label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the performance, rituals, chief guests, and facilities..."
                  className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block font-bold text-on-surface mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="Yakshagana, Free Entry, Malnad"
                  className="w-full p-2.5 border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-surface-low">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-5 py-2.5 border border-outline-variant/60 rounded-pill font-bold text-on-surface hover:bg-surface-low transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-6 py-2.5 bg-primary text-white font-bold rounded-pill shadow hover:bg-primary-container transition disabled:opacity-50"
                >
                  {formSubmitting ? 'Publishing...' : 'Publish Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
