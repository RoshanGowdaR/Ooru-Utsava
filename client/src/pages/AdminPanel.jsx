import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getAdminStats,
  getPendingEvents,
  updateEventStatus,
} from '../services/supabaseApi';
import {
  ShieldAlert,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Calendar,
  Building,
  AlertCircle,
} from 'lucide-react';

export default function AdminPanel() {
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [pendingEvents, setPendingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');

  const fetchAdminData = async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    try {
      const [statsData, pendingList] = await Promise.all([
        getAdminStats(),
        getPendingEvents(),
      ]);
      setStats(statsData);
      setPendingEvents(pendingList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [isAdmin]);

  const handleStatusUpdate = async (id, status) => {
    let rejectReason = '';
    if (status === 'rejected') {
      const reason = window.prompt('Optional rejection reason for the organizer:', '');
      if (reason === null) return;
      rejectReason = reason.trim();
    }
    try {
      await updateEventStatus(id, status, rejectReason);
      setActionMsg(`Event ${status} successfully!`);
      await fetchAdminData();
      setTimeout(() => setActionMsg(''), 3000);
    } catch (err) {
      alert(err.message || 'Failed to update status');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-outline-variant/30 pb-6">
        <div className="flex items-center gap-2 text-xs text-secondary font-bold uppercase tracking-wider mb-1">
          <ShieldAlert className="w-4 h-4" />
          <span>Hassan Municipal Administration</span>
        </div>
        <h1 className="font-headline text-3xl font-extrabold text-on-surface">
          Admin Moderation Console
        </h1>
        <p className="text-xs text-on-surface-variant mt-1">
          Moderate community submissions, verify organizers, and oversee ward pulse
        </p>
      </div>

      {actionMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200">
          {actionMsg}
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
            <span className="text-[11px] text-amber-600 font-semibold">Pending</span>
            <div className="font-headline text-2xl font-bold text-amber-600 mt-1">{stats.pendingEvents}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-outline-variant/40 shadow-xs">
            <span className="text-[11px] text-on-surface-variant">Registered Users</span>
            <div className="font-headline text-2xl font-bold text-on-surface mt-1">{stats.totalUsers}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-outline-variant/40 shadow-xs">
            <span className="text-[11px] text-on-surface-variant">Hassan Wards</span>
            <div className="font-headline text-2xl font-bold text-tertiary mt-1">{stats.totalWards}</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-outline-variant/40 shadow-xs">
            <span className="text-[11px] text-on-surface-variant">Categories</span>
            <div className="font-headline text-2xl font-bold text-primary mt-1">{stats.totalCategories}</div>
          </div>
        </div>
      )}

      {/* Pending Moderation Queue */}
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
              All community events have been reviewed and approved for Hassan citizens.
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
                    Organizer: <strong>{evt.organizer?.name}</strong> ({evt.organizer?.email}) • Ward {evt.ward?.number}
                  </p>
                  <p className="text-xs text-on-surface-variant line-clamp-2 mt-1">
                    {evt.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleStatusUpdate(evt._id, 'approved')}
                    className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-pill hover:bg-emerald-700 transition flex items-center gap-1"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>

                  <button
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
    </div>
  );
}
