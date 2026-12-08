import React, { useState } from 'react';
import { Globe2, Compass, MapPin, PlaneTakeoff, CalendarDays, Sparkles, Menu, X, Radio } from 'lucide-react';
import { PASSPORT_OPTIONS } from '../data/destinations';

const NAV_LINKS = [
  { id: 'hero', label: 'Orbit', icon: Globe2 },
  { id: 'destinations', label: 'Visa & World', icon: Compass },
  { id: 'radar', label: 'Live Radar', icon: MapPin },
  { id: 'booking', label: 'Bookings', icon: PlaneTakeoff },
  { id: 'planner', label: 'Planner', icon: CalendarDays },
  { id: 'toolkit', label: 'Smart Tools', icon: Sparkles }
];

export default function Navbar({
  activeSection,
  onNavigate,
  citizenship,
  setCitizenship,
  currency,
  setCurrency,
  backendStatus
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-3">
      <div className="max-w-7xl mx-auto glass-panel rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          onClick={() => handleLinkClick('hero')}
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-[#00F5D4]/25 via-[#7B2CBF]/30 to-[#FF6D00]/25 border border-[#00F5D4]/40 flex items-center justify-center shadow-[0_0_20px_rgba(0,245,212,0.25)] group-hover:scale-105 transition-transform">
            <Globe2 className="w-5 h-5 text-[#00F5D4] animate-spin-slow" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#00F5D4] animate-ping" />
          </div>
          <div className="text-left">
            <div className="font-display font-bold tracking-[0.22em] text-sm sm:text-base text-white flex items-center gap-1.5">
              ORBITA
              <span className="text-[10px] font-medium tracking-widest px-1.5 py-0.5 rounded bg-[#00F5D4]/15 text-[#00F5D4] border border-[#00F5D4]/30 hidden sm:inline">
                v2.4
              </span>
            </div>
            <p className="text-[10px] text-slate-400 tracking-wider hidden sm:block">GLOBAL EXPLORATION ENGINE</p>
          </div>
        </button>

        {/* Desktop Nav Pills */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] border border-white/[0.06] rounded-xl p-1">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleLinkClick(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#00F5D4]/20 to-[#7B2CBF]/25 text-[#00F5D4] border border-[#00F5D4]/40 shadow-[0_0_16px_rgba(0,245,212,0.18)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Global Controls: Citizenship, Currency & Telemetry */}
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 bg-white/[0.04] border border-white/10 rounded-xl px-2.5 py-1.5">
            <span className="text-xs text-slate-400">Passport:</span>
            <select
              aria-label="Select Citizenship Passport"
              value={citizenship}
              onChange={(e) => setCitizenship(e.target.value)}
              className="bg-transparent text-xs font-medium text-white focus:outline-none cursor-pointer"
            >
              {PASSPORT_OPTIONS.map((p) => (
                <option key={p.code} value={p.code} className="bg-[#090D1C] text-white">
                  {p.flag} {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden sm:flex items-center bg-white/[0.04] border border-white/10 rounded-xl p-0.5">
            {['INR', 'USD', 'EUR'].map((curr) => (
              <button
                key={curr}
                onClick={() => setCurrency(curr)}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  currency === curr
                    ? 'bg-[#00F5D4] text-[#05070F]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>

          <div
            title={`Backend Telemetry: ${backendStatus}`}
            className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-[11px] font-medium text-emerald-300"
          >
            <Radio className="w-3 h-3 animate-pulse" />
            <span>{backendStatus === 'ONLINE' ? 'LIVE API' : 'SANDBOX'}</span>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="lg:hidden p-2 rounded-xl bg-white/[0.05] border border-white/10 text-slate-200 hover:text-[#00F5D4]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden mt-2 max-w-7xl mx-auto glass-panel rounded-2xl p-4 space-y-3 animate-fadeIn">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleLinkClick(item.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium border ${
                    activeSection === item.id
                      ? 'bg-[#00F5D4]/15 border-[#00F5D4]/40 text-[#00F5D4]'
                      : 'bg-white/[0.03] border-white/10 text-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
            <select
              value={citizenship}
              onChange={(e) => setCitizenship(e.target.value)}
              className="bg-[#090D1C] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white"
            >
              {PASSPORT_OPTIONS.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.flag} {p.label}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-1">
              {['INR', 'USD', 'EUR'].map((curr) => (
                <button
                  key={curr}
                  onClick={() => setCurrency(curr)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                    currency === curr ? 'bg-[#00F5D4] text-[#05070F]' : 'bg-white/5 text-slate-300'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
