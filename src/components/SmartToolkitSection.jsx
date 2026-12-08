import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  CloudSun,
  Backpack,
  PhoneCall,
  FolderKanban,
  Trash2,
  Share2,
  Upload,
  CheckSquare,
  Square,
  Ticket
} from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import { describeWeatherCode, fetchWeather, formatMoney } from '../utils/api';

const CURRENCY_CODES = ['INR', 'USD', 'EUR', 'JPY', 'GBP', 'AED', 'SGD', 'THB', 'CHF', 'AUD'];

function generatePackingItems(climate, days) {
  const base = [
    'Passport + Printed & Digital Visa/e-Visa',
    'Universal GaN Power Adapter + Power Bank',
    'Offline Maps + eSIM / Roaming Activation',
    `${Math.min(10, days + 1)}x Breathable Outfits & Undergarments`,
    'Travel Insurance PDF & Emergency Contacts Card',
    'Basic First-Aid + Motion / Hydration Sachets'
  ];

  const climateExtras = {
    tropical: ['SPF 50+ Reef-Safe Sunscreen', 'Polarized Sunglasses & UV Hat', 'Quick-Dry Swimwear & Reef Sandals', 'Mosquito Repellent Spray'],
    alpine: ['Thermal Base Layer & Fleece Midlayer', 'Waterproof Windbreaker Shell', 'Insulated Trekking Boots & Wool Socks', 'Lip Balm & Moisturizer'],
    arctic: ['Sub-Zero Down Parka & Thermal Leggings', 'Touchscreen Thermal Gloves & Beanie', 'Microspikes / Waterproof Snow Boots', 'Camera Cold-Weather Spare Battery'],
    arid: ['Lightweight Linen Shirts & Scarf', 'Electrolyte Hydration Flask (1L)', 'High-UV Sunglasses & Dust Pouch', 'Light Jacket for Cool Desert Nights'],
    temperate: ['Layered Light Trench / Cardigan', 'Compact Foldable Umbrella', 'Comfortable City Walking Sneakers', 'Daypack for Transit & Museums']
  };

  return [...base, ...(climateExtras[climate] || climateExtras.temperate)];
}

export default function SmartToolkitSection({
  rates,
  rateSource,
  currency,
  savedTrips,
  savedBookings,
  onLoadTrip,
  onDeleteTrip,
  onNavigate,
  notify
}) {
  // Currency Converter state
  const [amount, setAmount] = useState('10000');
  const [fromCurr, setFromCurr] = useState('INR');
  const [toCurr, setToCurr] = useState('JPY');

  // Weather & Packing Destination state
  const [toolDestId, setToolDestId] = useState('jp');
  const [tripDays, setTripDays] = useState(5);
  const [weatherData, setWeatherData] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});

  const toolDest = useMemo(() => DESTINATIONS.find((d) => d.id === toolDestId) || DESTINATIONS[0], [toolDestId]);

  useEffect(() => {
    let cancelled = false;
    fetchWeather(toolDest.lat, toolDest.lon).then((res) => {
      if (!cancelled && res?.data) setWeatherData(res.data);
    });
    return () => {
      cancelled = true;
    };
  }, [toolDest]);

  const convertedAmount = useMemo(() => {
    const val = parseFloat(amount) || 0;
    if (!rates) return val;
    const fromRate = fromCurr === 'INR' ? 1 : rates[fromCurr] || 1;
    const toRate = toCurr === 'INR' ? 1 : rates[toCurr] || 1;
    return (val / fromRate) * toRate;
  }, [amount, fromCurr, toCurr, rates]);

  const packingList = useMemo(() => generatePackingItems(toolDest.climate, tripDays), [toolDest.climate, tripDays]);

  const togglePackItem = (item) => {
    setCheckedItems((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const handleShareTrip = async (trip) => {
    const summary = `ORBITA Mission: ${trip.title} (${trip.destination}, ${trip.daysCount} days) — planned on ORBITA Cosmic Travel Engine.`;
    try {
      await navigator.clipboard.writeText(summary);
      notify('Mission summary copied to clipboard!', 'success');
    } catch {
      notify(summary, 'info');
    }
  };

  return (
    <section id="toolkit" className="relative py-24 px-4 sm:px-6 cosmic-grid">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="space-y-3 max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/35 text-[11px] font-mono tracking-widest text-purple-200 uppercase">
            Sector 05 // Smart Telemetry, SOS &amp; Saved Missions
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
            Orbital <span className="aurora-text">Smart Toolkit</span>
          </h2>
          <p className="text-slate-300 text-sm sm:text-base">
            Real-time FX exchange converter, 4-day destination weather telemetry, AI climate-aware packing &amp; SOS
            checklists, plus your persistent Saved Missions Dashboard.
          </p>
        </motion.div>

        {/* Row 1: Currency & Live Weather + AI Packing & SOS */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Currency & Weather Widget */}
          <div className="lg:col-span-6 space-y-6">
            {/* Live Currency Converter */}
            <div className="glass-panel rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <ArrowLeftRight className="w-5 h-5 text-[#00F5D4]" />
                  Live Currency Converter
                </h3>
                <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#00F5D4]/15 text-[#00F5D4] border border-[#00F5D4]/30">
                  {rateSource === 'frankfurter-live' ? 'FRANKFURTER LIVE' : 'LIVE RATE MATRIX'}
                </span>
              </div>

              <div className="grid sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Amount</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">From</label>
                  <select
                    value={fromCurr}
                    onChange={(e) => setFromCurr(e.target.value)}
                    className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white"
                  >
                    {CURRENCY_CODES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">To</label>
                  <select
                    value={toCurr}
                    onChange={(e) => setToCurr(e.target.value)}
                    className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white"
                  >
                    {CURRENCY_CODES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bg-[#090D1C]/80 border border-white/10 rounded-2xl p-4 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  {Number(amount || 0).toLocaleString()} {fromCurr} =
                </span>
                <span className="font-display text-2xl font-bold text-[#00F5D4]">
                  {convertedAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })} {toCurr}
                </span>
              </div>
            </div>

            {/* Live Weather Forecast */}
            <div className="glass-panel rounded-3xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <CloudSun className="w-5 h-5 text-[#FF9E44]" />
                  Destination Weather Telemetry
                </h3>
                <select
                  value={toolDestId}
                  onChange={(e) => setToolDestId(e.target.value)}
                  className="bg-[#090D1C] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white"
                >
                  {DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.country} — {d.city}
                    </option>
                  ))}
                </select>
              </div>

              {weatherData?.current ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-white/[0.03] border border-white/10 rounded-2xl p-4">
                    <div>
                      <div className="text-xs text-slate-400">{toolDest.city}, {toolDest.country}</div>
                      <div className="font-display text-3xl font-bold text-white mt-0.5">
                        {weatherData.current.temperature_2m}°C{' '}
                        <span className="text-2xl">{describeWeatherCode(weatherData.current.weather_code).icon}</span>
                      </div>
                      <div className="text-xs text-[#00F5D4]">
                        {describeWeatherCode(weatherData.current.weather_code).label}
                      </div>
                    </div>
                    <div className="text-right text-xs text-slate-300 space-y-1">
                      <div>Feels like: {weatherData.current.apparent_temperature}°C</div>
                      <div>Humidity: {weatherData.current.relative_humidity_2m}%</div>
                      <div>Wind: {weatherData.current.wind_speed_10m} km/h</div>
                    </div>
                  </div>

                  {weatherData.daily?.time && (
                    <div className="grid grid-cols-4 gap-2">
                      {weatherData.daily.time.slice(0, 4).map((dayLabel, i) => {
                        const code = weatherData.daily.weather_code?.[i] ?? 1;
                        const w = describeWeatherCode(code);
                        return (
                          <div key={dayLabel} className="bg-white/[0.03] border border-white/10 rounded-xl p-2.5 text-center">
                            <div className="text-[10px] text-slate-400">{dayLabel.slice(5) || dayLabel}</div>
                            <div className="text-lg my-1">{w.icon}</div>
                            <div className="text-xs font-semibold text-white">
                              {Math.round(weatherData.daily.temperature_2m_max?.[i] ?? 25)}° /{' '}
                              <span className="text-slate-400">
                                {Math.round(weatherData.daily.temperature_2m_min?.[i] ?? 18)}°
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-slate-400 py-6 text-center">Loading Open-Meteo satellite weather...</div>
              )}
            </div>
          </div>

          {/* AI Packing & Emergency SOS Checklist */}
          <div className="lg:col-span-6 glass-panel rounded-3xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <Backpack className="w-5 h-5 text-[#00F5D4]" />
                  Smart Packing &amp; Emergency SOS
                </h3>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Duration:</span>
                  <select
                    value={tripDays}
                    onChange={(e) => setTripDays(Number(e.target.value))}
                    className="bg-[#090D1C] border border-white/15 rounded-lg px-2 py-1 text-white"
                  >
                    {[3, 5, 7, 10, 14].map((d) => (
                      <option key={d} value={d}>
                        {d} Days
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="text-xs text-slate-400">
                Auto-calibrated for <span className="text-[#00F5D4] font-semibold">{toolDest.country}</span> (
                <span className="capitalize">{toolDest.climate}</span> climate • {tripDays} days)
              </div>

              <div className="grid sm:grid-cols-2 gap-2 max-h-[260px] overflow-y-auto pr-1">
                {packingList.map((item) => {
                  const checked = Boolean(checkedItems[item]);
                  return (
                    <button
                      key={item}
                      onClick={() => togglePackItem(item)}
                      className={`text-left px-3 py-2.5 rounded-xl border text-xs flex items-start gap-2 transition-all ${
                        checked
                          ? 'bg-[#00F5D4]/10 border-[#00F5D4]/40 text-slate-300 line-through opacity-80'
                          : 'bg-white/[0.03] border-white/10 text-slate-200 hover:border-white/25'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#00F5D4] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      )}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Emergency SOS Box */}
            <div className="bg-[#FF6D00]/10 border border-[#FF6D00]/30 rounded-2xl p-4 space-y-2">
              <div className="text-xs font-display font-bold uppercase tracking-wider text-[#FF9E44] flex items-center gap-2">
                <PhoneCall className="w-4 h-4" />
                Emergency SOS Contacts — {toolDest.country}
              </div>
              <div className="grid sm:grid-cols-2 gap-2 text-xs text-slate-200">
                <div>Police: <span className="font-mono text-white">{toolDest.emergency.police}</span></div>
                <div>Ambulance: <span className="font-mono text-white">{toolDest.emergency.ambulance}</span></div>
              </div>
              <div className="text-xs text-slate-300">{toolDest.emergency.embassy}</div>
            </div>
          </div>
        </div>

        {/* Row 2: Saved Trips & Bookings Dashboard */}
        <div className="glass-panel rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                <FolderKanban className="w-6 h-6 text-[#00F5D4]" />
                Saved Missions &amp; Boarding Passes Dashboard
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Persisted to Express JSON Telemetry Store &amp; LocalStorage
              </p>
            </div>
            <button
              onClick={() => onNavigate('planner')}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white"
            >
              Open Mission Planner
            </button>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Saved Trips */}
            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Saved Itineraries ({savedTrips.length})
              </div>
              {savedTrips.length === 0 ? (
                <div className="p-6 rounded-2xl border border-dashed border-white/15 text-xs text-slate-400 text-center">
                  No saved missions yet — click "Save Mission" in the Trip Planner!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {savedTrips.map((trip) => {
                    const stopsCount = Object.values(trip.days || {}).reduce((acc, arr) => acc + (arr?.length || 0), 0);
                    return (
                      <div
                        key={trip.id}
                        className="rounded-2xl p-4 bg-white/[0.03] border border-white/10 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-semibold text-sm text-white">{trip.title}</div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {trip.destination} • {trip.daysCount} Days • {stopsCount} Stops
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              onLoadTrip(trip);
                              onNavigate('planner');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#00F5D4]/15 border border-[#00F5D4]/40 text-xs font-semibold text-[#00F5D4] flex items-center gap-1"
                          >
                            <Upload className="w-3.5 h-3.5" /> Load
                          </button>
                          <button
                            onClick={() => handleShareTrip(trip)}
                            aria-label="Share trip"
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteTrip(trip.id)}
                            aria-label="Delete trip"
                            className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 text-slate-300 hover:text-rose-300"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent Bookings */}
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Issued Boarding Passes ({savedBookings.length})
              </div>
              {savedBookings.length === 0 ? (
                <div className="p-6 rounded-2xl border border-dashed border-white/15 text-xs text-slate-400 text-center">
                  Book a simulated flight or hotel above to see your live passes here.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                  {savedBookings.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl p-3.5 bg-[#090D1C]/80 border border-purple-400/25 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <Ticket className="w-3.5 h-3.5 text-[#00F5D4]" />
                          <span className="text-xs font-mono text-[#00F5D4]">{b.id}</span>
                        </div>
                        <div className="text-xs font-semibold text-white mt-1">{b.title}</div>
                        <div className="text-[11px] text-slate-400">
                          {b.origin} → {b.destCode} • {b.seatOrRoom}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold text-white">{formatMoney(b.totalINR, currency, rates)}</div>
                        <div className="text-[10px] text-slate-400">{b.departDate}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
