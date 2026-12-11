import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getEvents } from '../services/supabaseApi';
import EventCard from '../components/common/EventCard';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Sparkles,
} from 'lucide-react';

export default function CalendarView() {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());

  useEffect(() => {
    const fetchMonthEvents = async () => {
      setLoading(true);
      try {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0, 23, 59, 59, 999);

        const res = await getEvents({
          startDate: firstDay.toISOString(),
          endDate: lastDay.toISOString(),
          limit: 100,
        });
        setEvents(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMonthEvents();
  }, [currentDate]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  // Month days calculation
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    const targetMonth = month - 1;
    const maxDay = new Date(year, targetMonth + 1, 0).getDate();
    setSelectedDay((d) => Math.min(d, maxDay));
    setCurrentDate(new Date(year, targetMonth, 1));
  };

  const nextMonth = () => {
    const targetMonth = month + 1;
    const maxDay = new Date(year, targetMonth + 1, 0).getDate();
    setSelectedDay((d) => Math.min(d, maxDay));
    setCurrentDate(new Date(year, targetMonth, 1));
  };

  // Map events to day
  const eventsByDay = {};
  events.forEach((evt) => {
    const d = new Date(evt.date);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const dayNum = d.getDate();
      if (!eventsByDay[dayNum]) eventsByDay[dayNum] = [];
      eventsByDay[dayNum].push(evt);
    }
  });

  const selectedDayEvents = eventsByDay[selectedDay] || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/30 pb-6">
        <div>
          <h1 className="font-headline text-3xl font-extrabold text-on-surface flex items-center gap-2.5">
            <CalendarIcon className="w-8 h-8 text-primary" />
            <span>Hassan Community Calendar</span>
          </h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Month-wise schedule of celebrations, Jatres, Santhes, and camps
          </p>
        </div>

        {/* Month switcher */}
        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-pill border border-outline-variant/60 shadow-xs self-start sm:self-auto">
          <button
            onClick={prevMonth}
            className="p-1 text-on-surface hover:text-primary transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-headline font-bold text-sm text-on-surface w-36 text-center">
            {monthName}
          </span>
          <button
            onClick={nextMonth}
            className="p-1 text-on-surface hover:text-primary transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Layout: Calendar Grid (Left 2 cols) + Day's Events (Right 1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calendar Grid */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-outline-variant/40 shadow-sm space-y-4">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-on-surface-variant border-b border-surface-low pb-2">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Blank leading days */}
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} className="h-20 sm:h-24 bg-surface-low/30 rounded-xl" />
            ))}

            {/* Month days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayEvts = eventsByDay[day] || [];
              const isSelected = selectedDay === day;

              return (
                <div
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`h-20 sm:h-24 p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-primary ring-2 ring-primary/20 bg-primary-light/10 shadow-sm'
                      : 'border-outline-variant/40 hover:bg-surface-low'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                        isSelected ? 'bg-primary text-white' : 'text-on-surface'
                      }`}
                    >
                      {day}
                    </span>
                    {dayEvts.length > 0 && (
                      <span className="w-2 h-2 rounded-full bg-primary" />
                    )}
                  </div>

                  {dayEvts.length > 0 && (
                    <div className="space-y-0.5 overflow-hidden">
                      <div className="text-[10px] font-bold text-primary truncate">
                        {dayEvts[0].title}
                      </div>
                      {dayEvts.length > 1 && (
                        <div className="text-[9px] text-on-surface-variant font-medium">
                          +{dayEvts.length - 1} more
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Day Agenda */}
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-outline-variant/40 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-surface-low pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                  Selected Day Schedule
                </span>
                <h3 className="font-headline font-bold text-lg text-on-surface">
                  {new Date(year, month, selectedDay).toLocaleDateString('en-IN', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'short',
                  })}
                </h3>
              </div>
              <span className="px-2.5 py-1 bg-surface-low text-xs font-bold text-on-surface rounded-pill">
                {selectedDayEvents.length} Events
              </span>
            </div>

            {selectedDayEvents.length === 0 ? (
              <div className="text-center py-10 space-y-2 text-on-surface-variant">
                <Sparkles className="w-8 h-8 mx-auto text-primary/40" />
                <p className="text-xs">No scheduled events on this day.</p>
                <p className="text-[11px] text-on-surface-variant/70">
                  Select a highlighted day on the calendar to view its celebrations.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {selectedDayEvents.map((evt) => (
                  <Link
                    key={evt._id}
                    to={`/events/${evt.slug || evt._id}`}
                    className="block p-3.5 rounded-xl border border-outline-variant/40 hover:border-primary hover:bg-surface-low transition shadow-xs group"
                  >
                    <div className="flex items-center gap-1.5 text-primary text-[11px] font-bold mb-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{evt.time}</span>
                      <span>•</span>
                      <span className="text-tertiary">{evt.ward ? `Ward ${evt.ward.number}` : evt.venue}</span>
                    </div>
                    <h4 className="font-headline font-bold text-sm text-on-surface group-hover:text-primary transition line-clamp-1">
                      {evt.title}
                    </h4>
                    <p className="text-[11px] text-on-surface-variant line-clamp-2 mt-1">
                      {evt.description}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
