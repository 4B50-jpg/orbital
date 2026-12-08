import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  CloudSun,
  Wind,
  Droplets,
  Luggage,
  PhoneCall,
  ShieldAlert,
  CheckSquare,
  Square,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { DESTINATIONS, PACKING_BY_CLIMATE } from '../data/destinations';
import { fetchCurrencyRates, weatherCodeLabel } from '../utils/api';

const CURRENCIES = ['INR', 'USD', 'EUR', 'JPY', 'GBP', 'AED', 'SGD', 'THB', 'CHF', 'AUD'];

export default function SmartWidgetsSection({ selectedDestination, onSelectDestination, liveWeather }) {
  const [amount, setAmount] = useState('10000');
  const [fromCurr, setFromCurr] = useState('INR');
  const [toCurr, setToCurr] = useState(selectedDestination.currency === 'INR' ? 'USD' : selectedDestination.currency || 'USD');
  const [ratesData, setRatesData] = useState({ rates: { USD: 0.0118, EUR: 0.0112, JPY: 1.79 }, source: 'loading' });
  const [checkedItems, setCheckedItems] = useState({});
  const [durationDays, setDurationDays] = useState(5);

  useEffect(() => {
    let active = true;
    fetchCurrencyRates(fromCurr).then((data) => {
      if (active) setRatesData(data);
    });
    return () => {
      active = false;
    };
  }, [fromCurr]);

  useEffect(() => {
    if (selectedDestination.currency && CURRENCIES.includes(selectedDestination.currency)) {
      setToCurr(selectedDestination.currency);
    }
  }, [selectedDestination.currency]);

  const rate = fromCurr === toCurr ? 1 : ratesData?.rates?.[toCurr] || 0.012;
  const converted = ((parseFloat(amount) || 0) * rate).toFixed(2);

  const climatePack = PACKING_BY_CLIMATE[selectedDestination.climate] || PACKING_BY_CLIMATE.Temperate;
  const smartChecklist = [
    ...climatePack,
    { item: `${durationDays}+ Days Outfit Sets & Quick-Dry Undergarments`, category: 'Duration' },
    { item: 'Passport, Printed Visa PDF & Offline Maps Download', category: 'Critical' }
  ];

  const completedCount = smartChecklist.filter((i) => checkedItems[i.item]).length;
  const progressPct = Math.round((completedCount / smartChecklist.length) * 100);

  const weatherCurrent = liveWeather?.data?.current;
  const weatherDaily = liveWeather?.data?.daily;
  const currentSummary = weatherCodeLabel(weatherCurrent?.weather_code ?? 1);

  return (
    <section id="smart-hub" className="relative py-24 px-4 sm:px-6 lg:px-8 z-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          className="space-y-3 max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-[#00F5D4]">
            <Sparkles className="h-4 w-4" /> PHASE 05 • LIVE TELEMETRY &amp; MISSION READINESS
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
            Currency, Weather &amp; <span className="aurora-text">AI Packing SOS</span>
          </h2>
          <p className="text-slate-300 text-sm sm:text-base">
            Real-time exchange rates, live atmospheric weather telemetry for {selectedDestination.country},
            climate-smart packing intelligence, and instant emergency embassy contacts.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Live Currency Converter */}
          <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase text-[#00F5D4]">FX TELEMETRY</span>
                  <h3 className="font-display text-xl font-bold text-white">Live Currency Converter</h3>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300 flex items-center gap-1">
                  <RefreshCw className="h-3 w-3 text-[#00F5D4]" /> {ratesData.source || 'LIVE'}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Amount</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl bg-[#070b18] border border-white/15 px-4 py-3 font-display text-xl font-bold text-white focus:outline-none focus:border-[#00F5D4]"
                  />
                </div>

                <div className="grid grid-cols-11 gap-2 items-center">
                  <select
                    value={fromCurr}
                    onChange={(e) => setFromCurr(e.target.value)}
                    className="col-span-5 rounded-xl bg-[#070b18] border border-white/15 px-3 py-2.5 text-sm font-semibold text-white"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => {
                      const prevFrom = fromCurr;
                      setFromCurr(toCurr);
                      setToCurr(prevFrom);
                    }}
                    className="col-span-1 flex items-center justify-center p-2 rounded-xl bg-white/10 hover:bg-[#00F5D4]/20 text-[#00F5D4]"
                    title="Swap Currencies"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                  </button>

                  <select
                    value={toCurr}
                    onChange={(e) => setToCurr(e.target.value)}
                    className="col-span-5 rounded-xl bg-[#070b18] border border-white/15 px-3 py-2.5 text-sm font-semibold text-white"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-[#00F5D4]/15 to-[#7B2CBF]/15 border border-[#00F5D4]/30 p-4">
                <div className="text-xs font-mono text-slate-300">
                  1 {fromCurr} = {rate.toFixed(4)} {toCurr}
                </div>
                <div className="font-display text-3xl font-bold text-white mt-1">
                  {Number(converted).toLocaleString()} <span className="text-[#00F5D4] text-xl">{toCurr}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-xs">
              {['USD', 'EUR', 'JPY'].map((code) => (
                <div key={code} className="rounded-xl bg-white/5 p-2.5 text-center">
                  <div className="text-slate-400 font-mono">{code}</div>
                  <div className="font-semibold text-white mt-0.5">
                    {((parseFloat(amount) || 0) * (fromCurr === code ? 1 : ratesData?.rates?.[code] || 0)).toFixed(1)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Atmospheric Weather Widget */}
          <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-5 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#FF6D00]">OPEN-METEO LIVE SATELLITE</span>
                <h3 className="font-display text-xl font-bold text-white">
                  Weather Forecast — {selectedDestination.city}
                </h3>
              </div>
              <select
                value={selectedDestination.id}
                onChange={(e) => {
                  const found = DESTINATIONS.find((d) => d.id === e.target.value);
                  if (found) onSelectDestination(found);
                }}
                className="rounded-xl bg-[#070b18] border border-white/15 px-3 py-2 text-xs text-white"
              >
                {DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.country} ({d.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-2xl bg-[#070b18]/90 border border-white/10 p-5 flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="text-5xl">{currentSummary.icon}</div>
                <div>
                  <div className="font-display text-4xl font-bold text-white">
                    {weatherCurrent ? `${Math.round(weatherCurrent.temperature_2m)}°C` : '24°C'}
                  </div>
                  <div className="text-sm text-[#00F5D4] font-medium">{currentSummary.label}</div>
                </div>
              </div>

              <div className="flex gap-5 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Droplets className="h-4 w-4 text-[#00F5D4]" />
                  <div>
                    <div className="text-slate-400">Humidity</div>
                    <div className="font-semibold text-white">{weatherCurrent?.relative_humidity_2m ?? 58}%</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Wind className="h-4 w-4 text-[#7B2CBF]" />
                  <div>
                    <div className="text-slate-400">Wind</div>
                    <div className="font-semibold text-white">{weatherCurrent?.wind_speed_10m ?? 12} km/h</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <CloudSun className="h-4 w-4 text-[#FF6D00]" />
                  <div>
                    <div className="text-slate-400">Climate</div>
                    <div className="font-semibold text-white">{selectedDestination.climate}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Day Forecast */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(weatherDaily?.time || ['Today', 'Day +1', 'Day +2', 'Day +3']).map((dayStr, i) => {
                const maxT = weatherDaily?.temperature_2m_max?.[i] ?? 26;
                const minT = weatherDaily?.temperature_2m_min?.[i] ?? 18;
                const code = weatherDaily?.weather_code?.[i] ?? 1;
                const info = weatherCodeLabel(code);
                return (
                  <div key={dayStr} className="rounded-2xl bg-white/5 border border-white/10 p-3.5 text-center space-y-1">
                    <div className="text-[11px] font-mono text-slate-400">{dayStr}</div>
                    <div className="text-2xl">{info.icon}</div>
                    <div className="font-display font-bold text-white text-sm">
                      {Math.round(maxT)}° <span className="text-slate-400 font-normal">/ {Math.round(minT)}°</span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{info.label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Packing Checklist */}
          <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#00F5D4] flex items-center gap-1.5">
                  <Luggage className="h-3.5 w-3.5" /> AI CLIMATE PACKING MATRIX
                </span>
                <h3 className="font-display text-xl font-bold text-white">
                  Smart Packing ({selectedDestination.climate} • {durationDays} Days)
                </h3>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Days:</span>
                {[3, 5, 7, 10].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDurationDays(d)}
                    className={`px-2.5 py-1 rounded-lg font-mono ${
                      durationDays === d ? 'bg-[#00F5D4] text-[#05070F] font-bold' : 'bg-white/5 text-slate-300'
                    }`}
                  >
                    {d}d
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Readiness Progress</span>
                <span className="text-[#00F5D4]">{progressPct}% Packed</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#00F5D4] via-[#7B2CBF] to-[#FF6D00] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
              {smartChecklist.map((entry) => {
                const checked = !!checkedItems[entry.item];
                return (
                  <button
                    key={entry.item}
                    onClick={() => setCheckedItems((prev) => ({ ...prev, [entry.item]: !prev[entry.item] }))}
                    className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition ${
                      checked
                        ? 'bg-emerald-500/10 border-emerald-400/40 text-slate-300 line-through'
                        : 'bg-[#070b18] border-white/10 text-slate-200 hover:border-white/25'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="h-4 w-4 text-[#00F5D4] shrink-0 mt-0.5" />
                    )}
                    <div className="text-xs">
                      <div className="font-medium">{entry.item}</div>
                      <span className="text-[10px] font-mono text-slate-400">{entry.category}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Emergency SOS & Embassy Contacts */}
          <div className="lg:col-span-5 glass-panel aurora-border rounded-3xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase text-[#FF6D00] flex items-center gap-1.5">
                    <ShieldAlert className="h-3.5 w-3.5" /> EMERGENCY SOS BEACON
                  </span>
                  <h3 className="font-display text-xl font-bold text-white">{selectedDestination.country} Helplines</h3>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[10px] font-mono">
                  24/7 ACTIVE
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#070b18] p-3.5 border border-white/10">
                  <div className="text-[11px] text-slate-400">Local Police</div>
                  <div className="font-display text-2xl font-bold text-white mt-0.5 flex items-center gap-2">
                    <PhoneCall className="h-4 w-4 text-[#00F5D4]" /> {selectedDestination.emergency.police}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#070b18] p-3.5 border border-white/10">
                  <div className="text-[11px] text-slate-400">Medical / Ambulance</div>
                  <div className="font-display text-2xl font-bold text-white mt-0.5 flex items-center gap-2">
                    <PhoneCall className="h-4 w-4 text-[#FF6D00]" /> {selectedDestination.emergency.ambulance}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#070b18] p-3.5 border border-white/10 col-span-2">
                  <div className="text-[11px] text-slate-400">Tourist Police Assistance</div>
                  <div className="font-display text-lg font-bold text-[#00F5D4] mt-0.5">
                    {selectedDestination.emergency.touristPolice}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#070b18] p-3.5 border border-white/10 col-span-2">
                  <div className="text-[11px] text-slate-400">Embassy / Consular Emergency Desk</div>
                  <div className="font-mono text-sm font-semibold text-white mt-0.5">
                    {selectedDestination.emergency.embassy}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-rose-500/10 border border-rose-400/25 p-3.5 text-xs text-rose-200">
              Safety Telemetry Score: <strong>{selectedDestination.safetyScore}/100</strong>. Keep offline PDF
              passport &amp; boarding pass copies downloaded before transit.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
