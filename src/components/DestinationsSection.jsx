import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ShieldCheck,
  FileCheck2,
  Clock,
  Banknote,
  MapPin,
  PlaneTakeoff,
  PlusCircle,
  X,
  PhoneCall,
  ThermometerSun,
  Users
} from 'lucide-react';
import { DESTINATIONS, PASSPORT_OPTIONS, VISA_STATUS_META } from '../data/destinations';
import { describeWeatherCode, fetchRestCountriesMetadata, fetchWeather, formatMoney } from '../utils/api';

const VISA_FILTERS = ['All', 'Visa-Free', 'Visa on Arrival', 'e-Visa', 'Visa Required'];
const REGIONS = ['All', 'Asia', 'Europe', 'Middle East', 'Africa / Middle East'];

export default function DestinationsSection({
  citizenship,
  setCitizenship,
  currency,
  rates,
  onSelectForMap,
  onSelectForBooking,
  onAddToTrip
}) {
  const [visaFilter, setVisaFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('safety');
  const [countryMeta, setCountryMeta] = useState({});
  const [activeDossier, setActiveDossier] = useState(null);
  const [dossierWeather, setDossierWeather] = useState(null);

  useEffect(() => {
    const codes = DESTINATIONS.map((d) => d.iso2);
    fetchRestCountriesMetadata(codes).then((meta) => {
      if (meta && Object.keys(meta).length) setCountryMeta(meta);
    });
  }, []);

  useEffect(() => {
    if (!activeDossier) {
      setDossierWeather(null);
      return;
    }
    let cancelled = false;
    fetchWeather(activeDossier.lat, activeDossier.lon).then((res) => {
      if (!cancelled && res?.data?.current) {
        setDossierWeather(res.data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeDossier]);

  const visaCounts = useMemo(() => {
    const counts = { All: DESTINATIONS.length, 'Visa-Free': 0, 'Visa on Arrival': 0, 'e-Visa': 0, 'Visa Required': 0 };
    DESTINATIONS.forEach((d) => {
      const st = d.visaByPassport[citizenship]?.status || 'Visa Required';
      if (counts[st] !== undefined) counts[st] += 1;
    });
    return counts;
  }, [citizenship]);

  const filteredDestinations = useMemo(() => {
    return DESTINATIONS.filter((dest) => {
      const visaInfo = dest.visaByPassport[citizenship] || dest.visaByPassport.IN;
      if (visaFilter !== 'All' && visaInfo.status !== visaFilter) return false;
      if (regionFilter !== 'All' && dest.region !== regionFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          dest.country.toLowerCase().includes(q) ||
          dest.city.toLowerCase().includes(q) ||
          dest.tagline.toLowerCase().includes(q) ||
          dest.highlights.some((h) => h.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'safety') return b.safetyScore - a.safetyScore;
      if (sortBy === 'budget') return a.avgFlightINR - b.avgFlightINR;
      return a.country.localeCompare(b.country);
    });
  }, [citizenship, visaFilter, regionFilter, searchQuery, sortBy]);

  const currentPassport = PASSPORT_OPTIONS.find((p) => p.code === citizenship) || PASSPORT_OPTIONS[0];

  return (
    <section id="destinations" className="relative py-24 px-4 sm:px-6 cosmic-grid">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00F5D4]/10 border border-[#00F5D4]/30 text-[11px] font-mono tracking-widest text-[#00F5D4] uppercase">
              Sector 01 // Planetary Explorer & Visa Matrix
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
              Smart Passport &amp; <span className="aurora-text">Visa Intelligence</span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Select your citizenship to filter countries by real-world entry rules, required documents, fees, safety
              scores, and live REST Countries telemetry.
            </p>
          </div>

          {/* Passport Selector Panel */}
          <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 border border-[#00F5D4]/25">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Active Citizenship</div>
              <div className="text-xs text-[#00F5D4] font-medium">
                {currentPassport.flag} {currentPassport.label}
              </div>
            </div>
            <select
              value={citizenship}
              onChange={(e) => setCitizenship(e.target.value)}
              className="bg-[#090D1C] border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#00F5D4]"
            >
              {PASSPORT_OPTIONS.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.flag} {p.label}
                </option>
              ))}
            </select>
          </div>
        </motion.div>

        {/* Filters & Controls Bar */}
        <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {VISA_FILTERS.map((status) => {
              const active = visaFilter === status;
              return (
                <button
                  key={status}
                  onClick={() => setVisaFilter(status)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 border ${
                    active
                      ? 'bg-gradient-to-r from-[#00F5D4]/20 to-[#7B2CBF]/25 text-[#00F5D4] border-[#00F5D4]/50 shadow-[0_0_20px_rgba(0,245,212,0.16)]'
                      : 'bg-white/[0.03] text-slate-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  <span>{status}</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-black/30 text-[10px] font-mono">{visaCounts[status]}</span>
                </button>
              );
            })}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country, city, landmark (e.g. Bali, Aurora, Shibuya)..."
                className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F5D4]"
              />
            </div>

            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="bg-[#090D1C] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-[#00F5D4]"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  Region: {r}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#090D1C] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-[#00F5D4]"
            >
              <option value="safety">Sort: Highest Safety Score</option>
              <option value="budget">Sort: Lowest Flight Cost</option>
              <option value="name">Sort: Country A → Z</option>
            </select>
          </div>
        </div>

        {/* Destinations Grid */}
        {filteredDestinations.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center space-y-3">
            <p className="text-slate-300 text-base">No destinations match that exact filter combination.</p>
            <button
              onClick={() => {
                setVisaFilter('All');
                setRegionFilter('All');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-[#00F5D4]/15 border border-[#00F5D4]/40 text-[#00F5D4] text-xs font-semibold"
            >
              Reset Orbital Filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredDestinations.map((dest, idx) => {
              const visa = dest.visaByPassport[citizenship] || dest.visaByPassport.IN;
              const visaMeta = VISA_STATUS_META[visa.status] || VISA_STATUS_META['Visa Required'];
              const liveMeta = countryMeta[dest.iso2];

              return (
                <motion.article
                  key={dest.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, delay: (idx % 3) * 0.06 }}
                  className="glass-card rounded-3xl overflow-hidden flex flex-col group"
                >
                  {/* Realistic Photo Header */}
                  <div className="relative h-52 overflow-hidden bg-[#090D1C]">
                    <img
                      src={dest.image}
                      alt={`${dest.city}, ${dest.country}`}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05070F] via-[#05070F]/30 to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-md ${visaMeta.badgeClass}`}>
                        {visa.status}
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-black/55 backdrop-blur-md border border-white/15 text-white flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#00F5D4]" />
                        {dest.safetyScore}/100
                      </span>
                    </div>

                    {/* Country Title */}
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-mono uppercase tracking-wider text-[#00F5D4]">
                          {dest.region} • {dest.airportCode}
                        </div>
                        <h3 className="font-display text-2xl font-bold text-white leading-tight">{dest.country}</h3>
                        <p className="text-xs text-slate-300">{dest.city}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-slate-400">Est. Flight</div>
                        <div className="text-sm font-bold text-white">{formatMoney(dest.avgFlightINR, currency, rates)}</div>
                      </div>
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <p className="text-xs text-slate-300 leading-relaxed">{dest.tagline}</p>

                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-2.5">
                          <span className="text-slate-400 block">Best Season</span>
                          <span className="text-slate-100 font-medium">{dest.bestSeason}</span>
                        </div>
                        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-2.5">
                          <span className="text-slate-400 block">Climate &amp; Currency</span>
                          <span className="text-slate-100 font-medium">
                            {dest.avgTemp} • {dest.currency}
                          </span>
                        </div>
                      </div>

                      {/* Visa Micro-Summary */}
                      <div className="bg-[#090D1C]/80 border border-white/10 rounded-xl p-3 space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#00F5D4]" />
                            Processing
                          </span>
                          <span className="text-slate-100 font-medium">{visa.processingTime}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 flex items-center gap-1.5">
                            <Banknote className="w-3.5 h-3.5 text-[#FF6D00]" />
                            Visa Fee
                          </span>
                          <span className="text-slate-100 font-medium">{visa.fee}</span>
                        </div>
                        {liveMeta?.capital && (
                          <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[11px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <Users className="w-3 h-3" /> Capital: {liveMeta.capital}
                            </span>
                            <span>{(liveMeta.population / 1e6).toFixed(1)}M pop</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        onClick={() => setActiveDossier(dest)}
                        className="px-3 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-white transition-colors"
                      >
                        Visa Dossier
                      </button>
                      <button
                        onClick={() => onAddToTrip(dest)}
                        className="px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#00F5D4]/20 to-[#7B2CBF]/25 hover:from-[#00F5D4]/30 hover:to-[#7B2CBF]/35 border border-[#00F5D4]/40 text-xs font-semibold text-[#00F5D4] flex items-center justify-center gap-1.5 transition-all"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        Add to Trip
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Visa & Country Dossier Modal */}
      <AnimatePresence>
        {activeDossier && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setActiveDossier(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel aurora-border rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5"
            >
              {(() => {
                const visa = activeDossier.visaByPassport[citizenship] || activeDossier.visaByPassport.IN;
                const visaMeta = VISA_STATUS_META[visa.status] || VISA_STATUS_META['Visa Required'];
                const liveWeather = dossierWeather?.current;
                const wDesc = liveWeather ? describeWeatherCode(liveWeather.weather_code) : null;

                return (
                  <>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border mb-2 ${visaMeta.badgeClass}`}>
                          {currentPassport.flag} {visa.status} • {visa.duration}
                        </span>
                        <h3 className="font-display text-3xl font-bold text-white">
                          {activeDossier.country} — {activeDossier.city}
                        </h3>
                        <p className="text-xs text-slate-300 mt-1">{activeDossier.tagline}</p>
                      </div>
                      <button
                        onClick={() => setActiveDossier(null)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Live Weather + Safety + Cost Strip */}
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-3.5">
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                          <ThermometerSun className="w-3.5 h-3.5 text-[#00F5D4]" /> Live Weather
                        </div>
                        <div className="text-lg font-bold text-white mt-1">
                          {liveWeather ? `${liveWeather.temperature_2m}°C ${wDesc.icon}` : activeDossier.avgTemp}
                        </div>
                        <div className="text-[11px] text-slate-400">{wDesc ? wDesc.label : 'Fetching Open-Meteo...'}</div>
                      </div>

                      <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-3.5">
                        <div className="text-[11px] text-slate-400">Processing &amp; Fee</div>
                        <div className="text-sm font-bold text-white mt-1">{visa.fee}</div>
                        <div className="text-[11px] text-[#00F5D4]">{visa.processingTime}</div>
                      </div>

                      <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-3.5">
                        <div className="text-[11px] text-slate-400">Avg Stay / Night</div>
                        <div className="text-lg font-bold text-white mt-1">
                          {formatMoney(activeDossier.avgHotelNightINR, currency, rates)}
                        </div>
                        <div className="text-[11px] text-slate-400">Safety: {activeDossier.safetyScore}/100</div>
                      </div>
                    </div>

                    {/* Required Documents */}
                    <div className="bg-[#090D1C] border border-white/10 rounded-2xl p-4 space-y-2.5">
                      <div className="text-xs font-display font-semibold uppercase tracking-wider text-[#00F5D4] flex items-center gap-2">
                        <FileCheck2 className="w-4 h-4" />
                        Exact Required Documents ({currentPassport.label})
                      </div>
                      <ul className="grid sm:grid-cols-2 gap-2">
                        {visa.documents.map((doc) => (
                          <li key={doc} className="text-xs text-slate-200 flex items-center gap-2 bg-white/[0.03] px-3 py-2 rounded-xl">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#00F5D4]" />
                            {doc}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Highlights & Emergency SOS */}
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 space-y-2">
                        <div className="text-xs font-semibold text-white">Top Experiences</div>
                        <div className="flex flex-wrap gap-1.5">
                          {activeDossier.highlights.map((h) => (
                            <span key={h} className="text-[11px] px-2.5 py-1 rounded-lg bg-[#7B2CBF]/20 border border-purple-400/25 text-purple-200">
                              {h}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="bg-[#FF6D00]/10 border border-[#FF6D00]/30 rounded-2xl p-4 space-y-1.5">
                        <div className="text-xs font-semibold text-[#FF9E44] flex items-center gap-1.5">
                          <PhoneCall className="w-3.5 h-3.5" /> Emergency &amp; Embassy SOS
                        </div>
                        <div className="text-xs text-slate-200">Police: {activeDossier.emergency.police}</div>
                        <div className="text-xs text-slate-200">Ambulance: {activeDossier.emergency.ambulance}</div>
                        <div className="text-[11px] text-slate-300">{activeDossier.emergency.embassy}</div>
                      </div>
                    </div>

                    {/* Quick Jump Actions */}
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      <button
                        onClick={() => {
                          onSelectForMap(activeDossier);
                          setActiveDossier(null);
                        }}
                        className="flex-1 min-w-[150px] px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white flex items-center justify-center gap-2"
                      >
                        <MapPin className="w-4 h-4 text-[#00F5D4]" />
                        Measure Distance on Map
                      </button>
                      <button
                        onClick={() => {
                          onSelectForBooking(activeDossier);
                          setActiveDossier(null);
                        }}
                        className="flex-1 min-w-[150px] px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white flex items-center justify-center gap-2"
                      >
                        <PlaneTakeoff className="w-4 h-4 text-[#FF6D00]" />
                        Simulate Flights &amp; Hotels
                      </button>
                      <button
                        onClick={() => {
                          onAddToTrip(activeDossier);
                          setActiveDossier(null);
                        }}
                        className="flex-1 min-w-[150px] px-4 py-2.5 rounded-xl bg-[#00F5D4] text-[#05070F] text-xs font-bold flex items-center justify-center gap-2"
                      >
                        <PlusCircle className="w-4 h-4" />
                        Add to Itinerary
                      </button>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
