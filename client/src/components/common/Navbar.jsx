import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar,
  Compass,
  Bookmark,
  PlusCircle,
  Menu,
  X,
  ChevronDown,
  User as UserIcon,
  LogOut,
  Sparkles,
  MapPin,
  ShieldAlert,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, savedEventIds, isAuthenticated, isOrganizer, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [selectedWard, setSelectedWard] = useState('All Wards');
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Events', path: '/events' },
    { name: 'Festivals', path: '/events?category=Religious+%26+Jatre' },
    { name: 'Calendar', path: '/calendar' },
  ];

  const handleWardSelect = (e) => {
    const ward = e.target.value;
    setSelectedWard(ward);
    if (ward === 'All Wards') {
      navigate('/events');
    } else {
      navigate(`/events?ward=${ward}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full transition-all duration-300">
      {/* Announcement bar */}
      <div className="bg-secondary text-white text-xs py-1.5 px-4 text-center font-medium tracking-wide flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-300" />
        <span>Hasanamba Jatre 2026 dates announced! Plan your temple visit early.</span>
        <Link to="/festivals/hasanamba-temple-annual-jatre-2026" className="underline font-semibold hover:text-amber-200 ml-1">
          View Schedule →
        </Link>
      </div>

      {/* Main Navigation */}
      <nav className="glass-nav border-b border-surface-variant/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo & Brand */}
            <Link to="/" className="flex items-center gap-3 group">
              <img
                src="/logo.svg"
                alt="Ooru Utsava"
                className="h-10 w-auto transition-transform duration-300 group-hover:scale-105"
              />
            </Link>

            {/* Ward Selector Pill */}
            <div className="hidden lg:flex items-center bg-surface-low border border-outline-variant/50 rounded-pill px-3 py-1.5 text-xs text-on-surface hover:border-primary/50 transition shadow-sm">
              <MapPin className="w-3.5 h-3.5 text-primary mr-1.5" />
              <select
                aria-label="Filter events by Hassan Ward"
                value={selectedWard}
                onChange={handleWardSelect}
                className="bg-transparent border-none text-xs font-semibold focus:outline-none cursor-pointer pr-1"
              >
                <option value="All Wards">Hassan (All 35 Wards)</option>
                <option value="2">Ward 02 — Hasanamba Temple</option>
                <option value="3">Ward 03 — Rangoli Halla</option>
                <option value="4">Ward 04 — District Stadium</option>
                <option value="8">Ward 08 — B.M. Road</option>
                <option value="11">Ward 11 — Shankar Mutt Rd</option>
                <option value="14">Ward 14 — Vidyanagar</option>
                <option value="15">Ward 15 — APMC Market Yard</option>
                <option value="22">Ward 22 — Channapatna Road</option>
              </select>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center space-x-1 lg:space-x-3">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      isActive
                        ? 'text-primary bg-primary-light/30'
                        : 'text-on-surface-variant hover:text-primary hover:bg-surface-low'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}

              {isAdmin && (
                <Link
                  to="/admin"
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-secondary hover:bg-secondary-container/30 transition flex items-center gap-1.5"
                >
                  <ShieldAlert className="w-4 h-4" />
                  Admin
                </Link>
              )}

              {isOrganizer && (
                <Link
                  to="/dashboard"
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-tertiary hover:bg-tertiary-container/30 transition flex items-center gap-1.5"
                >
                  <Compass className="w-4 h-4" />
                  Dashboard
                </Link>
              )}
            </div>

            {/* Right Action Buttons */}
            <div className="hidden md:flex items-center space-x-3">
              {/* Saved Events Bookmark icon */}
              <Link
                to="/saved"
                className="relative p-2 text-on-surface-variant hover:text-primary rounded-full hover:bg-surface-low transition"
                title="Saved Events"
              >
                <Bookmark className="w-5 h-5" />
                {savedEventIds?.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-scaleIn">
                    {savedEventIds.length}
                  </span>
                )}
              </Link>

              {/* Post Event CTA */}
              <Link
                to={isAuthenticated ? '/dashboard/create' : '/login?redirect=/dashboard/create'}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-xs font-bold rounded-pill hover:bg-primary-container shadow-sm hover:shadow transition transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Post Event</span>
              </Link>

              {/* User Profile / Login */}
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-full hover:bg-surface-low border border-outline-variant/60 transition"
                  >
                    <img
                      src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                      alt={user?.name}
                      className="w-8 h-8 rounded-full object-cover border border-primary/20"
                    />
                    <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant" />
                  </button>

                  {userDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-56 bg-white rounded-card shadow-elevated border border-outline-variant/30 py-2 z-50"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-4 py-2 border-b border-surface-low">
                        <p className="text-xs font-bold text-on-surface truncate">{user?.name}</p>
                        <p className="text-[11px] text-on-surface-variant truncate">{user?.email}</p>
                        <span className="inline-block mt-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 bg-primary-light/40 text-primary rounded-pill">
                          {user?.role}
                        </span>
                      </div>

                      {isOrganizer && (
                        <Link
                          to="/dashboard"
                          className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-on-surface hover:bg-surface-low"
                        >
                          <Compass className="w-4 h-4 text-tertiary" />
                          Organizer Dashboard
                        </Link>
                      )}

                      {isAdmin && (
                        <Link
                          to="/admin"
                          className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-on-surface hover:bg-surface-low"
                        >
                          <ShieldAlert className="w-4 h-4 text-secondary" />
                          Admin Console
                        </Link>
                      )}

                      <Link
                        to="/saved"
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-on-surface hover:bg-surface-low"
                      >
                        <Bookmark className="w-4 h-4 text-primary" />
                        Saved Bookmarks
                      </Link>

                      <button
                        onClick={logout}
                        className="w-full text-left flex items-center gap-2 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 border-t border-surface-low mt-1"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-bold text-primary border border-primary/30 rounded-pill hover:bg-primary-light/20 transition"
                >
                  Sign In
                </Link>
              )}
            </div>

            {/* Mobile menu trigger */}
            <div className="flex md:hidden items-center space-x-2">
              <Link to="/saved" className="p-2 text-on-surface-variant">
                <Bookmark className="w-5 h-5" />
              </Link>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-on-surface hover:text-primary rounded-lg focus:outline-none"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-surface-bright border-b border-outline-variant/30 px-4 pt-2 pb-6 space-y-3">
            <div className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-on-surface hover:bg-surface-low"
                >
                  {link.name}
                </Link>
              ))}
              {isOrganizer && (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-tertiary hover:bg-tertiary-container/30"
                >
                  Organizer Dashboard
                </Link>
              )}
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-secondary hover:bg-secondary-container/30"
                >
                  Admin Panel
                </Link>
              )}
            </div>

            <div className="pt-4 border-t border-surface-low flex flex-col space-y-2">
              <Link
                to={isAuthenticated ? '/dashboard/create' : '/login'}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 bg-primary text-white text-xs font-bold rounded-pill"
              >
                + Post Your Event
              </Link>
              {isAuthenticated ? (
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center py-2 text-xs font-semibold text-rose-600 bg-rose-50 rounded-pill"
                >
                  Sign Out ({user?.name})
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 text-xs font-bold text-primary border border-primary rounded-pill"
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
