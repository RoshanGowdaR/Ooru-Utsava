import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  getFeaturedEvents,
  getTodayEvents,
  getCategories,
  getWards,
  getFestivals,
} from '../services/supabaseApi';
import EventCard from '../components/common/EventCard';
import CategoryChip from '../components/common/CategoryChip';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import {
  Search,
  MapPin,
  Calendar,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Flame,
  Clock,
  Compass,
  CheckCircle2,
} from 'lucide-react';

export default function Home() {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [todayEvents, setTodayEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [wards, setWards] = useState([]);
  const [festivals, setFestivals] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchWard, setSearchWard] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featList, todayList, catList, wardList, festList] = await Promise.all([
          getFeaturedEvents(),
          getTodayEvents(),
          getCategories(),
          getWards(),
          getFestivals(),
        ]);

        setFeaturedEvents(featList);
        setTodayEvents(todayList);
        setCategories(catList);
        setWards(wardList);
        setFestivals(festList);
      } catch (err) {
        console.error('Error loading home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchKeyword) params.append('keyword', searchKeyword);
    if (searchWard) params.append('ward', searchWard);
    if (searchDate) params.append('date', searchDate);
    navigate(`/events?${params.toString()}`);
  };

  const handleCategoryClick = (cat) => {
    if (selectedCategory?.slug === cat.slug) {
      setSelectedCategory(null);
      navigate('/events');
    } else {
      setSelectedCategory(cat);
      navigate(`/events?category=${cat.slug}`);
    }
  };

  const totalCategoryEvents = categories.reduce((sum, c) => sum + (c.eventCount || 0), 0);

  const mainFestival = festivals[0] || (!loading ? {
    name: 'Hasanamba Temple Annual Jatre 2026',
    slug: 'hasanamba-temple-annual-jatre-2026',
    description: 'The monumental annual opening of Goddess Hasanamba sanctum. Over 15 lakh devotees across South India gather for darshan, Rathotsava, and 10 days of non-stop Malnad festivities.',
    startDate: '2026-10-24',
    endDate: '2026-11-04',
    heroImage: 'https://ssqmsaiycdlyqqucgtqs.supabase.co/storage/v1/object/public/festival-images/hasanamba.jpg',
    facilities: ['Special Darshan Queue', '24h Annadana Prasadam', 'KSRTC Feeder Buses'],
  } : null);

  return (
    <div className="space-y-16 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 overflow-hidden bg-gradient-to-b from-surface-low via-surface to-surface">
        {/* Background glow decoration */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Cultural Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-pill bg-primary/10 text-primary border border-primary/20 text-xs font-bold tracking-wide animate-fadeIn">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>VTU #56 • HASSAN COMMUNITY AGGREGATOR</span>
            </div>

            {/* Headline */}
            <h1 className="font-headline text-3xl sm:text-5xl lg:text-6xl font-extrabold text-on-surface tracking-tight leading-tight">
              Discover What’s Happening in{' '}
              <span className="text-primary underline decoration-primary/30 decoration-wavy decoration-2">
                Hassan
              </span>
            </h1>

            <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
              Never miss a temple jatre, Yakshagana drama, organic shandy santhe, or campus hackathon.
              Live events aggregated across all 35 CMC wards.
            </p>

            {/* Comprehensive Search Form */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 p-3 sm:p-4 bg-white rounded-2xl shadow-elevated border border-outline-variant/40 flex flex-col md:flex-row gap-3 items-center text-left"
            >
              {/* Keyword input */}
              <div className="flex-1 w-full flex items-center gap-2 px-3 py-2 border-b md:border-b-0 md:border-r border-outline-variant/30">
                <Search className="w-4 h-4 text-primary flex-shrink-0" />
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="Search events, Yakshagana, Santhe..."
                  className="w-full text-xs font-medium text-on-surface bg-transparent focus:outline-none placeholder:text-on-surface-variant/60"
                />
              </div>

              {/* Ward dropdown */}
              <div className="w-full md:w-56 flex items-center gap-2 px-3 py-2 border-b md:border-b-0 md:border-r border-outline-variant/30">
                <MapPin className="w-4 h-4 text-tertiary flex-shrink-0" />
                <select
                  aria-label="Search by Ward"
                  value={searchWard}
                  onChange={(e) => setSearchWard(e.target.value)}
                  className="w-full text-xs font-medium text-on-surface bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="">All Hassan Wards</option>
                  {wards.map((w) => (
                    <option key={w._id} value={w.number}>
                      Ward {w.number} — {w.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date picker */}
              <div className="w-full md:w-44 flex items-center gap-2 px-3 py-2">
                <Calendar className="w-4 h-4 text-secondary flex-shrink-0" />
                <input
                  type="date"
                  aria-label="Filter events by date"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="w-full text-xs font-medium text-on-surface bg-transparent focus:outline-none"
                />
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                className="w-full md:w-auto px-6 py-3 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-pill transition-all duration-200 shadow-md flex items-center justify-center gap-2 flex-shrink-0"
              >
                <span>Find Events</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Trending Quick Search Chips */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-on-surface-variant">
              <span className="flex items-center gap-1 font-bold text-on-surface text-[11px] uppercase tracking-wider">
                <TrendingUp className="w-3.5 h-3.5 text-primary" /> Trending:
              </span>
              {['Hasanamba Jatre', 'Yakshagana', 'Village Santhe', 'Cricket Cup', 'Health Camp'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => {
                    setSearchKeyword(tag);
                    navigate(`/events?keyword=${encodeURIComponent(tag)}`);
                  }}
                  className="px-2.5 py-1 rounded-pill bg-white/80 hover:bg-primary/10 hover:text-primary border border-outline-variant/40 text-[11px] font-medium transition shadow-xs"
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED FESTIVAL SPOTLIGHT */}
      {mainFestival && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden shadow-elevated border border-primary/20 bg-black text-white">
          <img
            src={mainFestival.heroImage}
            alt={mainFestival.name}
            className="absolute inset-0 w-full h-full object-cover opacity-45 scale-105 transition-transform duration-700 hover:scale-100"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />

          <div className="relative z-10 p-8 sm:p-12 lg:p-16 max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-400/30 rounded-pill text-xs font-bold tracking-wide">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>SIGNATURE FESTIVAL OF HASSAN</span>
            </div>

            <h2 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
              {mainFestival.name}
            </h2>

            <p className="text-xs sm:text-sm text-gray-200 leading-relaxed line-clamp-3">
              {mainFestival.description}
            </p>

            {/* Facilities pills */}
            <div className="flex flex-wrap gap-2 pt-2">
              {(mainFestival.facilities || []).slice(0, 3).map((f, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/10 backdrop-blur-md rounded-pill text-[11px] font-medium text-gray-200"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>{f}</span>
                </span>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                to={`/festivals/${mainFestival.slug}`}
                className="px-6 py-3 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-pill shadow-lg transition flex items-center gap-2 transform hover:-translate-y-0.5"
              >
                <span>View Full Schedule & Guide</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/festivals"
                className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-pill backdrop-blur-md border border-white/20 transition"
              >
                All Karnataka Festivals (31 Districts)
              </Link>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 3. CATEGORY FILTER PILLS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-headline text-xl sm:text-2xl font-bold text-on-surface">
              Explore by Category
            </h2>
            <p className="text-xs text-on-surface-variant mt-1">Browse Hassan events by cultural interest</p>
          </div>
          <Link
            to="/events"
            className="text-xs font-bold text-primary hover:text-primary-container flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto pb-4 scrollbar-none">
          <CategoryChip
            category={{ name: 'All Categories', icon: 'grid_view' }}
            active={!selectedCategory}
            onClick={() => navigate('/events')}
            count={totalCategoryEvents}
          />
          {categories.map((cat) => (
            <CategoryChip
              key={cat._id}
              category={cat}
              active={selectedCategory?.slug === cat.slug}
              onClick={handleCategoryClick}
              count={cat.eventCount}
            />
          ))}
        </div>
      </section>

      {/* 4. FEATURED EVENTS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping" />
              <h2 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
                Featured Highlights
              </h2>
            </div>
            <p className="text-xs text-on-surface-variant mt-1">
              Top curated cultural performances and festivals you cannot miss
            </p>
          </div>
          <Link
            to="/events"
            className="text-xs font-bold text-primary hover:text-primary-container flex items-center gap-1"
          >
            <span>Explore All Events</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <LoadingSkeleton count={4} />
        ) : featuredEvents.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredEvents.map((evt) => (
              <EventCard key={evt._id} event={evt} />
            ))}
          </div>
        )}
      </section>

      {/* 5. THIS WEEK IN HASSAN */}
      <section className="bg-surface-low/60 py-16 border-y border-surface-variant/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-secondary" />
                <h2 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
                  Happening This Week
                </h2>
              </div>
              <p className="text-xs text-on-surface-variant mt-1">
                Upcoming shandy markets, health camps, and neighborhood sports
              </p>
            </div>
            <Link
              to="/calendar"
              className="text-xs font-bold text-secondary hover:text-secondary-dark flex items-center gap-1"
            >
              <span>View Full Calendar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <LoadingSkeleton count={4} />
          ) : todayEvents.length === 0 ? (
            <EmptyState title="No events this week" description="Check back soon for new events." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {todayEvents.map((evt) => (
                <EventCard key={evt._id} event={evt} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. HASSAN WARD PULSE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-tertiary-container/30 text-tertiary font-bold text-xs rounded-pill">
            <Compass className="w-3.5 h-3.5" />
            <span>CMC JURISDICTION</span>
          </div>
          <h2 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
            Hassan Ward Pulse
          </h2>
          <p className="text-xs text-on-surface-variant">
            Explore active civic, sports, and cultural happenings across key municipal wards.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {wards.slice(0, 8).map((w) => (
            <Link
              key={w._id}
              to={`/events?ward=${w.number}`}
              className="group p-5 bg-white rounded-2xl border border-outline-variant/50 hover:border-primary hover:shadow-elevated transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="w-8 h-8 rounded-full bg-primary-light/40 text-primary font-mono text-xs font-bold flex items-center justify-center group-hover:bg-primary group-hover:text-white transition">
                    {w.number < 10 ? `0${w.number}` : w.number}
                  </span>
                  <span className="text-[10px] font-bold text-tertiary bg-tertiary-container/20 px-2 py-0.5 rounded-pill">
                    {w.eventCount || 0} events
                  </span>
                </div>
                <h4 className="font-headline font-bold text-sm text-on-surface group-hover:text-primary transition">
                  {w.name}
                </h4>
                <p className="text-[11px] text-on-surface-variant mt-1 line-clamp-1">{w.area}</p>
              </div>

              <div className="pt-3 mt-4 border-t border-surface-low text-[11px] font-semibold text-primary flex items-center justify-between">
                <span>Browse Ward</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. ORGANIZER CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-primary to-primary-container text-white relative overflow-hidden shadow-elevated">
          <div className="relative z-10 max-w-2xl space-y-4">
            <h3 className="font-headline text-2xl sm:text-4xl font-extrabold leading-tight">
              Organizing an Event in Hassan?
            </h3>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
              Reach thousands of Hassan citizens, students, and festival-goers. List your Yakshagana drama, college fest, free health camp, or temple puja with zero fees.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                to="/dashboard/create"
                className="px-6 py-3 bg-white text-primary text-xs font-bold rounded-pill hover:bg-surface-bright shadow transition transform hover:-translate-y-0.5"
              >
                Publish Your Event
              </Link>
              <Link
                to="/register"
                className="px-5 py-3 bg-primary-dark/30 hover:bg-primary-dark/50 text-white text-xs font-bold rounded-pill border border-white/30 backdrop-blur-sm transition"
              >
                Register as Organizer
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
