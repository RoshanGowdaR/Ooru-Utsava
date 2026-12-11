import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, HeartHandshake, Sparkles, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { toggleOrUpdateRsvp } from '../../services/supabaseApi';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

export default function RSVPModal({ event, isOpen, onClose, onRsvpUpdated, currentStatus }) {
  const { isAuthenticated, user } = useAuth();
  const [selectedStatus, setSelectedStatus] = useState(currentStatus || 'going');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedStatus(currentStatus || 'going');
      setError('');
      setSuccessMsg('');
    }
  }, [isOpen, currentStatus]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (!isAuthenticated) return;
    setSubmitting(true);
    setError('');

    try {
      const res = await toggleOrUpdateRsvp(event._id, selectedStatus, user?.id);
      setSuccessMsg(res.message);
      if (res.data.isRsvpd) {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#a23a00', '#cb4a00', '#006860', '#FBBF24'],
        });
      }
      if (onRsvpUpdated) onRsvpUpdated(res.data);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.message || 'Failed to submit RSVP');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-card max-w-md w-full p-6 shadow-2xl border border-outline-variant/30 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-low transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-primary-light/40 text-primary rounded-full flex items-center justify-center mx-auto mb-3">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <h3 className="font-headline font-bold text-lg text-on-surface">Community RSVP</h3>
          <p className="text-xs text-on-surface-variant mt-1 line-clamp-1">{event.title}</p>
        </div>

        {!isAuthenticated ? (
          <div className="text-center py-4 space-y-4">
            <p className="text-xs text-on-surface-variant">
              Please sign in to confirm your attendance and get event updates.
            </p>
            <Link
              to={`/login?redirect=/events/${event.slug || event._id}`}
              className="inline-block w-full py-2.5 bg-primary text-white text-xs font-bold rounded-pill shadow hover:bg-primary-container transition"
            >
              Sign In to RSVP
            </Link>
          </div>
        ) : successMsg ? (
          <div className="text-center py-6 space-y-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto animate-bounce" />
            <p className="text-sm font-bold text-on-surface">{successMsg}</p>
          </div>
        ) : (
          <div className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-rose-50 text-rose-700 text-xs rounded-lg">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedStatus('going')}
                className={`p-4 rounded-xl border text-center transition-all ${
                  selectedStatus === 'going'
                    ? 'border-primary bg-primary/5 text-primary shadow-sm ring-2 ring-primary/20'
                    : 'border-outline-variant/50 hover:bg-surface-low text-on-surface'
                }`}
              >
                <div className="font-bold text-sm">🎉 Going</div>
                <div className="text-[11px] text-on-surface-variant mt-1">I will be there!</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedStatus('interested')}
                className={`p-4 rounded-xl border text-center transition-all ${
                  selectedStatus === 'interested'
                    ? 'border-tertiary bg-tertiary/5 text-tertiary shadow-sm ring-2 ring-tertiary/20'
                    : 'border-outline-variant/50 hover:bg-surface-low text-on-surface'
                }`}
              >
                <div className="font-bold text-sm">⭐ Interested</div>
                <div className="text-[11px] text-on-surface-variant mt-1">Keep me updated</div>
              </button>
            </div>

            <div className="p-3 bg-surface-low rounded-lg text-[11px] text-on-surface-variant flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <span>
                By RSVPing, this event is highlighted on your calendar and helps organizers prepare facilities for citizens.
              </span>
            </div>

            <button
              disabled={submitting}
              onClick={handleConfirm}
              className="w-full py-3 bg-primary text-white text-xs font-bold rounded-pill hover:bg-primary-container transition shadow-sm disabled:opacity-50"
            >
              {submitting ? 'Updating...' : currentStatus === selectedStatus ? 'Remove RSVP' : 'Confirm RSVP'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
