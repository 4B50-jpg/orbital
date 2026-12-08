import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  MapPin,
  PlaneTakeoff,
  ShieldCheck,
  Clock,
  Calendar,
  Search
} from 'lucide-react';
import { DESTINATIONS, HUB_CITIES, PASSPORT_OPTIONS } from '../data/destinations';

export default function HeroSection({
  onNavigate,
  citizenship,
  setCitizenship,
  activeLocation,
  weatherSummary,
  onQuickSearch
}) {
  const [clock, setClock] = useState(() => new Date());
  const [heroOrigin, setHeroOrigin] = useState('DEL');
  const [heroDestId, setHeroDestId] = useState('jp');
  const [heroDate, setHeroDate] = useState('2026-12-20');

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const passportMeta = PASSPORT_OPTIONS.find((p) => p.code === citizenship) || PASSPORT_OPTIONS[0];
  const selectedDest = DESTINATIONS.find((d) => d.id === heroDestId) || DESTINATIONS[0];
  const visaBadge = selectedDest.visaByPassport[citizenship]?.status || 'Check Visa';

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (onQuickSearch) {
      onQuickSearch({ originShort: heroOrigin, destId: heroDestId, date: heroDate });
    } else {
      onNavigate('booking');
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col justify-center pt-28 pb-16 px-4 sm:px-6 overflow-hidden"
    >
      {/* Ambient Aurora Glow Orbs */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#7B2CBF]/20 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-10 left-1/3 w-80 h-80 rounded-full bg-[#00F5D4]/10 blur-[120px]" />

      <div className="max-w-7xl mx-auto w-full space-y-10">
        {/* Top Live Status Strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex flex-wrap items-center gap-3 px-4 py-2 rounded-full glass-panel border border-white/15 text-xs"
        >
          <span className="flex items-center gap-1.5 text-[#00F5D4] font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#00F5D4] animate-pulse" />
            Live Weather &amp; Routes Active
          </span>
          <span className="text-white/20">|</span>
          <span className="text-slate-200 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#FF9E44]" />
            {activeLocation?.name || 'New Delhi, India'}
            {weatherSummary ? ` • ${weatherSummary.temp}°C ${weatherSummary.icon}` : ''}
          </span>
          <span className="text-white/20 hidden sm:inline">|</span>
          <span className="text-slate-300 font-mono hidden sm:flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            {clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </motion.div>

        {/* Main Editorial Headline + Right Earth Clearing */}
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-8 space-y-5"
          >
            <h1 className="font-display text-4xl sm:text-6xl xl:text-7xl font-bold leading-[1.05] tracking-tight text-white">
              Plan Smarter Global Trips <br />
              <span className="aurora-text">With Live World Data.</span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
              Check instant visa eligibility for your passport, measure live flight &amp; driving routes, discover nearby
              restaurants on an interactive map, book flights &amp; hotels with PDF boarding passes, and organize
              day-by-day budgets.
            </p>

            {/* Quick Action Pills */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('destinations')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm text-[#05070F] bg-gradient-to-r from-[#00F5D4] to-[#38BDF8] shadow-[0_0_28px_rgba(0,245,212,0.3)] hover:opacity-95 transition-opacity"
              >
                <Compass className="w-4 h-4" />
                Explore Countries &amp; Visas
              </button>
              <button
                onClick={() => onNavigate('radar')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm text-white glass-card border border-white/15 hover:border-[#00F5D4]/45"
              >
                <MapPin className="w-4 h-4 text-[#FF9E44]" />
                Nearby Restaurants &amp; Map
              </button>
            </div>
          </motion.div>
        </div>

        {/* Real-World Multi-Field Travel Search Dock */}
        <motion.form
          onSubmit={handleHeroSearch}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.15 }}
          className="glass-panel aurora-border rounded-3xl p-4 sm:p-5 shadow-[0_24px_70px_rgba(0,0,0,0.6)]"
        >
          <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-3">
              <label className="text-[11px] font-medium text-slate-400 block mb-1.5">Flying From</label>
              <select
                value={heroOrigin}
                onChange={(e) => setHeroOrigin(e.target.value)}
                className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-[#00F5D4]"
              >
                {HUB_CITIES.map((h) => (
                  <option key={h.short} value={h.short}>
                    {h.name} ({h.short})
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label className="text-[11px] font-medium text-slate-400 flex items-center justify-between mb-1.5">
                <span>Destination</span>
                <span className="text-[10px] font-semibold text-[#00F5D4]">{visaBadge}</span>
              </label>
              <select
                value={heroDestId}
                onChange={(e) => setHeroDestId(e.target.value)}
                className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-[#00F5D4]"
              >
                {DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.country} — {d.city}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="text-[11px] font-medium text-slate-400 flex items-center gap-1 mb-1.5">
                <Calendar className="w-3 h-3 text-[#00F5D4]" /> Departure
              </label>
              <input
                type="date"
                value={heroDate}
                onChange={(e) => setHeroDate(e.target.value)}
                className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#00F5D4]"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="text-[11px] font-medium text-slate-400 block mb-1.5">Passport</label>
              <select
                value={citizenship}
                onChange={(e) => setCitizenship && setCitizenship(e.target.value)}
                className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-[#00F5D4]"
              >
                {PASSPORT_OPTIONS.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.flag} {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#00F5D4] via-[#38BDF8] to-[#7B2CBF] text-[#05070F] font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(0,245,212,0.3)] hover:opacity-95 transition-opacity"
              >
                <Search className="w-4 h-4" />
                Search Trip
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Trust / Feature Highlights Footer inside Search Dock */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-3 border-t border-white/10 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5 text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00F5D4]" />
                {passportMeta.flag} Instant Visa Rules for {passportMeta.name}
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <PlaneTakeoff className="w-3.5 h-3.5 text-[#FF9E44]" />
                Live Flight &amp; OSRM Road Routing
              </span>
            </div>
            <span className="text-[11px] text-slate-400">Scroll down to explore each travel module</span>
          </div>
        </motion.form>
      </div>
    </section>
  );
}
