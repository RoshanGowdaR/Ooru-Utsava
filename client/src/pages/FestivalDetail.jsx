import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getFestival } from '../services/supabaseApi';
import EventCard from '../components/common/EventCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import {
  Calendar,
  MapPin,
  Flame,
  CheckCircle2,
  Clock,
  Sparkles,
  Shield,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export default function FestivalDetail() {
  const { slugOrId } = useParams();
  const [festival, setFestival] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedDay, setExpandedDay] = useState(0);

  useEffect(() => {
    const fetchFestival = async () => {
      setLoading(true);
      try {
        const festivalData = await getFestival(slugOrId);
        setFestival(festivalData);
      } catch (err) {
        console.error('Error fetching festival:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFestival();
  }, [slugOrId]);

  if (loading) return <LoadingSkeleton type="detail" />;

  if (!festival) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-on-surface">Festival not found</h2>
        <Link to="/" className="text-primary font-bold mt-4 inline-block">
          ← Back to Home
        </Link>
      </div>
    );
  }

  const formatFestDate = (val) => {
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return 'TBA';
    return d.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const startDateFormatted = formatFestDate(festival.startDate);
  const endDateFormatted = formatFestDate(festival.endDate);

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Banner */}
      <div className="relative aspect-[21/9] bg-black text-white overflow-hidden shadow-elevated">
        <img
          src={festival.heroImage || 'https://ssqmsaiycdlyqqucgtqs.supabase.co/storage/v1/object/public/festival-images/hasanamba.jpg'}
          alt={festival.name}
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

        <div className="absolute bottom-6 left-4 right-4 sm:bottom-12 sm:left-8 sm:right-8 max-w-4xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-400/30 rounded-pill text-xs font-bold">
              <Flame className="w-3.5 h-3.5" />
              <span>KARNATAKA HERITAGE FESTIVAL</span>
            </div>
            <Link
              to={`/festivals?district=${encodeURIComponent(festival.district || 'Hassan')}`}
              className="inline-flex items-center gap-1 px-3 py-1 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-pill text-xs font-bold transition"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-300" />
              <span>{festival.district || 'Hassan'} District</span>
            </Link>
          </div>

          <h1 className="font-headline text-3xl sm:text-5xl font-extrabold leading-tight drop-shadow-md">
            {festival.name}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-200">
            <span className="flex items-center gap-1.5 font-semibold">
              <Calendar className="w-4 h-4 text-amber-300" />
              {startDateFormatted} — {endDateFormatted}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5 font-semibold">
              <MapPin className="w-4 h-4 text-emerald-400" />
              {festival.location}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Significance & Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white p-6 sm:p-8 rounded-2xl border border-outline-variant/40 shadow-sm space-y-4">
              <h2 className="font-headline font-bold text-xl text-on-surface">Festival Overview</h2>
              <p className="text-xs sm:text-sm text-on-surface leading-relaxed">{festival.description}</p>

              {festival.history && (
                <div className="pt-4 border-t border-surface-low space-y-2">
                  <h3 className="font-headline font-bold text-base text-primary">Heritage & History</h3>
                  <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                    {festival.history}
                  </p>
                </div>
              )}

              {festival.significance && (
                <div className="pt-4 border-t border-surface-low space-y-2">
                  <h3 className="font-headline font-bold text-base text-secondary">Divine Significance</h3>
                  <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                    {festival.significance}
                  </p>
                </div>
              )}
            </section>

            {/* Day-Wise Schedule */}
            {festival.schedule?.length > 0 && (
              <section className="bg-white p-6 sm:p-8 rounded-2xl border border-outline-variant/40 shadow-sm space-y-4">
                <h2 className="font-headline font-bold text-xl text-on-surface flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  <span>Day-wise Schedule</span>
                </h2>

                <div className="space-y-3">
                  {festival.schedule.map((item, index) => {
                    const isOpen = expandedDay === index;
                    return (
                      <div
                        key={index}
                        className="border border-outline-variant/50 rounded-xl overflow-hidden transition"
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setExpandedDay(isOpen ? -1 : index)}
                          className="w-full flex items-center justify-between p-4 bg-surface-low/60 hover:bg-surface-low transition text-left"
                        >
                          <span className="font-headline font-bold text-sm text-on-surface">
                            {item.day}
                          </span>
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>

                        {isOpen && (
                          <div className="p-4 bg-white space-y-3 divide-y divide-surface-low">
                            {item.events?.map((ev, evIdx) => (
                              <div key={evIdx} className="pt-2 first:pt-0">
                                <div className="flex items-center gap-2 text-xs text-primary font-bold">
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>{ev.time}</span>
                                  <span>•</span>
                                  <span className="text-on-surface-variant font-medium">{ev.venue}</span>
                                </div>
                                <h4 className="font-bold text-xs sm:text-sm text-on-surface mt-1">
                                  {ev.title}
                                </h4>
                                <p className="text-[11px] text-on-surface-variant mt-0.5">
                                  {ev.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Pilgrim Facilities Sidebar */}
          <div className="space-y-6">
            <section className="bg-white p-6 rounded-2xl border border-outline-variant/40 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                <Shield className="w-4 h-4" />
                <span>Devotee Facilities</span>
              </div>
              <h3 className="font-headline font-bold text-base text-on-surface">Official Arrangements</h3>
              <ul className="space-y-3 text-xs">
                {(festival.facilities || []).map((facility, i) => (
                  <li key={i} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-surface-low">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span className="font-medium text-on-surface">{facility}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* Related Events */}
        {festival.relatedEvents?.length > 0 && (
          <section className="pt-8 border-t border-outline-variant/30 space-y-6">
            <h2 className="font-headline font-bold text-2xl text-on-surface">
              Concurrent Festival Celebrations
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {festival.relatedEvents.map((evt) => (
                <EventCard key={evt._id} event={evt} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
