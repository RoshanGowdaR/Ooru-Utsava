import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { getCategories, getWards, getEvents } from '../services/supabaseApi';
import EventCard from '../components/common/EventCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import {
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  MapPin,
  Tag,
  Calendar,
} from 'lucide-react';

export default function EventsListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filter state synced with URL search params
  const keyword = searchParams.get('keyword') || '';
  const selectedCategory = searchParams.get('category') || '';
  const selectedWard = searchParams.get('ward') || '';
  const selectedDate = searchParams.get('date') || '';
  const ticketType = searchParams.get('ticketType') || '';
  const sort = searchParams.get('sort') || 'date';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const [inputKeyword, setInputKeyword] = useState(keyword);

  useEffect(() => {
    setInputKeyword(keyword);
  }, [keyword]);

  // Load categories and wards once
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [catList, wardList] = await Promise.all([
          getCategories(),
          getWards(),
        ]);
        setCategories(catList);
        setWards(wardList);
      } catch (err) {
        console.error(err);
      }
    };
    fetchMetadata();
  }, []);

  // Fetch events on filter change
  useEffect(() => {
    let cancelled = false;
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const res = await getEvents({
          keyword,
          category: selectedCategory,
          ward: selectedWard,
          date: selectedDate,
          ticketType,
          sort,
          page,
          limit: 12,
        });
        if (!cancelled) {
          setEvents(res.data);
          setTotalPages(res.totalPages);
          setTotalCount(res.total);
        }
      } catch (err) {
        console.error('Error fetching events:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchEvents();
    return () => {
      cancelled = true;
    };
  }, [keyword, selectedCategory, selectedWard, selectedDate, ticketType, sort, page]);

  const updateParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '1'); // reset page on filter change
    setSearchParams(newParams);
  };

  const clearAllFilters = () => {
    setInputKeyword('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('keyword', inputKeyword);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Breadcrumb */}
      <div className="border-b border-outline-variant/30 pb-6">
        <div className="flex items-center gap-2 text-xs text-on-surface-variant mb-2">
          <Link to="/" className="hover:text-primary transition">Home</Link>
          <span>/</span>
          <span className="font-semibold text-on-surface">Events Directory</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-3xl font-extrabold text-on-surface">
              Explore Events in Hassan
            </h1>
            <p className="text-xs text-on-surface-variant mt-1">
              Showing {totalCount} local cultural, religious, civic, and sports events
            </p>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-semibold text-on-surface-variant">Sort by:</span>
            <select
              aria-label="Sort events"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="bg-white border border-outline-variant/60 rounded-pill px-3 py-1.5 text-xs font-semibold text-on-surface focus:outline-none focus:border-primary cursor-pointer shadow-xs"
            >
              <option value="date">Upcoming Dates</option>
              <option value="popular">Most Popular (RSVP)</option>
              <option value="newest">Recently Added</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid: Filters Sidebar + Event Results */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left: Sticky Filters Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-outline-variant/40 shadow-sm space-y-6 sticky top-24">
            <div className="flex items-center justify-between border-b border-surface-low pb-3">
              <div className="flex items-center gap-2 font-headline font-bold text-sm text-on-surface">
                <SlidersHorizontal className="w-4 h-4 text-primary" />
                <span>Filters</span>
              </div>
              {(keyword || selectedCategory || selectedWard || selectedDate || ticketType) && (
                <button
                  onClick={clearAllFilters}
                  className="text-[11px] font-semibold text-primary hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Keyword Search */}
            <div>
              <label className="block text-xs font-bold text-on-surface mb-2">Search Keyword</label>
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  value={inputKeyword}
                  onChange={(e) => setInputKeyword(e.target.value)}
                  placeholder="e.g. Yakshagana..."
                  className="w-full pl-8 pr-3 py-2 text-xs border border-outline-variant/60 rounded-lg focus:outline-none focus:border-primary"
                />
                <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-2.5 top-3" />
              </form>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-xs font-bold text-on-surface mb-2">Category</label>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs">
                <button
                  onClick={() => updateParam('category', '')}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg transition text-xs font-medium flex items-center justify-between ${
                    !selectedCategory ? 'bg-primary/10 text-primary font-bold' : 'text-on-surface hover:bg-surface-low'
                  }`}
                >
                  <span>All Categories</span>
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => updateParam('category', cat.slug)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg transition text-xs flex items-center justify-between ${
                      selectedCategory === cat.slug
                        ? 'bg-primary/10 text-primary font-bold'
                        : 'text-on-surface-variant hover:bg-surface-low'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="text-[10px] text-on-surface-variant/70">{cat.eventCount || 0}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Hassan Ward Filter */}
            <div>
              <label className="block text-xs font-bold text-on-surface mb-2">Hassan Ward</label>
              <select
                aria-label="Filter events by Hassan Ward"
                value={selectedWard}
                onChange={(e) => updateParam('ward', e.target.value)}
                className="w-full text-xs p-2 border border-outline-variant/60 rounded-lg focus:outline-none focus:border-primary bg-white cursor-pointer"
              >
                <option value="">All 35 Wards</option>
                {wards.map((w) => (
                  <option key={w._id} value={w.number}>
                    Ward {w.number} — {w.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Ticket Type Filter */}
            <div>
              <label className="block text-xs font-bold text-on-surface mb-2">Entry Type</label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {['all', 'free', 'paid'].map((type) => (
                  <button
                    key={type}
                    onClick={() => updateParam('ticketType', type === 'all' ? '' : type)}
                    className={`py-1.5 rounded-lg border text-center font-medium capitalize transition ${
                      (type === 'all' && !ticketType) || ticketType === type
                        ? 'bg-primary text-white border-primary font-bold'
                        : 'border-outline-variant/50 hover:bg-surface-low text-on-surface'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Active Filters & Event Grid */}
        <div className="lg:col-span-3 space-y-6">
          {/* Active filter badges */}
          {(keyword || selectedCategory || selectedWard || selectedDate || ticketType) && (
            <div className="flex flex-wrap items-center gap-2 pb-2">
              <span className="text-xs text-on-surface-variant font-medium">Active:</span>
              {selectedDate && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-surface-low border border-outline-variant/60 rounded-pill text-xs">
                  <span>Date: {selectedDate}</span>
                  <button onClick={() => updateParam('date', '')} className="hover:text-primary">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {keyword && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-surface-low border border-outline-variant/60 rounded-pill text-xs">
                  <span>Search: "{keyword}"</span>
                  <button onClick={() => updateParam('keyword', '')} className="hover:text-primary">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedCategory && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-surface-low border border-outline-variant/60 rounded-pill text-xs">
                  <span>Category: {selectedCategory}</span>
                  <button onClick={() => updateParam('category', '')} className="hover:text-primary">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedWard && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-surface-low border border-outline-variant/60 rounded-pill text-xs">
                  <span>Ward: {selectedWard}</span>
                  <button onClick={() => updateParam('ward', '')} className="hover:text-primary">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {ticketType && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-surface-low border border-outline-variant/60 rounded-pill text-xs capitalize">
                  <span>Entry: {ticketType}</span>
                  <button onClick={() => updateParam('ticketType', '')} className="hover:text-primary">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
          )}

          {/* Results Grid */}
          {loading ? (
            <LoadingSkeleton count={6} />
          ) : events.length === 0 ? (
            <EmptyState
              title="No events match your filters"
              description="Try resetting or loosening some filters to view upcoming celebrations in Hassan."
              onAction={clearAllFilters}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {events.map((evt) => (
                <EventCard key={evt._id} event={evt} />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pt-8 flex items-center justify-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => updateParam('page', String(page - 1))}
                className="p-2 border border-outline-variant/60 rounded-lg hover:bg-surface-low disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i + 1}
                  onClick={() => updateParam('page', String(i + 1))}
                  className={`w-9 h-9 text-xs font-bold rounded-lg border transition ${
                    page === i + 1
                      ? 'bg-primary text-white border-primary'
                      : 'border-outline-variant/60 hover:bg-surface-low text-on-surface'
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                disabled={page >= totalPages}
                onClick={() => updateParam('page', String(page + 1))}
                className="p-2 border border-outline-variant/60 rounded-lg hover:bg-surface-low disabled:opacity-40 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
