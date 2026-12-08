import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  Plus,
  Trash2,
  GripVertical,
  Save,
  Wallet,
  Plane,
  Hotel,
  UtensilsCrossed,
  Compass,
  ArrowRightLeft
} from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import { formatMoney } from '../utils/api';

const TYPE_META = {
  destination: { label: 'Destination', icon: Compass, color: 'text-[#00F5D4] bg-[#00F5D4]/15 border-[#00F5D4]/30' },
  hotel: { label: 'Hotel', icon: Hotel, color: 'text-purple-300 bg-purple-500/15 border-purple-400/30' },
  restaurant: { label: 'Dining', icon: UtensilsCrossed, color: 'text-[#FF9E44] bg-[#FF6D00]/15 border-[#FF6D00]/30' },
  flight: { label: 'Flight', icon: Plane, color: 'text-sky-300 bg-sky-400/15 border-sky-400/30' }
};

export default function TripPlannerSection({
  activeTrip,
  setActiveTrip,
  onSaveTrip,
  currency,
  rates,
  notify
}) {
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('destination');
  const [newCostUSD, setNewCostUSD] = useState('45');
  const [newDay, setNewDay] = useState(1);
  const [newNotes, setNewNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [dragPayload, setDragPayload] = useState(null);

  const dayNumbers = useMemo(() => {
    const keys = Object.keys(activeTrip.days || {})
      .map(Number)
      .filter((n) => !Number.isNaN(n))
      .sort((a, b) => a - b);
    return keys.length ? keys : [1, 2, 3];
  }, [activeTrip.days]);

  // Convert USD-stored item costs to INR baseline for unified formatMoney()
  const USD_TO_INR = 85;

  const budgetBreakdown = useMemo(() => {
    const totals = { destination: 0, hotel: 0, restaurant: 0, flight: 0, grandUSD: 0 };
    dayNumbers.forEach((d) => {
      (activeTrip.days[d] || []).forEach((item) => {
        const c = Number(item.cost) || 0;
        const t = totals[item.type] !== undefined ? item.type : 'destination';
        totals[t] += c;
        totals.grandUSD += c;
      });
    });
    return totals;
  }, [activeTrip.days, dayNumbers]);

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: newTitle.trim(),
      type: newType,
      cost: Math.max(0, Number(newCostUSD) || 0),
      notes: newNotes.trim() || 'Scheduled in ORBITA'
    };

    setActiveTrip((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        [newDay]: [...(prev.days[newDay] || []), item]
      }
    }));

    setNewTitle('');
    setNewNotes('');
    notify(`Added "${item.title}" to Day ${newDay}`, 'success');
  };

  const handleRemoveItem = (dayNum, itemId) => {
    setActiveTrip((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        [dayNum]: (prev.days[dayNum] || []).filter((it) => it.id !== itemId)
      }
    }));
  };

  const handleAddDay = () => {
    const nextDay = (dayNumbers[dayNumbers.length - 1] || 0) + 1;
    setActiveTrip((prev) => ({
      ...prev,
      daysCount: nextDay,
      days: {
        ...prev.days,
        [nextDay]: []
      }
    }));
    notify(`Day ${nextDay} added to mission schedule`, 'info');
  };

  const handleMoveItem = (fromDay, itemId, toDay) => {
    if (fromDay === toDay) return;
    setActiveTrip((prev) => {
      const sourceList = [...(prev.days[fromDay] || [])];
      const idx = sourceList.findIndex((i) => i.id === itemId);
      if (idx === -1) return prev;
      const [moved] = sourceList.splice(idx, 1);
      return {
        ...prev,
        days: {
          ...prev.days,
          [fromDay]: sourceList,
          [toDay]: [...(prev.days[toDay] || []), moved]
        }
      };
    });
  };

  const handleDropOnDay = (targetDay) => {
    if (!dragPayload) return;
    handleMoveItem(dragPayload.fromDay, dragPayload.itemId, targetDay);
    setDragPayload(null);
  };

  const handleSave = async () => {
    setSaving(true);
    await onSaveTrip({
      ...activeTrip,
      daysCount: dayNumbers.length
    });
    setSaving(false);
  };

  return (
    <section id="planner" className="relative py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00F5D4]/10 border border-[#00F5D4]/30 text-[11px] font-mono tracking-widest text-[#00F5D4] uppercase">
              Sector 04 // Interactive Mission Itinerary &amp; Budgeter
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
              Day-by-Day <span className="aurora-text">Trip Planner</span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Drag and drop activities across days, build custom multi-day routes, track your live budget breakdown, and
              save missions to the ORBITA database.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleAddDay}
              className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 text-[#00F5D4]" />
              Add Day {dayNumbers.length + 1}
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00F5D4] to-[#7B2CBF] text-white text-xs font-bold flex items-center gap-2 shadow-[0_0_24px_rgba(0,245,212,0.28)]"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Mission'}
            </button>
          </div>
        </motion.div>

        {/* Mission Title & Live Budget Overview */}
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 glass-panel rounded-3xl p-5 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Mission Title</label>
                <input
                  type="text"
                  value={activeTrip.title}
                  onChange={(e) => setActiveTrip((p) => ({ ...p, title: e.target.value }))}
                  className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white font-semibold focus:outline-none focus:border-[#00F5D4]"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Primary Country</label>
                <select
                  value={activeTrip.destination}
                  onChange={(e) => setActiveTrip((p) => ({ ...p, destination: e.target.value }))}
                  className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#00F5D4]"
                >
                  <option value="Global">Global Multi-Stop</option>
                  {DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.country}>
                      {d.country}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Add Activity Form */}
            <form onSubmit={handleAddItem} className="pt-2 border-t border-white/10 space-y-3">
              <div className="text-xs font-semibold text-[#00F5D4] flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Add Activity / Stop
              </div>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Shibuya Sky, Marina Bay Sands, Ramen..."
                className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F5D4]"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="bg-[#090D1C] border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white"
                >
                  <option value="destination">Destination</option>
                  <option value="hotel">Hotel</option>
                  <option value="restaurant">Dining</option>
                  <option value="flight">Flight</option>
                </select>
                <select
                  value={newDay}
                  onChange={(e) => setNewDay(Number(e.target.value))}
                  className="bg-[#090D1C] border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white"
                >
                  {dayNumbers.map((d) => (
                    <option key={d} value={d}>
                      Day {d}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="0"
                  value={newCostUSD}
                  onChange={(e) => setNewCostUSD(e.target.value)}
                  placeholder="USD $"
                  className="bg-white/[0.04] border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Optional notes (time, booking ref...)"
                  className="flex-1 bg-white/[0.04] border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#00F5D4] text-[#05070F] text-xs font-bold shrink-0"
                >
                  Add Stop
                </button>
              </div>
            </form>
          </div>

          {/* Live Budget Calculator */}
          <div className="lg:col-span-7 glass-panel aurora-border rounded-3xl p-5 flex flex-col justify-between space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono uppercase text-slate-400 flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-[#00F5D4]" /> Automatic Live Budget Calculator
                </div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
                  {formatMoney(budgetBreakdown.grandUSD * USD_TO_INR, currency, rates)}
                </div>
              </div>
              <div className="text-right text-xs text-slate-400">
                <div>{dayNumbers.length} Days Planned</div>
                <div className="text-[#00F5D4] font-mono">
                  ~{formatMoney((budgetBreakdown.grandUSD / dayNumbers.length) * USD_TO_INR, currency, rates)} / day
                </div>
              </div>
            </div>

            {/* Category Breakdown Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.entries(TYPE_META).map(([key, meta]) => {
                const Icon = meta.icon;
                const amountUSD = budgetBreakdown[key] || 0;
                const pct = budgetBreakdown.grandUSD > 0 ? Math.round((amountUSD / budgetBreakdown.grandUSD) * 100) : 0;
                return (
                  <div key={key} className="bg-white/[0.03] border border-white/10 rounded-2xl p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Icon className="w-3.5 h-3.5" /> {meta.label}
                      </span>
                      <span className="font-mono">{pct}%</span>
                    </div>
                    <div className="text-sm font-bold text-white">
                      {formatMoney(amountUSD * USD_TO_INR, currency, rates)}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Visual Stacked Budget Bar */}
            <div className="space-y-1.5">
              <div className="h-2.5 w-full rounded-full bg-white/5 overflow-hidden flex">
                {budgetBreakdown.grandUSD > 0 ? (
                  <>
                    <div
                      className="bg-[#00F5D4] h-full transition-all duration-500"
                      style={{ width: `${(budgetBreakdown.destination / budgetBreakdown.grandUSD) * 100}%` }}
                    />
                    <div
                      className="bg-[#7B2CBF] h-full transition-all duration-500"
                      style={{ width: `${(budgetBreakdown.hotel / budgetBreakdown.grandUSD) * 100}%` }}
                    />
                    <div
                      className="bg-[#FF6D00] h-full transition-all duration-500"
                      style={{ width: `${(budgetBreakdown.restaurant / budgetBreakdown.grandUSD) * 100}%` }}
                    />
                    <div
                      className="bg-sky-400 h-full transition-all duration-500"
                      style={{ width: `${(budgetBreakdown.flight / budgetBreakdown.grandUSD) * 100}%` }}
                    />
                  </>
                ) : (
                  <div className="w-full h-full bg-white/10" />
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Tip: Drag cards between Day columns below or use the quick-swap selector to reorganize your route.
              </p>
            </div>
          </div>
        </div>

        {/* Day-by-Day Kanban Columns */}
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
          {dayNumbers.map((dayNum) => {
            const items = activeTrip.days[dayNum] || [];
            const dayTotalUSD = items.reduce((acc, it) => acc + (Number(it.cost) || 0), 0);
            return (
              <div
                key={dayNum}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOnDay(dayNum)}
                className="glass-panel rounded-3xl p-4 flex flex-col gap-3 min-h-[300px] border border-white/10 hover:border-[#00F5D4]/30 transition-colors"
              >
                <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-[#00F5D4]" />
                    <h3 className="font-display font-bold text-white text-base">Day {dayNum}</h3>
                  </div>
                  <span className="text-[11px] font-mono text-[#00F5D4]">
                    {formatMoney(dayTotalUSD * USD_TO_INR, currency, rates)}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-center p-4 border border-dashed border-white/15 rounded-2xl text-xs text-slate-500">
                    Drop stops here or add items to Day {dayNum}
                  </div>
                ) : (
                  <div className="space-y-2.5 flex-1">
                    {items.map((item) => {
                      const meta = TYPE_META[item.type] || TYPE_META.destination;
                      const Icon = meta.icon;
                      return (
                        <div
                          key={item.id}
                          draggable
                          onDragStart={() => setDragPayload({ fromDay: dayNum, itemId: item.id })}
                          className="group rounded-2xl p-3 bg-white/[0.04] border border-white/10 hover:border-[#00F5D4]/45 cursor-grab active:cursor-grabbing space-y-2 transition-all"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2">
                              <GripVertical className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                              <div>
                                <div className="text-xs font-semibold text-white leading-snug">{item.title}</div>
                                <div className="text-[11px] text-slate-400 mt-0.5">{item.notes}</div>
                              </div>
                            </div>
                            <button
                              onClick={() => handleRemoveItem(dayNum, item.id)}
                              aria-label="Remove stop"
                              className="text-slate-500 hover:text-rose-400 p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/5">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] border ${meta.color}`}>
                              <Icon className="w-3 h-3" /> {meta.label}
                            </span>

                            <div className="flex items-center gap-2">
                              {dayNumbers.length > 1 && (
                                <select
                                  aria-label="Move item to day"
                                  value={dayNum}
                                  onChange={(e) => handleMoveItem(dayNum, item.id, Number(e.target.value))}
                                  className="bg-[#090D1C] border border-white/10 rounded-lg px-1.5 py-0.5 text-[10px] text-slate-300"
                                >
                                  {dayNumbers.map((target) => (
                                    <option key={target} value={target}>
                                      {target === dayNum ? `D${target}` : `→ D${target}`}
                                    </option>
                                  ))}
                                </select>
                              )}
                              <span className="text-[11px] font-mono font-semibold text-white">
                                {formatMoney((Number(item.cost) || 0) * USD_TO_INR, currency, rates)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
