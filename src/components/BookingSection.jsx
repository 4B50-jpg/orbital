import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlaneTakeoff,
  Hotel,
  Calendar,
  Users,
  Sparkles,
  Check,
  Download,
  QrCode,
  X,
  PlusCircle,
  Star
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { jsPDF } from 'jspdf';
import { AIRLINES, DESTINATIONS, HOTEL_CHAINS, HUB_CITIES } from '../data/destinations';
import { createBooking, formatMoney } from '../utils/api';
import { haversineKm } from '../utils/geo';

const SEAT_ROWS = [1, 2, 3, 4];
const SEAT_COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
const OCCUPIED_SEATS = new Set(['1B', '2C', '2E', '3D', '4A']);

const ROOM_TIERS = [
  { id: 'standard', label: 'Orbital Pod', multiplier: 1, perk: 'City Skyline View' },
  { id: 'deluxe', label: 'Aurora Horizon Suite', multiplier: 1.45, perk: 'Corner Glass + Breakfast' },
  { id: 'penthouse', label: 'Nebula Penthouse', multiplier: 2.1, perk: 'Private Lounge & Spa' }
];

export default function BookingSection({
  currency,
  rates,
  selectedDestId,
  selectedOriginShort,
  selectedDepartDate,
  onBookingCreated,
  onAddBookingToTrip,
  notify
}) {
  const [tab, setTab] = useState('flights');
  const [originShort, setOriginShort] = useState(selectedOriginShort || 'DEL');
  const [destId, setDestId] = useState(selectedDestId || 'jp');
  const [departDate, setDepartDate] = useState(selectedDepartDate || '2026-12-20');
  const [returnDate, setReturnDate] = useState('2026-12-26');
  const [passengers, setPassengers] = useState(1);

  const [checkoutItem, setCheckoutItem] = useState(null);
  const [selectedSeat, setSelectedSeat] = useState('1A');
  const [selectedRoomTier, setSelectedRoomTier] = useState('deluxe');
  const [travelerName, setTravelerName] = useState('Aarav Sharma');
  const [travelerEmail, setTravelerEmail] = useState('aarav@orbita.space');
  const [submitting, setSubmitting] = useState(false);
  const [issuedPass, setIssuedPass] = useState(null);

  const qrWrapperRef = useRef(null);

  // Sync if user searches from Hero dock or clicks from a destination dossier
  React.useEffect(() => {
    if (selectedDestId) setDestId(selectedDestId);
  }, [selectedDestId]);

  React.useEffect(() => {
    if (selectedOriginShort) setOriginShort(selectedOriginShort);
  }, [selectedOriginShort]);

  React.useEffect(() => {
    if (selectedDepartDate) setDepartDate(selectedDepartDate);
  }, [selectedDepartDate]);

  const originHub = HUB_CITIES.find((h) => h.short === originShort) || HUB_CITIES[0];
  const destination = DESTINATIONS.find((d) => d.id === destId) || DESTINATIONS[0];

  const nightsCount = useMemo(() => {
    const d1 = new Date(departDate);
    const d2 = new Date(returnDate);
    const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
    return Number.isFinite(diff) && diff > 0 ? diff : 4;
  }, [departDate, returnDate]);

  const flightResults = useMemo(() => {
    const dist = haversineKm(originHub.lat, originHub.lon, destination.lat, destination.lon);
    const baseHours = Math.max(1.8, dist / 830);
    return AIRLINES.slice(0, 4).map((airline, idx) => {
      const pricePerPax = Math.round((destination.avgFlightINR * (0.92 + idx * 0.14)) + dist * 0.8);
      const depHour = 6 + idx * 4;
      const arrHour = (depHour + Math.round(baseHours)) % 24;
      return {
        id: `flt-${airline.code}-${destination.airportCode}-${idx}`,
        kind: 'flight',
        airline: airline.name,
        flightNo: `${airline.code}-${400 + idx * 117}`,
        tier: airline.tier,
        badge: airline.badge,
        originCode: originHub.short,
        originCity: originHub.name,
        destCode: destination.airportCode,
        destCity: `${destination.city}, ${destination.country}`,
        depTime: `${String(depHour).padStart(2, '0')}:30`,
        arrTime: `${String(arrHour).padStart(2, '0')}:15`,
        duration: `${Math.floor(baseHours)}h ${Math.round((baseHours % 1) * 60)}m`,
        stops: idx % 2 === 0 ? 'Non-stop' : '1 Orbital Hub',
        pricePerPaxINR: pricePerPax
      };
    });
  }, [originHub, destination]);

  const hotelResults = useMemo(() => {
    return HOTEL_CHAINS.map((chain, idx) => ({
      id: `htl-${destination.id}-${idx}`,
      kind: 'hotel',
      name: `${chain.prefix} ${destination.city.split('&')[0].trim()}`,
      location: `${destination.city}, ${destination.country}`,
      image: chain.image,
      rating: chain.rating,
      amenities: chain.amenities,
      nightlyINR: Math.round(destination.avgHotelNightINR * (0.9 + idx * 0.22)),
      nights: nightsCount
    }));
  }, [destination, nightsCount]);

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!checkoutItem) return;
    setSubmitting(true);

    const tierMeta = ROOM_TIERS.find((r) => r.id === selectedRoomTier) || ROOM_TIERS[0];
    const totalINR =
      checkoutItem.kind === 'flight'
        ? checkoutItem.pricePerPaxINR * passengers
        : Math.round(checkoutItem.nightlyINR * tierMeta.multiplier * checkoutItem.nights);

    const bookingPayload = {
      type: checkoutItem.kind,
      travelerName,
      travelerEmail,
      passengers,
      departDate,
      returnDate,
      origin: originHub.short,
      destination: `${destination.city}, ${destination.country}`,
      destCode: destination.airportCode,
      title:
        checkoutItem.kind === 'flight'
          ? `${checkoutItem.airline} (${checkoutItem.flightNo})`
          : `${checkoutItem.name} (${tierMeta.label})`,
      seatOrRoom: checkoutItem.kind === 'flight' ? `Seat ${selectedSeat}` : tierMeta.label,
      totalINR
    };

    const saved = await createBooking(bookingPayload);
    setSubmitting(false);
    setCheckoutItem(null);
    setIssuedPass(saved);
    onBookingCreated(saved);
    notify(`Cosmic Pass ${saved.id} confirmed & persisted!`, 'success');
  };

  const handleDownloadPDF = () => {
    if (!issuedPass) return;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [210, 105] });

    // Dark cosmic card background
    doc.setFillColor(5, 7, 15);
    doc.rect(0, 0, 210, 105, 'F');

    // Neon cyan & violet accent bars
    doc.setFillColor(0, 245, 212);
    doc.rect(0, 0, 210, 4, 'F');
    doc.setFillColor(123, 44, 191);
    doc.rect(0, 101, 210, 4, 'F');

    // Header
    doc.setTextColor(0, 245, 212);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('ORBITA // COSMIC BOARDING PASS', 14, 18);

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(9);
    doc.text(`BOOKING REF: ${issuedPass.id}   •   ISSUED ${new Date().toLocaleDateString()}`, 14, 25);

    // Main Route / Stay
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text(
      issuedPass.type === 'flight'
        ? `${issuedPass.origin}  --->  ${issuedPass.destCode}`
        : issuedPass.destination.toUpperCase(),
      14,
      42
    );

    doc.setFontSize(11);
    doc.setTextColor(226, 232, 240);
    doc.text(`PASSENGER: ${issuedPass.travelerName}`, 14, 56);
    doc.text(`CARRIER / STAY: ${issuedPass.title}`, 14, 64);
    doc.text(`ASSIGNMENT: ${issuedPass.seatOrRoom}   |   PAX: ${issuedPass.passengers}`, 14, 72);
    doc.text(`DATES: ${issuedPass.departDate} to ${issuedPass.returnDate}`, 14, 80);

    doc.setTextColor(255, 109, 0);
    doc.setFontSize(12);
    doc.text(`TOTAL PAID: INR ${Math.round(issuedPass.totalINR).toLocaleString('en-IN')}`, 14, 92);

    // Embed QR Code from hidden/rendered canvas
    const canvas = qrWrapperRef.current?.querySelector('canvas');
    if (canvas) {
      const imgData = canvas.toDataURL('image/png');
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(156, 22, 40, 40, 3, 3, 'F');
      doc.addImage(imgData, 'PNG', 158, 24, 36, 36);
      doc.setTextColor(148, 163, 184);
      doc.setFontSize(8);
      doc.text('SCAN AT GATE', 164, 68);
    }

    doc.save(`ORBITA-PASS-${issuedPass.id}.pdf`);
    notify(`Downloaded ORBITA-PASS-${issuedPass.id}.pdf`, 'success');
  };

  return (
    <section id="booking" className="relative py-24 px-4 sm:px-6 cosmic-grid">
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7B2CBF]/20 border border-purple-400/35 text-[11px] font-mono tracking-widest text-purple-200 uppercase">
              Sector 03 // Quantum Flight &amp; Stay Simulator
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
              Live Booking <span className="aurora-text">Simulation Engine</span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Search dynamic flights and futuristic hotels, select exact cabin seats or suite tiers, and generate a
              downloadable PDF Cosmic Boarding Pass with a scannable QR code.
            </p>
          </div>

          <div className="flex items-center gap-2 glass-panel rounded-2xl p-1.5 self-start lg:self-auto">
            <button
              onClick={() => setTab('flights')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                tab === 'flights'
                  ? 'bg-gradient-to-r from-[#00F5D4] to-[#38BDF8] text-[#05070F]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <PlaneTakeoff className="w-4 h-4" /> Flights
            </button>
            <button
              onClick={() => setTab('hotels')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                tab === 'hotels'
                  ? 'bg-gradient-to-r from-[#7B2CBF] to-[#FF6D00] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Hotel className="w-4 h-4" /> Hotels
            </button>
          </div>
        </motion.div>

        {/* Search Parameters Panel */}
        <div className="glass-panel rounded-3xl p-5 grid sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1">Origin Hub</label>
            <select
              value={originShort}
              onChange={(e) => setOriginShort(e.target.value)}
              className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white"
            >
              {HUB_CITIES.map((h) => (
                <option key={h.short} value={h.short}>
                  {h.short} — {h.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1">Destination</label>
            <select
              value={destId}
              onChange={(e) => setDestId(e.target.value)}
              className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white"
            >
              {DESTINATIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.airportCode} — {d.country} ({d.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-[#00F5D4]" /> Depart / Check-in
            </label>
            <input
              type="date"
              value={departDate}
              onChange={(e) => setDepartDate(e.target.value)}
              className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-[#FF6D00]" /> Return / Check-out
            </label>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1 flex items-center gap-1">
              <Users className="w-3 h-3 text-purple-300" /> Travelers
            </label>
            <select
              value={passengers}
              onChange={(e) => setPassengers(Number(e.target.value))}
              className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Traveler' : 'Travelers'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dynamic Results Grid */}
        {tab === 'flights' ? (
          <div className="grid md:grid-cols-2 gap-5">
            {flightResults.map((flt) => (
              <motion.div
                key={flt.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass-card rounded-3xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-white text-lg">{flt.airline}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#00F5D4]/15 text-[#00F5D4] border border-[#00F5D4]/30">
                        {flt.flightNo}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {flt.tier} • {flt.badge}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400">{passengers} Pax Total</div>
                    <div className="font-display text-xl font-bold text-white">
                      {formatMoney(flt.pricePerPaxINR * passengers, currency, rates)}
                    </div>
                  </div>
                </div>

                {/* Flight Trajectory Visual */}
                <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-3.5 grid grid-cols-3 items-center text-center">
                  <div>
                    <div className="text-lg font-display font-bold text-white">{flt.depTime}</div>
                    <div className="text-xs font-mono text-[#00F5D4]">{flt.originCode}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[10px] font-mono text-slate-400">{flt.duration}</div>
                    <div className="h-[2px] w-full bg-gradient-to-r from-[#00F5D4] via-[#7B2CBF] to-[#FF6D00] relative">
                      <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_10px_#00F5D4]" />
                    </div>
                    <div className="text-[10px] text-purple-300">{flt.stops}</div>
                  </div>
                  <div>
                    <div className="text-lg font-display font-bold text-white">{flt.arrTime}</div>
                    <div className="text-xs font-mono text-[#FF9E44]">{flt.destCode}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setCheckoutItem(flt)}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00F5D4] to-[#38BDF8] text-[#05070F] font-bold text-xs flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
                  >
                    <Sparkles className="w-4 h-4" />
                    Select Seat &amp; Issue Pass
                  </button>
                  <button
                    onClick={() =>
                      onAddBookingToTrip({
                        title: `${flt.airline} (${flt.originCode}→${flt.destCode})`,
                        type: 'flight',
                        cost: Math.round((flt.pricePerPaxINR * passengers) / 85),
                        notes: `${flt.flightNo} • ${departDate}`
                      })
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-[#00F5D4]" />
                    Plan
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-5">
            {hotelResults.map((htl) => (
              <motion.div
                key={htl.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass-card rounded-3xl overflow-hidden flex flex-col justify-between"
              >
                <div className="relative h-44 bg-[#090D1C]">
                  <img
                    src={htl.image}
                    alt={htl.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05070F] via-transparent to-transparent" />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-xs text-amber-300 font-semibold flex items-center gap-1 border border-white/15">
                    <Star className="w-3.5 h-3.5 fill-amber-300" /> {htl.rating}
                  </span>
                </div>

                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">{htl.name}</h3>
                    <p className="text-xs text-slate-400">{htl.location}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {htl.amenities.map((am) => (
                        <span
                          key={am}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/10 text-slate-300"
                        >
                          {am}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-slate-400">{htl.nights} Nights Est.</span>
                      <span className="font-display text-lg font-bold text-white">
                        {formatMoney(htl.nightlyINR * htl.nights, currency, rates)}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setCheckoutItem(htl)}
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#7B2CBF] to-[#FF6D00] text-white text-xs font-bold"
                      >
                        Select Suite &amp; Book
                      </button>
                      <button
                        onClick={() =>
                          onAddBookingToTrip({
                            title: htl.name,
                            type: 'hotel',
                            cost: Math.round((htl.nightlyINR * htl.nights) / 85),
                            notes: `${htl.nights} nights stay`
                          })
                        }
                        className="px-3 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-white"
                      >
                        + Plan
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Issued Cosmic Boarding Pass Showcase */}
        {issuedPass && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel aurora-border rounded-3xl p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#00F5D4]">
                  Confirmed Telemetry Pass • {issuedPass.id}
                </div>
                <h3 className="font-display text-2xl font-bold text-white mt-0.5">{issuedPass.title}</h3>
              </div>
              <button
                onClick={handleDownloadPDF}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00F5D4] to-[#38BDF8] text-[#05070F] text-xs font-bold flex items-center gap-2 shadow-[0_0_24px_rgba(0,245,212,0.35)]"
              >
                <Download className="w-4 h-4" />
                Download Cosmic PDF Pass
              </button>
            </div>

            <div className="grid md:grid-cols-12 gap-5 items-center bg-[#090D1C]/80 border border-white/10 rounded-2xl p-5">
              <div className="md:col-span-9 grid sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Traveler</span>
                  <span className="text-sm font-semibold text-white">{issuedPass.travelerName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Sector Route</span>
                  <span className="text-sm font-semibold text-[#00F5D4]">
                    {issuedPass.origin} → {issuedPass.destCode} ({issuedPass.destination})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Seat / Suite</span>
                  <span className="text-sm font-semibold text-[#FF9E44]">{issuedPass.seatOrRoom}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Schedule</span>
                  <span className="text-slate-200">
                    {issuedPass.departDate} → {issuedPass.returnDate}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Passengers</span>
                  <span className="text-slate-200">{issuedPass.passengers} Pax</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Total Settled</span>
                  <span className="text-sm font-bold text-white">{formatMoney(issuedPass.totalINR, currency, rates)}</span>
                </div>
              </div>

              <div className="md:col-span-3 flex flex-col items-center justify-center gap-2 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-4">
                <div ref={qrWrapperRef} className="p-2.5 rounded-2xl bg-white">
                  <QRCodeCanvas
                    value={JSON.stringify({
                      ref: issuedPass.id,
                      pax: issuedPass.travelerName,
                      route: `${issuedPass.origin}-${issuedPass.destCode}`,
                      seat: issuedPass.seatOrRoom
                    })}
                    size={108}
                  />
                </div>
                <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                  <QrCode className="w-3 h-3 text-[#00F5D4]" /> GATE TELEMETRY QR
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Interactive Seat / Suite Checkout Modal */}
      <AnimatePresence>
        {checkoutItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setCheckoutItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel aurora-border rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] font-mono uppercase text-[#00F5D4]">
                    {checkoutItem.kind === 'flight' ? 'Cabin Seat Telemetry' : 'Orbital Suite Selection'}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    {checkoutItem.kind === 'flight' ? `${checkoutItem.airline} ${checkoutItem.flightNo}` : checkoutItem.name}
                  </h3>
                </div>
                <button
                  onClick={() => setCheckoutItem(null)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Seat Map or Room Tier */}
              {checkoutItem.kind === 'flight' ? (
                <div className="bg-[#090D1C] border border-white/10 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">Select Cabin Seat</span>
                    <span className="text-[#00F5D4] font-mono">Selected: {selectedSeat}</span>
                  </div>
                  <div className="space-y-2">
                    {SEAT_ROWS.map((row) => (
                      <div key={row} className="grid grid-cols-7 gap-2 items-center text-center">
                        {SEAT_COLS.slice(0, 3).map((col) => {
                          const code = `${row}${col}`;
                          const occ = OCCUPIED_SEATS.has(code);
                          const sel = selectedSeat === code;
                          return (
                            <button
                              key={code}
                              type="button"
                              disabled={occ}
                              onClick={() => setSelectedSeat(code)}
                              className={`py-2 rounded-lg text-[11px] font-mono border transition-all ${
                                occ
                                  ? 'bg-white/5 border-white/5 text-slate-600 cursor-not-allowed'
                                  : sel
                                  ? 'bg-[#00F5D4] border-[#00F5D4] text-[#05070F] font-bold shadow-[0_0_14px_rgba(0,245,212,0.5)]'
                                  : 'bg-white/[0.04] border-white/15 text-slate-200 hover:border-[#00F5D4]/60'
                              }`}
                            >
                              {code}
                            </button>
                          );
                        })}
                        <span className="text-[10px] font-mono text-slate-500">AISLE</span>
                        {SEAT_COLS.slice(3).map((col) => {
                          const code = `${row}${col}`;
                          const occ = OCCUPIED_SEATS.has(code);
                          const sel = selectedSeat === code;
                          return (
                            <button
                              key={code}
                              type="button"
                              disabled={occ}
                              onClick={() => setSelectedSeat(code)}
                              className={`py-2 rounded-lg text-[11px] font-mono border transition-all ${
                                occ
                                  ? 'bg-white/5 border-white/5 text-slate-600 cursor-not-allowed'
                                  : sel
                                  ? 'bg-[#00F5D4] border-[#00F5D4] text-[#05070F] font-bold shadow-[0_0_14px_rgba(0,245,212,0.5)]'
                                  : 'bg-white/[0.04] border-white/15 text-slate-200 hover:border-[#00F5D4]/60'
                              }`}
                            >
                              {code}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {ROOM_TIERS.map((tier) => {
                    const active = selectedRoomTier === tier.id;
                    const price = Math.round(checkoutItem.nightlyINR * tier.multiplier * checkoutItem.nights);
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedRoomTier(tier.id)}
                        className={`w-full text-left rounded-2xl p-3.5 border flex items-center justify-between transition-all ${
                          active
                            ? 'bg-[#7B2CBF]/25 border-[#00F5D4]/60'
                            : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-white">{tier.label}</div>
                          <div className="text-xs text-slate-400">{tier.perk}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-[#00F5D4]">{formatMoney(price, currency, rates)}</div>
                          <div className="text-[10px] text-slate-400">{checkoutItem.nights} nights</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Traveler Form */}
              <form onSubmit={handleConfirmBooking} className="space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Lead Traveler Name</label>
                    <input
                      required
                      type="text"
                      value={travelerName}
                      onChange={(e) => setTravelerName(e.target.value)}
                      className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#00F5D4]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Boarding Pass Email</label>
                    <input
                      required
                      type="email"
                      value={travelerEmail}
                      onChange={(e) => setTravelerEmail(e.target.value)}
                      className="w-full bg-white/[0.04] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#00F5D4]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00F5D4] via-[#38BDF8] to-[#7B2CBF] text-[#05070F] font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  {submitting ? 'Generating Telemetry Pass...' : 'Confirm & Generate Cosmic Boarding Pass'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
