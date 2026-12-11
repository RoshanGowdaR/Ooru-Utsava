import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getFestivals } from '../services/supabaseApi';
import { KARNATAKA_DISTRICTS } from '../constants/karnatakaDistricts';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import {
  Flame,
  MapPin,
  Calendar,
  Search,
  ArrowRight,
  Clock,
  Sparkles,
  Compass,
} from 'lucide-react';

const FALLBACK_FESTIVAL_IMAGE =
  'https://ssqmsaiycdlyqqucgtqs.supabase.co/storage/v1/object/public/festival-images/hasanamba.jpg';

export default function FestivalsListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [festivals, setFestivals] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedDistrict = searchParams.get('district') || '';
  const searchQuery = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'date';
  const [inputSearch, setInputSearch] = useState(searchQuery);

  useEffect(() => {
    setInputSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    let cancelled = false;
    const fetchFestivals = async () => {
      setLoading(true);
      try {
        const list = await getFestivals({
          district: selectedDistrict || 'all',
          search: searchQuery,
          sort,
        });
        if (!cancelled) {
          setFestivals(list);
        }
      } catch (err) {
        console.error('Failed to load festivals:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchFestivals();
    return () => {
      cancelled = true;
    };
  }, [selectedDistrict, searchQuery, sort]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('q', inputSearch.trim());
  };

  const clearFilters = () => {
    setInputSearch('');
    setSearchParams({});
  };

  const formatDateRange = (start, end) => {
    const s = new Date(start);
    const e = new Date(end);
    if (Number.isNaN(s.getTime())) return 'TBA';
    const opts = { month: 'short', day: 'numeric', year: 'numeric' };
    if (Number.isNaN(e.getTime()) || s.toDateString() === e.toDateString()) {
      return s.toLocaleDateString('en-IN', opts);
    }
    return `${s.toLocaleDateString('en-IN', opts)} — ${e.toLocaleDateString('en-IN', opts)}`;
  };

  const getDurationDays = (start, end) => {
    const s = new Date(start);
    const e = new Date(end);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 1;
    return Math.max(1, Math.ceil((e - s) / (1000 * 60 * 60 * 24)) + 1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-outline-variant/30 pb-6 space-y-4">
        <div className="flex items-center gap-2 text-xs text-on-surface-variant">
          <Link to="/" className="hover:text-primary transition">Home</Link>
          <span>/</span>
          <span className="font-semibold text-on-surface">Karnataka Festivals</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-amber-500/15 text-primary text-xs font-bold border border-amber-500/30">
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              <span>ALL 31 DISTRICTS • 2026 – DEC 2027</span>
            </div>
            <h1 className="font-headline text-3xl sm:text-4xl font-extrabold text-on-surface">
              Festivals of Karnataka
            </h1>
            <p className="text-xs sm:text-sm text-on-surface-variant max-w-2xl">
              Explore iconic Jatres, Utsavas, Karaga, Kambala, Dasara, and heritage celebrations across every district of Karnataka through December 2027.
            </p>
          </div>

          <div className="text-xs font-semibold text-on-surface-variant">
            Showing <span className="text-primary font-bold">{festivals.length}</span> festival{festivals.length === 1 ? '' : 's'}
            {selectedDistrict ? ` in ${selectedDistrict}` : ' across Karnataka'}
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-outline-variant/40 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <form onSubmit={handleSearchSubmit} className="md:col-span-5 relative flex items-center">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3" />
          <input
            type="text"
            value={inputSearch}
            onChange={(e) => setInputSearch(e.target.value)}
            placeholder="Search Mysuru Dasara, Hampi, Karaga, Kambala..."
            className="w-full pl-9 pr-20 py-2.5 text-xs border border-outline-variant/60 rounded-xl focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="absolute right-1.5 px-3 py-1.5 bg-primary text-white text-[11px] font-bold rounded-lg hover:bg-primary-container transition"
          >
            Search
          </button>
        </form>

        <div className="md:col-span-4 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-tertiary flex-shrink-0" />
          <select
            aria-label="Filter by Karnataka District"
            value={selectedDistrict}
            onChange={(e) => updateParam('district', e.target.value)}
            className="w-full text-xs font-semibold p-2.5 border border-outline-variant/60 rounded-xl bg-white focus:outline-none focus:border-primary cursor-pointer"
          >
            <option value="">All 31 Districts of Karnataka</option>
            {KARNATAKA_DISTRICTS.map((dist) => (
              <option key={dist} value={dist}>
                {dist} District
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <Compass className="w-4 h-4 text-secondary flex-shrink-0" />
          <select
            aria-label="Sort Karnataka Festivals"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="w-full text-xs font-semibold p-2.5 border border-outline-variant/60 rounded-xl bg-white focus:outline-none focus:border-primary cursor-pointer"
          >
            <option value="date">Sort: Upcoming Date</option>
            <option value="district">Sort: District (A–Z)</option>
            <option value="featured">Sort: Featured First</option>
            <option value="duration">Sort: Longest Duration</option>
          </select>
        </div>
      </div>

      {/* Quick Popular District Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          type="button"
          onClick={() => updateParam('district', '')}
          className={`px-3 py-1.5 rounded-pill text-xs font-semibold whitespace-nowrap border transition ${
            !selectedDistrict
              ? 'bg-primary text-white border-primary'
              : 'bg-white text-on-surface-variant border-outline-variant/50 hover:border-primary'
          }`}
        >
          All Districts
        </button>
        {KARNATAKA_DISTRICTS.map((dist) => (
          <button
            key={dist}
            type="button"
            onClick={() => updateParam('district', selectedDistrict === dist ? '' : dist)}
            className={`px-3 py-1.5 rounded-pill text-xs font-semibold whitespace-nowrap border transition ${
              selectedDistrict === dist
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-on-surface-variant border-outline-variant/50 hover:border-primary'
            }`}
          >
            {dist}
          </button>
        ))}
      </div>

      {/* Festivals Grid */}
      {loading ? (
        <LoadingSkeleton count={6} />
      ) : festivals.length === 0 ? (
        <EmptyState
          title="No festivals found for this filter"
          description="Try selecting another Karnataka district or clearing your search query."
          actionText="Show All Karnataka Festivals"
          onAction={clearFilters}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {festivals.map((fest) => {
            const days = getDurationDays(fest.startDate, fest.endDate);
            return (
              <Link
                key={fest._id}
                to={`/festivals/${fest.slug}`}
                className="group bg-white rounded-card overflow-hidden border border-outline-variant/40 shadow-sm hover:shadow-elevated transition-all duration-300 flex flex-col transform hover:-translate-y-1"
              >
                <div className="relative aspect-[16/10] bg-surface-low overflow-hidden">
                  <img
                    src={fest.heroImage || FALLBACK_FESTIVAL_IMAGE}
                    alt={fest.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_FESTIVAL_IMAGE;
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-pill text-[11px] font-bold bg-primary text-white shadow-sm">
                      {fest.district} District
                    </span>
                    {fest.isFeatured && (
                      <span className="px-2.5 py-1 rounded-pill text-[10px] font-bold bg-amber-400 text-black flex items-center gap-1 shadow-sm">
                        <Sparkles className="w-3 h-3" />
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-1 bg-black/55 backdrop-blur-md px-2.5 py-1 rounded-pill">
                      <Calendar className="w-3 h-3 text-amber-300" />
                      {formatDateRange(fest.startDate, fest.endDate)}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-black/55 backdrop-blur-md px-2 py-1 rounded-pill">
                      <Clock className="w-3 h-3 text-emerald-300" />
                      {days} {days === 1 ? 'Day' : 'Days'}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-headline font-bold text-base text-on-surface group-hover:text-primary transition line-clamp-2">
                      {fest.name}
                    </h3>
                    <p className="text-xs text-on-surface-variant line-clamp-3 leading-relaxed">
                      {fest.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-surface-low flex items-center justify-between text-xs">
                    <span className="text-on-surface-variant flex items-center gap-1 truncate pr-2">
                      <MapPin className="w-3.5 h-3.5 text-tertiary flex-shrink-0" />
                      <span className="truncate">{fest.location}</span>
                    </span>
                    <span className="text-primary font-bold flex items-center gap-1 flex-shrink-0">
                      <span>Guide</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
