import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { KARNATAKA_DISTRICTS } from '../constants/karnatakaDistricts';
import {
  getAdminStats,
  getPendingEvents,
  updateEventStatus,
  getAllAdminEvents,
  toggleEventFeatured,
  adminDeleteEvent,
  getFestivals,
  createFestival,
  deleteFestival,
  getAdminUsers,
  updateUserRole,
} from '../services/supabaseApi';
import {
  ShieldAlert,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Calendar,
  Flame,
  Star,
  Trash2,
  PlusCircle,
  Search,
  ExternalLink,
} from 'lucide-react';

export default function AdminPanel() {
  const { isAdmin, user } = useAuth();
  const [activeTab, setActiveTab] = useState('pending');
  const [stats, setStats] = useState(null);
  const [pendingEvents, setPendingEvents] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [festivals, setFestivals] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [eventSearch, setEventSearch] = useState('');
  const [eventStatusFilter, setEventStatusFilter] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // New Festival Modal / Form state
  const [showFestivalForm, setShowFestivalForm] = useState(false);
  const [festivalForm, setFestivalForm] = useState({
    name: '',
    district: 'Hassan',
    startDate: '',
    endDate: '',
    location: '',
    heroImage: '',
    description: '',
    history: '',
    significance: '',
    facilities: '',
    isFeatured: false,
  });

  const showToast = (msg) => {
    setErrorMsg('');
    setActionMsg(msg);
    setTimeout(() => setActionMsg(''), 3500);
  };

  const fetchAdminData = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    try {
      const [statsData, pendingList, eventsList, festsList, usersData] = await Promise.all([
        getAdminStats(),
        getPendingEvents(),
        getAllAdminEvents({ status: eventStatusFilter, search: eventSearch }),
        getFestivals({ sort: 'date' }),
        getAdminUsers(),
      ]);
      setStats(statsData);
      setPendingEvents(pendingList);
      setAllEvents(eventsList);
      setFestivals(festsList);
      setUsersList(usersData);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, eventStatusFilter, eventSearch]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleStatusUpdate = async (id, status) => {
    let rejectReason = '';
    if (status === 'rejected') {
      const reason = window.prompt('Optional rejection reason for the organizer:', '');
      if (reason === null) return;
      rejectReason = reason.trim();
    }
    try {
      await updateEventStatus(id, status, rejectReason);
      showToast(`Event ${status} successfully!`);
      await fetchAdminData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update status');
    }
  };

  const handleToggleFeatured = async (evt) => {
    try {
      await toggleEventFeatured(evt._id, !evt.isFeatured);
      showToast(evt.isFeatured ? 'Removed from Featured' : 'Marked as Featured!');
      await fetchAdminData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to toggle featured flag');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Permanently delete this event?')) return;
    try {
      await adminDeleteEvent(id);
      showToast('Event deleted');
      await fetchAdminData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete event');
    }
  };

  const handleCreateFestival = async (e) => {
    e.preventDefault();
    try {
      await createFestival({
        ...festivalForm,
        facilities: festivalForm.facilities
          ? festivalForm.facilities.split(',').map((f) => f.trim()).filter(Boolean)
          : [],
      });
      setShowFestivalForm(false);
      setFestivalForm({
        name: '',
        district: 'Hassan',
        startDate: '',
        endDate: '',
        location: '',
        heroImage: '',
        description: '',
        history: '',
        significance: '',
        facilities: '',
        isFeatured: false,
      });
      showToast('Karnataka festival published!');
      await fetchAdminData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to create festival');
    }
  };

  const handleDeleteFestival = async (id) => {
    if (!window.confirm('Delete this festival from directory?')) return;
    try {
      await deleteFestival(id);
      showToast('Festival deleted');
      await fetchAdminData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete festival');
    }
  };

  const handleRoleChange = async (targetUserId, newRole) => {
    if (targetUserId === user?.id && newRole !== 'admin') {
      if (!window.confirm('Are you sure you want to remove your own admin privileges?')) return;
    }
    try {
      await updateUserRole(targetUserId, newRole);
      showToast(`Updated user role to ${newRole}`);
      await fetchAdminData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update user role');
    }
  };

  const filteredUsers = usersList.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.role || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-outline-variant/30 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-secondary font-bold uppercase tracking-wider mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>Ooru Utsava Administration</span>
          </div>
          <h1 className="font-headline text-3xl font-extrabold text-on-surface">
            Admin Control Center
          </h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Moderate events, curate Karnataka festivals, feature highlights, and manage user roles
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveTab('festivals');
            setShowFestivalForm(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-pill shadow hover:bg-primary-container transition self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Karnataka Festival</span>
        </button>
      </div>

      {actionMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200">
          {actionMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-rose-50 text-rose-700 text-xs font-bold rounded-xl border border-rose-200">
          {errorMsg}
        </div>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-outline-variant/40 shadow-xs">
            <span className="text-[11px] text-on-surface-variant">Total Events</span>
            <div className="font-headline text-2xl font-bold text-on-surface mt-1">{stats.totalEvents}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-outline-variant/40 shadow-xs">
            <span className="text-[11px] text-emerald-600 font-semibold">Approved</span>
            <div className="font-headline text-2xl font-bold text-emerald-600 mt-1">{stats.approvedEvents}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-outline-variant/40 shadow-xs">
            <span className="text-[11px] text-amber-600 font-semibold">Pending Review</span>
            <div className="font-headline text-2xl font-bold text-amber-600 mt-1">{stats.pendingEvents}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-outline-variant/40 shadow-xs">
            <span className="text-[11px] text-on-surface-variant">Registered Users</span>
            <div className="font-headline text-2xl font-bold text-on-surface mt-1">{stats.totalUsers}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-outline-variant/40 shadow-xs">
            <span className="text-[11px] text-on-surface-variant">Karnataka Festivals</span>
            <div className="font-headline text-2xl font-bold text-secondary mt-1">{festivals.length}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-outline-variant/40 shadow-xs">
            <span className="text-[11px] text-on-surface-variant">Wards / Categories</span>
            <div className="font-headline text-2xl font-bold text-primary mt-1">
              {stats.totalWards}/{stats.totalCategories}
            </div>
          </div>
        </div>
      )}

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-outline-variant/30 pb-3">
        {[
          { id: 'pending', label: `Pending Queue (${pendingEvents.length})`, icon: Clock },
          { id: 'events', label: `All Events (${allEvents.length})`, icon: Calendar },
          { id: 'festivals', label: `Festivals (${festivals.length})`, icon: Flame },
          { id: 'users', label: `Users & Roles (${usersList.length})`, icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-pill text-xs font-bold flex items-center gap-1.5 transition ${
                active
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white text-on-surface-variant border border-outline-variant/50 hover:text-primary'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PENDING QUEUE */}
      {activeTab === 'pending' && (
        <div className="bg-white rounded-2xl border border-outline-variant/40 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-surface-low flex items-center justify-between">
            <h3 className="font-headline font-bold text-base text-on-surface flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" />
              <span>Pending Events Queue</span>
            </h3>
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-pill">
              {pendingEvents.length} awaiting review
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-on-surface-variant">
              Loading moderation queue...
            </div>
          ) : pendingEvents.length === 0 ? (
            <div className="text-center py-12 space-y-2 text-on-surface-variant">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
              <h4 className="font-bold text-sm text-on-surface">Queue is Clear</h4>
              <p className="text-xs text-on-surface-variant">
                All submitted community events have been reviewed.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-surface-low">
              {pendingEvents.map((evt) => (
                <div
                  key={evt._id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 rounded-pill text-[10px] font-bold bg-amber-100 text-amber-800">
                      Pending Review
                    </span>
                    <h4 className="font-headline font-bold text-base text-on-surface">
                      {evt.title}
                    </h4>
                    <p className="text-xs text-on-surface-variant">
                      Organizer: <strong>{evt.organizer?.name}</strong> • Ward {evt.ward?.number} • {evt.venue}
                    </p>
                    <p className="text-xs text-on-surface-variant line-clamp-2 mt-1">
                      {evt.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(evt._id, 'approved')}
                      className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-pill hover:bg-emerald-700 transition flex items-center gap-1"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(evt._id, 'rejected')}
                      className="px-4 py-2 bg-rose-50 text-rose-600 text-xs font-bold rounded-pill hover:bg-rose-100 transition flex items-center gap-1 border border-rose-200"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ALL EVENTS MANAGEMENT */}
      {activeTab === 'events' && (
        <div className="bg-white rounded-2xl border border-outline-variant/40 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-surface-low flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-headline font-bold text-base text-on-surface">All Platform Events</h3>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={eventSearch}
                  onChange={(e) => setEventSearch(e.target.value)}
                  placeholder="Search events..."
                  className="pl-8 pr-3 py-1.5 border border-outline-variant/60 rounded-lg focus:outline-none focus:border-primary"
                />
              </div>
              <select
                aria-label="Filter events by status"
                value={eventStatusFilter}
                onChange={(e) => setEventStatusFilter(e.target.value)}
                className="p-1.5 border border-outline-variant/60 rounded-lg bg-white"
              >
                <option value="">All Statuses</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-surface-low">
            {allEvents.map((evt) => (
              <div key={evt._id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-pill text-[10px] font-bold capitalize ${
                        evt.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : evt.status === 'rejected'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {evt.status}
                    </span>
                    {evt.isFeatured && (
                      <span className="px-2 py-0.5 rounded-pill text-[10px] font-bold bg-amber-400 text-black">
                        Featured
                      </span>
                    )}
                    <span className="text-[11px] text-on-surface-variant">
                      {new Date(evt.date).toLocaleDateString('en-IN')} • {evt.rsvpCount} RSVPs
                    </span>
                  </div>
                  <h4 className="font-headline font-bold text-sm text-on-surface">{evt.title}</h4>
                  <p className="text-[11px] text-on-surface-variant">
                    {evt.venue} • Organizer: {evt.organizer?.name}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(evt)}
                    className={`px-3 py-1.5 rounded-pill text-xs font-bold border transition flex items-center gap-1 ${
                      evt.isFeatured
                        ? 'bg-amber-100 border-amber-300 text-amber-900'
                        : 'border-outline-variant/60 text-on-surface-variant hover:bg-surface-low'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5" />
                    <span>{evt.isFeatured ? 'Unfeature' : 'Feature'}</span>
                  </button>

                  {evt.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(evt._id, 'approved')}
                      className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-pill hover:bg-emerald-700"
                    >
                      Approve
                    </button>
                  )}

                  {evt.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => handleStatusUpdate(evt._id, 'rejected')}
                      className="px-3 py-1.5 bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold rounded-pill hover:bg-rose-100"
                    >
                      Reject
                    </button>
                  )}

                  <Link
                    to={`/events/${evt.slug || evt._id}`}
                    className="p-2 border border-outline-variant/60 rounded-lg hover:bg-surface-low text-on-surface"
                    title="View Event"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(evt._id)}
                    className="p-2 border border-rose-200 rounded-lg hover:bg-rose-50 text-rose-600"
                    title="Delete Event"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: FESTIVALS MANAGER */}
      {activeTab === 'festivals' && (
        <div className="space-y-6">
          {showFestivalForm && (
            <form
              onSubmit={handleCreateFestival}
              className="bg-white p-6 rounded-2xl border border-outline-variant/40 shadow-sm space-y-4 text-xs"
            >
              <div className="flex items-center justify-between border-b border-surface-low pb-3">
                <h3 className="font-headline font-bold text-base text-on-surface">
                  Add New Karnataka Festival
                </h3>
                <button
                  type="button"
                  onClick={() => setShowFestivalForm(false)}
                  className="text-on-surface-variant hover:text-on-surface font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1">Festival Name *</label>
                  <input
                    type="text"
                    required
                    value={festivalForm.name}
                    onChange={(e) => setFestivalForm({ ...festivalForm, name: e.target.value })}
                    placeholder="e.g. Mysuru Dasara Nada Habba 2027"
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">District *</label>
                  <select
                    aria-label="Festival District"
                    value={festivalForm.district}
                    onChange={(e) => setFestivalForm({ ...festivalForm, district: e.target.value })}
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl bg-white"
                  >
                    {KARNATAKA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={festivalForm.startDate}
                    onChange={(e) => setFestivalForm({ ...festivalForm, startDate: e.target.value })}
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">End Date *</label>
                  <input
                    type="date"
                    required
                    value={festivalForm.endDate}
                    onChange={(e) => setFestivalForm({ ...festivalForm, endDate: e.target.value })}
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    value={festivalForm.location}
                    onChange={(e) => setFestivalForm({ ...festivalForm, location: e.target.value })}
                    placeholder="Temple / Palace Grounds"
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Hero Image URL</label>
                <input
                  type="url"
                  value={festivalForm.heroImage}
                  onChange={(e) => setFestivalForm({ ...festivalForm, heroImage: e.target.value })}
                  placeholder="https://ssqmsaiycdlyqqucgtqs.supabase.co/storage/v1/object/public/festival-images/..."
                  className="w-full p-2.5 border border-outline-variant/60 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={festivalForm.description}
                  onChange={(e) => setFestivalForm({ ...festivalForm, description: e.target.value })}
                  className="w-full p-2.5 border border-outline-variant/60 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1">Heritage & History</label>
                  <textarea
                    rows={2}
                    value={festivalForm.history}
                    onChange={(e) => setFestivalForm({ ...festivalForm, history: e.target.value })}
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Cultural Significance</label>
                  <textarea
                    rows={2}
                    value={festivalForm.significance}
                    onChange={(e) => setFestivalForm({ ...festivalForm, significance: e.target.value })}
                    className="w-full p-2.5 border border-outline-variant/60 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <input
                  type="text"
                  value={festivalForm.facilities}
                  onChange={(e) => setFestivalForm({ ...festivalForm, facilities: e.target.value })}
                  placeholder="Facilities (comma-separated, e.g. KSRTC Shuttles, Free Prasadam)"
                  className="flex-1 p-2.5 border border-outline-variant/60 rounded-xl"
                />
                <label className="inline-flex items-center gap-2 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={festivalForm.isFeatured}
                    onChange={(e) => setFestivalForm({ ...festivalForm, isFeatured: e.target.checked })}
                  />
                  <span>Featured Spotlight</span>
                </label>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowFestivalForm(false)}
                  className="px-4 py-2 border border-outline-variant/60 rounded-pill font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary text-white rounded-pill font-bold hover:bg-primary-container"
                >
                  Publish Festival
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-2xl border border-outline-variant/40 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-surface-low flex items-center justify-between">
              <h3 className="font-headline font-bold text-base text-on-surface">
                Karnataka Festivals Directory ({festivals.length})
              </h3>
              {!showFestivalForm && (
                <button
                  type="button"
                  onClick={() => setShowFestivalForm(true)}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  + Add Festival
                </button>
              )}
            </div>

            <div className="divide-y divide-surface-low">
              {festivals.map((f) => (
                <div key={f._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={f.heroImage}
                      alt={f.name}
                      className="w-14 h-14 rounded-xl object-cover border border-outline-variant/40 flex-shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-pill text-[10px] font-bold bg-primary/10 text-primary">
                          {f.district}
                        </span>
                        <span className="text-[11px] text-on-surface-variant">
                          {new Date(f.startDate).toLocaleDateString('en-IN')} –{' '}
                          {new Date(f.endDate).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <h4 className="font-headline font-bold text-sm text-on-surface mt-0.5">{f.name}</h4>
                      <p className="text-[11px] text-on-surface-variant">{f.location}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <Link
                      to={`/festivals/${f.slug}`}
                      className="p-2 border border-outline-variant/60 rounded-lg hover:bg-surface-low text-on-surface"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteFestival(f._id)}
                      className="p-2 border border-rose-200 rounded-lg hover:bg-rose-50 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: USERS & ROLES */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-outline-variant/40 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-surface-low flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-headline font-bold text-base text-on-surface">
              Registered Users & Permissions
            </h3>
            <div className="relative text-xs">
              <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search name, email, role..."
                className="pl-8 pr-3 py-1.5 border border-outline-variant/60 rounded-lg focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="divide-y divide-surface-low">
            {filteredUsers.map((u) => (
              <div key={u.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-headline font-bold text-sm text-on-surface">
                    {u.name} {u.id === user?.id && <span className="text-[10px] text-primary">(You)</span>}
                  </div>
                  <div className="text-xs text-on-surface-variant">
                    {u.email || 'No email'} {u.phone ? `• ${u.phone}` : ''}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-on-surface-variant font-medium">Role:</span>
                  <select
                    aria-label={`Role for ${u.name}`}
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    className="p-1.5 border border-outline-variant/60 rounded-lg bg-white font-semibold capitalize"
                  >
                    <option value="user">Citizen (user)</option>
                    <option value="organizer">Organizer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
