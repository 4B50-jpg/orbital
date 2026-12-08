import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plane,
  Hotel,
  Calendar,
  Users,
  Sparkles,
  CheckCircle2,
  Download,
  QrCode,
  X,
  ArrowRight,
  Star,
  Plus
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { jsPDF } from 'jspdf';
import { DESTINATIONS, PRESET_CITIES } from '../data/destinations';
import { estimateTravelMetrics, haversineDistanceKm } from '../utils/geo';
import { saveBookingToBackend } from '../utils/api';

const SEAT_ROWS = [1, 2, 3, 4];
const SEAT_COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
const OCCUPIED_SEATS = new Set(['1B', '2D', '3A', '3F', '4C']);

export default function BookingEngineSection({ selectedDestination, userLocation, onAddToPlanner }) {
  const [tab, setTab] = useState('flights'); // 'flights' | 'hotels'
  const [originIata, setOriginIata] = useState('BLR');
  const [destId, setDestId] = useState(selectedDestination.id);
  const [departDate, setDepartDate] = useState('2026-12-20');
  const [returnDate, setReturnDate] = useState('2026-12-26');
  const [passengers, setPassengers] = useState(1);
  const [cabin, setCabin] = useState('Economy');

  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedSeat, setSelectedSeat] = useState('2A');
  const [selectedRoom, setSelectedRoom] = useState('Nebula Skyline King');
  const [passengerName, setPassengerName] = useState('Aarav Sharma');
  const [passengerEmail, setPassengerEmail] = useState('aarav@orbita.space');
  const [issuedPass, setIssuedPass] = useState(null);

  const dest = useMemo(
    () => DESTINATIONS.find((d) => d.id === destId) || selectedDestination,
    [destId, selectedDestination]
  );

  const originCity = useMemo(
    () => PRESET_CITIES.find((c) => c.iata === originIata) || { name: userLocation.name, lat: userLocation.lat, lon: userLocation.lon, iata: originIata },
    [originIata, userLocation]
  );

  const distanceKm = useMemo(
    () => haversineDistanceKm(originCity.lat, originCity.lon, dest.lat, dest.lon),
    [originCity, dest]
  );

  const baseMetrics = useMemo(() => estimateTravelMetrics(distanceKm), [distanceKm]);
  const cabinMultiplier = cabin === 'First Suite' ? 2.8 : cabin === 'Business' ? 1.85 : 1;

  const flightResults = useMemo(() => {
    const baseUSD = Math.round(baseMetrics.flightCostUSD * cabinMultiplier);
    const hrs = Math.max(1.5, baseMetrics.flightHours);
    const hStr = `${Math.floor(hrs)}h ${Math.round((hrs % 1) * 60)}m`;
    return [
      {
        id: 'fl-1',
        kind: 'flight',
        airline: 'ORBITA StarLiner',
        flightNo: `OB-${dest.iata}402`,
        departTime: '06:30',
        arriveTime: '14:15',
        duration: hStr,
        stops: 'Non-Stop',
        priceUSD: baseUSD,
        badge: 'Fastest Orbit'
      },
      {
        id: 'fl-2',
        kind: 'flight',
        airline: 'AeroVerse HyperJet',
        flightNo: `AV-${dest.iata}819`,
        departTime: '13:45',
        arriveTime: '22:10',
        duration: `${Math.floor(hrs + 1.2)}h 25m`,
        stops: '1 Hub Transfer',
        priceUSD: Math.round(baseUSD * 0.84),
        badge: 'Best Value'
      },
      {
        id: 'fl-3',
        kind: 'flight',
        airline: 'Cosmos Prime Air',
        flightNo: `CP-${dest.iata}901`,
        departTime: '21:15',
        arriveTime: '05:40+1',
        duration: hStr,
        stops: 'Non-Stop Nightliner',
        priceUSD: Math.round(baseUSD * 1.12),
        badge: 'Starlight Cabin'
      }
    ];
  }, [baseMetrics, cabinMultiplier, dest.iata]);

  const hotelResults = useMemo(() => {
    const baseNight = Math.round(dest.avgDailyUSD * 0.72 * (cabin === 'First Suite' ? 1.9 : cabin === 'Business' ? 1.35 : 1));
    return [
      {
        id: 'ht-1',
        kind: 'hotel',
        name: `The Nebula Observatory ${dest.city.split('&')[0].trim()}`,
        rating: '4.9',
        tier: '5-Star Orbital Luxury',
        priceUSD: Math.round(baseNight * 1.35),
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
        amenities: ['Skyline Infinity Pool', 'Breakfast Included', 'Airport Warp Shuttle']
      },
      {
        id: 'ht-2',
        kind: 'hotel',
        name: `Aether Glass Suites ${dest.country}`,
        rating: '4.7',
        tier: '4-Star Boutique',
        priceUSD: baseNight,
        image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
        amenities: ['Panoramic Terrace', 'High-Speed Fiber', 'Late Checkout']
      },
      {
        id: 'ht-3',
        kind: 'hotel',
        name: `Solaris Capsule & Pod Hub`,
        rating: '4.5',
        tier: 'Smart Futuristic Stay',
        priceUSD: Math.round(baseNight * 0.62),
        image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
        amenities: ['Biometric Lock', 'Central Transit Access', '24/7 Lounge']
      }
    ];
  }, [dest, cabin]);

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    const totalUSD = selectedItem.priceUSD * passengers;
    const payload = {
      kind: selectedItem.kind,
      passengerName,
      passengerEmail,
      origin: originIata,
      destination: `${dest.city} (${dest.iata})`,
      country: dest.country,
      departDate,
      returnDate,
      passengers,
      cabin,
      seatOrRoom: selectedItem.kind === 'flight' ? selectedSeat : selectedRoom,
      provider: selectedItem.kind === 'flight' ? selectedItem.airline : selectedItem.name,
      code: selectedItem.kind === 'flight' ? selectedItem.flightNo : `HTL-${dest.iata}`,
      totalUSD,
      totalINR: Math.round(totalUSD * 84.5)
    };
    const saved = await saveBookingToBackend(payload);
    setIssuedPass(saved);
    setSelectedItem(null);
  };

  const downloadBoardingPassPDF = (pass) => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [210, 100] });
    doc.setFillColor(5, 7, 15);
    doc.rect(0, 0, 210, 100, 'F');

    doc.setDrawColor(0, 245, 212);
    doc.setLineWidth(0.8);
    doc.roundedRect(6, 6, 198, 88, 4, 4);

    doc.setTextColor(0, 245, 212);
    doc.setFontSize(18);
    doc.text('ORBITA // COSMIC BOARDING PASS', 14, 18);

    doc.setTextColor(180, 190, 210);
    doc.setFontSize(9);
    doc.text(`BOOKING REF: ${pass.id}   |   CLASS: ${pass.cabin.toUpperCase()}`, 14, 25);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text(`${pass.origin}  --->  ${pass.destination}`, 14, 42);

    doc.setFontSize(11);
    doc.setTextColor(220, 230, 245);
    doc.text(`PASSENGER: ${pass.passengerName.toUpperCase()}`, 14, 56);
    doc.text(`CARRIER / STAY: ${pass.provider} (${pass.code})`, 14, 64);
    doc.text(`DATE: ${pass.departDate}   |   SEAT / ROOM: ${pass.seatOrRoom}`, 14, 72);
    doc.text(`TOTAL PAID: $${pass.totalUSD} USD (INR ${pass.totalINR.toLocaleString()})`, 14, 80);

    doc.setTextColor(255, 109, 0);
    doc.setFontSize(10);
    doc.text('STATUS: CONFIRMED • GATE ORB-07', 14, 89);

    doc.save(`ORBITA_BoardingPass_${pass.id}.pdf`);
  };

  return (
    <section id="bookings" className="relative py-24 px-4 sm:px-6 lg:px-8 z-10">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-[#FF6D00]">
              <Sparkles className="h-4 w-4" /> PHASE 03 • LIVE BOOKING SIMULATION ENGINE
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
              Flights, Suites &amp; <span className="aurora-text">Cosmic Boarding Passes</span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Compare dynamic hyper-flight corridors and orbital stays, pick your exact cabin seat or suite, and
              mint a downloadable PDF + QR Boarding Pass.
            </p>
          </div>

          <div className="inline-flex rounded-2xl glass-panel p-1.5 border border-white/15">
            <button
              onClick={() => setTab('flights')}
              className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
                tab === 'flights' ? 'bg-[#00F5D4] text-[#05070F]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Plane className="h-4 w-4" /> Flights
            </button>
            <button
              onClick={() => setTab('hotels')}
              className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
                tab === 'hotels' ? 'bg-[#7B2CBF] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Hotel className="h-4 w-4" /> Hotels &amp; Stays
            </button>
          </div>
        </motion.div>

        {/* Search Console */}
        <div className="glass-panel rounded-3xl p-5 grid sm:grid-cols-2 lg:grid-cols-6 gap-3.5 items-end">
          <div>
            <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">Origin Hub</label>
            <select
              value={originIata}
              onChange={(e) => setOriginIata(e.target.value)}
              className="w-full rounded-xl bg-[#070b18] border border-white/15 px-3 py-2.5 text-sm text-white"
            >
              {PRESET_CITIES.map((c) => (
                <option key={c.iata} value={c.iata}>
                  {c.iata} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">Destination</label>
            <select
              value={destId}
              onChange={(e) => setDestId(e.target.value)}
              className="w-full rounded-xl bg-[#070b18] border border-white/15 px-3 py-2.5 text-sm text-white"
            >
              {DESTINATIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.iata} — {d.country}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">
              <Calendar className="h-3 w-3 inline mr-1" /> Depart
            </label>
            <input
              type="date"
              value={departDate}
              onChange={(e) => setDepartDate(e.target.value)}
              className="w-full rounded-xl bg-[#070b18] border border-white/15 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">Return</label>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className="w-full rounded-xl bg-[#070b18] border border-white/15 px-3 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">
              <Users className="h-3 w-3 inline mr-1" /> Travellers
            </label>
            <select
              value={passengers}
              onChange={(e) => setPassengers(Number(e.target.value))}
              className="w-full rounded-xl bg-[#070b18] border border-white/15 px-3 py-2.5 text-sm text-white"
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Passenger' : 'Passengers'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">Tier / Cabin</label>
            <select
              value={cabin}
              onChange={(e) => setCabin(e.target.value)}
              className="w-full rounded-xl bg-[#070b18] border border-white/15 px-3 py-2.5 text-sm text-white"
            >
              <option value="Economy">Orbital Economy</option>
              <option value="Business">Stratosphere Business</option>
              <option value="First Suite">First Suite</option>
            </select>
          </div>
        </div>

        {/* Results Cards */}
        {tab === 'flights' ? (
          <div className="grid md:grid-cols-3 gap-6">
            {flightResults.map((fl) => {
              const totalUSD = fl.priceUSD * passengers;
              const totalINR = Math.round(totalUSD * 84.5);
              return (
                <motion.div
                  key={fl.id}
                  whileHover={{ y: -4 }}
                  className="glass-card rounded-3xl p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-[#00F5D4]/15 text-[#00F5D4] border border-[#00F5D4]/30">
                        {fl.badge}
                      </span>
                      <span className="text-xs font-mono text-slate-400">{fl.flightNo}</span>
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-bold text-white">{fl.airline}</h3>
                      <p className="text-xs text-slate-400">{cabin} • {fl.stops}</p>
                    </div>

                    <div className="rounded-2xl bg-[#070b18] p-4 border border-white/10 flex items-center justify-between">
                      <div>
                        <div className="font-display text-xl font-bold text-white">{fl.departTime}</div>
                        <div className="text-xs font-mono text-[#00F5D4]">{originIata}</div>
                      </div>
                      <div className="text-center px-2">
                        <div className="text-[11px] font-mono text-slate-400">{fl.duration}</div>
                        <div className="flex items-center gap-1 text-[#7B2CBF] my-0.5">
                          <span className="h-[1px] w-8 bg-white/20" />
                          <Plane className="h-3.5 w-3.5" />
                          <span className="h-[1px] w-8 bg-white/20" />
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-display text-xl font-bold text-white">{fl.arriveTime}</div>
                        <div className="text-xs font-mono text-[#FF6D00]">{dest.iata}</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-display text-2xl font-bold text-white">${totalUSD}</div>
                      <div className="text-xs font-mono text-slate-400">₹{totalINR.toLocaleString()}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          onAddToPlanner({
                            title: `Flight ${fl.flightNo} (${originIata} → ${dest.iata})`,
                            type: 'flight',
                            cost: totalUSD,
                            notes: `${fl.airline} • ${cabin}`
                          })
                        }
                        className="p-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white"
                        title="Add to Trip Planner"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setSelectedItem(fl)}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00F5D4] to-[#4cc9f0] text-[#05070F] font-semibold text-xs flex items-center gap-1.5"
                      >
                        Select Seat <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {hotelResults.map((ht) => {
              const totalINR = Math.round(ht.priceUSD * 84.5);
              return (
                <motion.div
                  key={ht.id}
                  whileHover={{ y: -4 }}
                  className="glass-card rounded-3xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-44 overflow-hidden bg-slate-900">
                      <img src={ht.image} alt={ht.name} className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05070F] via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[11px] font-mono text-[#00F5D4] border border-white/15">
                        {ht.tier}
                      </span>
                      <span className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-semibold flex items-center gap-1">
                        <Star className="h-3 w-3 fill-amber-300" /> {ht.rating}
                      </span>
                    </div>

                    <div className="p-5 space-y-3">
                      <h3 className="font-display text-lg font-bold text-white">{ht.name}</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {ht.amenities.map((a) => (
                          <span key={a} className="px-2 py-0.5 rounded-md bg-white/5 text-[11px] text-slate-300 border border-white/5">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-display text-2xl font-bold text-white">
                        ${ht.priceUSD}
                        <span className="text-xs font-normal text-slate-400">/night</span>
                      </div>
                      <div className="text-xs font-mono text-slate-400">₹{totalINR.toLocaleString()}/night</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          onAddToPlanner({
                            title: `Stay at ${ht.name}`,
                            type: 'hotel',
                            cost: ht.priceUSD,
                            notes: `${ht.tier} in ${dest.country}`
                          })
                        }
                        className="p-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white"
                        title="Add to Trip Planner"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setSelectedItem(ht)}
                        className="px-4 py-2.5 rounded-xl bg-[#7B2CBF] hover:bg-[#7B2CBF]/85 text-white font-semibold text-xs flex items-center gap-1.5"
                      >
                        Book Room <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Seat/Room Selection & Checkout Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setSelectedItem(null)}
          >
            <motion.form
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleConfirmBooking}
              className="glass-panel aurora-border rounded-3xl max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono text-[#00F5D4] uppercase">ORBITA CHECKOUT TERMINAL</span>
                  <h3 className="font-display text-xl font-bold text-white">
                    {selectedItem.kind === 'flight' ? `${selectedItem.airline} (${selectedItem.flightNo})` : selectedItem.name}
                  </h3>
                </div>
                <button type="button" onClick={() => setSelectedItem(null)} className="p-2 rounded-xl bg-white/5 text-slate-300">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {selectedItem.kind === 'flight' ? (
                <div className="rounded-2xl bg-[#070b18] p-4 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-400">SELECT CABIN SEAT</span>
                    <span className="font-mono text-[#00F5D4]">Selected: {selectedSeat}</span>
                  </div>
                  <div className="grid grid-cols-6 gap-2 max-w-xs mx-auto">
                    {SEAT_ROWS.map((row) =>
                      SEAT_COLS.map((col) => {
                        const code = `${row}${col}`;
                        const occupied = OCCUPIED_SEATS.has(code);
                        const chosen = selectedSeat === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            disabled={occupied}
                            onClick={() => setSelectedSeat(code)}
                            className={`py-2 rounded-lg text-xs font-mono font-semibold transition ${
                              occupied
                                ? 'bg-white/5 text-slate-600 cursor-not-allowed'
                                : chosen
                                ? 'bg-[#00F5D4] text-[#05070F] shadow-[0_0_15px_rgba(0,245,212,0.5)]'
                                : 'bg-white/10 text-slate-200 hover:bg-[#7B2CBF]/40'
                            }`}
                          >
                            {code}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-400 uppercase">Choose Suite Configuration</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Nebula Skyline King', 'Aurora Panoramic Twin', 'Zero-G Penthouse', 'Orbital Studio'].map((rm) => (
                      <button
                        key={rm}
                        type="button"
                        onClick={() => setSelectedRoom(rm)}
                        className={`p-3 rounded-xl text-xs font-medium border text-left transition ${
                          selectedRoom === rm
                            ? 'bg-[#7B2CBF]/35 border-[#00F5D4] text-white'
                            : 'bg-white/5 border-white/10 text-slate-300'
                        }`}
                      >
                        {rm}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Lead Traveller Name</label>
                  <input
                    required
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    className="w-full rounded-xl bg-[#070b18] border border-white/15 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Dispatch Email</label>
                  <input
                    required
                    type="email"
                    value={passengerEmail}
                    onChange={(e) => setPassengerEmail(e.target.value)}
                    className="w-full rounded-xl bg-[#070b18] border border-white/15 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-white/5 p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Total Simulation Fare ({passengers}x)</div>
                  <div className="font-display text-2xl font-bold text-white">
                    ${selectedItem.priceUSD * passengers}{' '}
                    <span className="text-sm font-mono text-[#00F5D4]">
                      (₹{Math.round(selectedItem.priceUSD * passengers * 84.5).toLocaleString()})
                    </span>
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00F5D4] to-[#7B2CBF] text-[#05070F] font-bold text-sm hover:opacity-95"
                >
                  Mint Boarding Pass
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cosmic Boarding Pass / Voucher Modal */}
      <AnimatePresence>
        {issuedPass && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setIssuedPass(null)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel aurora-border rounded-3xl max-w-xl w-full p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-300 text-xs font-mono">
                  <CheckCircle2 className="h-4 w-4" /> BOOKING CONFIRMED • {issuedPass.id}
                </div>
                <button onClick={() => setIssuedPass(null)} className="p-1.5 rounded-lg bg-white/5 text-slate-300">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Ticket Card */}
              <div className="rounded-2xl bg-gradient-to-br from-[#0a1026] via-[#101736] to-[#080d1d] border border-[#00F5D4]/40 p-5 flex flex-col sm:flex-row gap-5 items-center justify-between">
                <div className="space-y-3 flex-1 w-full">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-lg aurora-text">ORBITA PASS</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#FF6D00]/20 text-[#FF6D00]">
                      {issuedPass.cabin}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 font-display text-2xl font-bold text-white">
                    <span>{issuedPass.origin}</span>
                    <Plane className="h-5 w-5 text-[#00F5D4]" />
                    <span>{issuedPass.destination}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 block">Traveller</span>
                      <span className="font-semibold text-white">{issuedPass.passengerName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Seat / Suite</span>
                      <span className="font-mono font-semibold text-[#00F5D4]">{issuedPass.seatOrRoom}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Carrier / Property</span>
                      <span className="font-medium text-slate-200">{issuedPass.provider}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Departure Date</span>
                      <span className="font-mono text-slate-200">{issuedPass.departDate}</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-white flex flex-col items-center gap-1 shrink-0">
                  <QRCodeSVG
                    value={JSON.stringify({
                      ref: issuedPass.id,
                      name: issuedPass.passengerName,
                      route: `${issuedPass.origin}->${issuedPass.destination}`,
                      seat: issuedPass.seatOrRoom
                    })}
                    size={104}
                    level="M"
                  />
                  <span className="text-[9px] font-mono text-slate-900 font-bold flex items-center gap-1">
                    <QrCode className="h-2.5 w-2.5" /> {issuedPass.id}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => downloadBoardingPassPDF(issuedPass)}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#00F5D4] text-[#05070F] font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90"
                >
                  <Download className="h-4 w-4" /> Download Cosmic PDF Pass
                </button>
                <button
                  onClick={() => setIssuedPass(null)}
                  className="py-3 px-5 rounded-xl bg-white/10 text-white text-sm font-medium"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
