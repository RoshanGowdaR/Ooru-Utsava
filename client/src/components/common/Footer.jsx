import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Mail, Phone, ExternalLink } from 'lucide-react';

export default function Footer() {
  const wards = [
    { num: '02', name: 'Hasanamba Temple' },
    { num: '03', name: 'Rangoli Halla' },
    { num: '04', name: 'District Stadium' },
    { num: '08', name: 'B.M. Road' },
    { num: '11', name: 'Shankar Mutt Rd' },
    { num: '14', name: 'Vidyanagar' },
    { num: '15', name: 'APMC Market' },
    { num: '22', name: 'Channapatna Rd' },
  ];

  return (
    <footer className="bg-on-surface text-surface-variant pt-16 pb-12 border-t border-primary/20 relative overflow-hidden">
      {/* Decorative background Kolam circles */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-secondary/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-surface-variant/10">
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <img src="/logo.svg" alt="Ooru Utsava" className="h-10 w-auto brightness-200" />
            </Link>
            <p className="text-xs text-surface-variant/80 max-w-sm leading-relaxed">
              Ooru Utsava (ಊರು ಉತ್ಸವ) is Hassan's hyper-local community aggregation portal.
              From sacred temple jatres and Yakshagana all-nighters to bustling village santhes and youth hackathons across all 35 CMC wards.
            </p>
            <div className="pt-2 flex items-center gap-3 text-xs text-surface-variant/70">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-primary-light" /> Hassan, Karnataka
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-primary-light" /> contact@ooruutsava.in
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-headline text-sm font-bold text-white tracking-wider uppercase">Explore</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/events" className="hover:text-primary-light transition">Upcoming Events</Link>
              </li>
              <li>
                <Link to="/festivals/hasanamba-temple-annual-jatre-2026" className="hover:text-primary-light transition">Hasanamba Jatre 2026</Link>
              </li>
              <li>
                <Link to="/calendar" className="hover:text-primary-light transition">Monthly Calendar</Link>
              </li>
              <li>
                <Link to="/saved" className="hover:text-primary-light transition">My Bookmarks</Link>
              </li>
            </ul>
          </div>

          {/* Hassan Wards Grid */}
          <div className="space-y-3">
            <h4 className="font-headline text-sm font-bold text-white tracking-wider uppercase">Hassan Wards</h4>
            <ul className="space-y-1.5 text-xs">
              {wards.slice(0, 5).map((w) => (
                <li key={w.num}>
                  <Link to={`/events?ward=${w.num}`} className="hover:text-primary-light transition flex items-center justify-between">
                    <span>Ward {w.num} — {w.name}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/events" className="text-primary-light hover:underline font-medium inline-flex items-center gap-1">
                  View all 35 Wards →
                </Link>
              </li>
            </ul>
          </div>

          {/* Community & Organizers */}
          <div className="space-y-3">
            <h4 className="font-headline text-sm font-bold text-white tracking-wider uppercase">For Organizers</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/dashboard/create" className="hover:text-primary-light transition">Submit an Event</Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-primary-light transition">Organizer Portal</Link>
              </li>
              <li>
                <span className="text-surface-variant/50">VTU Problem Statement #56</span>
              </li>
              <li>
                <span className="inline-block px-2.5 py-1 bg-primary/20 text-primary-light rounded-pill font-mono text-[10px]">
                  Built for Hassan Community
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-surface-variant/60 gap-4">
          <p>© {new Date().getFullYear()} Ooru Utsava (ಊರು ಉತ್ಸವ) Hassan. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-secondary fill-secondary" />
            <span>for Hassan City & Taluks</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
