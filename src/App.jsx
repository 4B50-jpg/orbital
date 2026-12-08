import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import EarthCanvas from './components/EarthCanvas';
import Navbar from './components/Navbar';
import OrbitalHUD from './components/OrbitalHUD';
import HeroSection from './components/HeroSection';
import DestinationsSection from './components/DestinationsSection';
import LiveMapSection from './components/LiveMapSection';
import BookingSection from './components/BookingSection';
import TripPlannerSection from './components/TripPlannerSection';
import SmartToolkitSection from './components/SmartToolkitSection';
import TravelFloatWidget from './components/TravelFloatWidget';
import { DESTINATIONS, HUB_CITIES } from './data/destinations';
import {
  checkBackendHealth,
  deleteTripById,
  describeWeatherCode,
  fetchBookings,
  fetchCurrencyRates,
  fetchTrips,
  fetchWeather,
  saveTrip
} from './utils/api';

gsap.registerPlugin(ScrollTrigger);

const INITIAL_TRIP = {
  id: 'trip-tokyo-orbit',
  title: 'Neon Kyoto & Tokyo Orbit',
  destination: 'Japan',
  citizenship: 'IN',
  daysCount: 4,
  days: {
    1: [
      { id: 'seed-1', title: 'Shibuya Sky Observatory', type: 'destination', cost: 28, notes: 'Sunset cosmic skyline view' },
      { id: 'seed-2', title: 'Park Hyatt Shinjuku', type: 'hotel', cost: 340, notes: 'Skyline suite check-in' }
    ],
    2: [
      { id: 'seed-3', title: 'TeamLab Planets', type: 'destination', cost: 32, notes: 'Immersive digital space art' },
      { id: 'seed-4', title: 'Ichiran Shibuya Ramen', type: 'restaurant', cost: 18, notes: 'Late-night tonkotsu' }
    ],
    3: [
      { id: 'seed-5', title: 'Fushimi Inari Taisha', type: 'destination', cost: 0, notes: 'Early morning torii hike' }
    ],
    4: [
      { id: 'seed-6', title: 'Narita Express Return', type: 'flight', cost: 45, notes: 'Departure transfer' }
    ]
  }
};

const SECTION_IDS = ['hero', 'destinations', 'radar', 'booking', 'planner', 'toolkit'];

export default function App() {
  const lenisRef = useRef(null);
  const scrollProgressRef = useRef(0);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [backendStatus, setBackendStatus] = useState('SYNCING');

  const [citizenship, setCitizenship] = useState('IN');
  const [currency, setCurrency] = useState('INR');
  const [rates, setRates] = useState(null);
  const [rateSource, setRateSource] = useState('loading');

  const [activeLocation, setActiveLocation] = useState({
    name: 'New Delhi, India',
    lat: 28.6139,
    lon: 77.209
  });
  const [weatherSummary, setWeatherSummary] = useState(null);

  const [selectedMapDest, setSelectedMapDest] = useState({
    id: 'jp',
    name: 'Tokyo & Kyoto, Japan',
    lat: 35.6762,
    lon: 139.6503
  });
  const [bookingDestId, setBookingDestId] = useState('jp');

  const [activeTrip, setActiveTrip] = useState(INITIAL_TRIP);
  const [savedTrips, setSavedTrips] = useState([]);
  const [savedBookings, setSavedBookings] = useState([]);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // Initialize Lenis smooth inertia scrolling + GSAP ScrollTrigger sync
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ({ progress }) => {
      scrollProgressRef.current = progress || 0;
      setScrollProgress(progress || 0);
      ScrollTrigger.update();
    });

    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    const rafId = requestAnimationFrame(raf);

    // Track active section with IntersectionObserver
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -45% 0px' }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      lenis.destroy();
    };
  }, []);

  // Bootstrap live API data
  useEffect(() => {
    checkBackendHealth().then((res) => setBackendStatus(res.status || 'SANDBOX'));

    fetchCurrencyRates('INR').then((res) => {
      if (res?.rates) {
        setRates({ INR: 1, ...res.rates });
        setRateSource(res.source || 'fallback');
      }
    });

    fetchTrips().then((trips) => {
      if (trips?.length) {
        setSavedTrips(trips);
        setActiveTrip(trips[0]);
      } else {
        setSavedTrips([INITIAL_TRIP]);
      }
    });

    fetchBookings().then((bookings) => {
      if (bookings?.length) setSavedBookings(bookings);
    });
  }, []);

  // Sync hero weather card with activeLocation
  useEffect(() => {
    if (!activeLocation) return;
    fetchWeather(activeLocation.lat, activeLocation.lon).then((res) => {
      if (res?.data?.current) {
        const desc = describeWeatherCode(res.data.current.weather_code);
        setWeatherSummary({
          temp: Math.round(res.data.current.temperature_2m),
          icon: desc.icon,
          label: desc.label
        });
      }
    });
  }, [activeLocation]);

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -12 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleAddDestinationToTrip = (dest) => {
    const newStop = {
      id: `dest-${dest.id}-${Date.now()}`,
      title: `${dest.city} (${dest.country})`,
      type: 'destination',
      cost: Math.round(dest.avgHotelNightINR / 85),
      notes: `${dest.highlights[0]} • ${dest.bestSeason}`
    };
    setActiveTrip((prev) => ({
      ...prev,
      destination: dest.country,
      days: {
        ...prev.days,
        1: [...(prev.days[1] || []), newStop]
      }
    }));
    notify(`Added ${dest.country} to Day 1 of your Trip Planner!`, 'success');
  };

  const handleAddRestaurantToTrip = (rest) => {
    const costMap = { $: 14, $$: 28, $$$: 55 };
    const stop = {
      id: `rest-${Date.now()}`,
      title: rest.name,
      type: 'restaurant',
      cost: costMap[rest.priceTier] || 25,
      notes: `${rest.cuisine} • ⭐ ${rest.rating}`
    };
    setActiveTrip((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        1: [...(prev.days[1] || []), stop]
      }
    }));
    notify(`Added ${rest.name} to Day 1 dining plan!`, 'spark');
  };

  const handleAddItemToTrip = (item) => {
    const stop = {
      id: `plan-${Date.now()}`,
      ...item
    };
    setActiveTrip((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        1: [...(prev.days[1] || []), stop]
      }
    }));
    notify(`Added "${item.title}" to Day 1 itinerary!`, 'success');
  };

  const handleSaveTrip = async (tripPayload) => {
    const saved = await saveTrip({ ...tripPayload, citizenship });
    setSavedTrips((prev) => {
      const idx = prev.findIndex((t) => t.id === saved.id);
      if (idx >= 0) {
        const clone = [...prev];
        clone[idx] = saved;
        return clone;
      }
      return [saved, ...prev];
    });
    setActiveTrip(saved);
    notify(`Mission "${saved.title}" saved to ORBITA!`, 'success');
  };

  const handleDeleteTrip = async (id) => {
    await deleteTripById(id);
    setSavedTrips((prev) => prev.filter((t) => t.id !== id));
    notify('Mission removed from archive.', 'info');
  };

  return (
    <div className="relative min-h-screen text-slate-100 selection:bg-[#00F5D4]/30 selection:text-[#00F5D4]">
      {/* Fixed 3D Three.js Earth & Deep Space Canvas */}
      <EarthCanvas scrollProgressRef={scrollProgressRef} />

      {/* Top Glass Navbar */}
      <Navbar
        activeSection={activeSection}
        onNavigate={scrollToSection}
        citizenship={citizenship}
        setCitizenship={setCitizenship}
        currency={currency}
        setCurrency={setCurrency}
        backendStatus={backendStatus}
      />

      {/* Orbital Telemetry Progress Bar, Side Sector Rail & Toasts */}
      <OrbitalHUD
        scrollProgress={scrollProgress}
        activeSection={activeSection}
        onNavigate={scrollToSection}
        toasts={toasts}
      />

      {/* Main Scrollable Orbital Modules */}
      <main>
        <HeroSection
          onNavigate={scrollToSection}
          citizenship={citizenship}
          activeLocation={activeLocation}
          weatherSummary={weatherSummary}
        />

        <DestinationsSection
          citizenship={citizenship}
          setCitizenship={setCitizenship}
          currency={currency}
          rates={rates}
          onSelectForMap={(dest) => {
            setSelectedMapDest({
              id: dest.id,
              name: `${dest.city}, ${dest.country}`,
              lat: dest.lat,
              lon: dest.lon
            });
            scrollToSection('radar');
            notify(`Route radar calibrated for ${dest.country}`, 'spark');
          }}
          onSelectForBooking={(dest) => {
            setBookingDestId(dest.id);
            scrollToSection('booking');
            notify(`Flight & hotel simulator loaded for ${dest.country}`, 'info');
          }}
          onAddToTrip={handleAddDestinationToTrip}
        />

        <LiveMapSection
          activeLocation={activeLocation}
          setActiveLocation={setActiveLocation}
          selectedMapDest={selectedMapDest}
          setSelectedMapDest={setSelectedMapDest}
          currency={currency}
          rates={rates}
          onAddRestaurantToTrip={handleAddRestaurantToTrip}
          notify={notify}
        />

        <BookingSection
          currency={currency}
          rates={rates}
          selectedDestId={bookingDestId}
          onBookingCreated={(booking) => setSavedBookings((prev) => [booking, ...prev])}
          onAddBookingToTrip={handleAddItemToTrip}
          notify={notify}
        />

        <TripPlannerSection
          activeTrip={activeTrip}
          setActiveTrip={setActiveTrip}
          onSaveTrip={handleSaveTrip}
          currency={currency}
          rates={rates}
          notify={notify}
        />

        <SmartToolkitSection
          rates={rates}
          rateSource={rateSource}
          currency={currency}
          savedTrips={savedTrips}
          savedBookings={savedBookings}
          onLoadTrip={(trip) => {
            setActiveTrip(trip);
            notify(`Loaded "${trip.title}" into Planner`, 'success');
          }}
          onDeleteTrip={handleDeleteTrip}
          onNavigate={scrollToSection}
          notify={notify}
        />
      </main>

      {/* Cosmic Footer */}
      <footer className="border-t border-white/10 bg-[#05070F]/80 backdrop-blur-xl py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold tracking-[0.2em] text-white">ORBITA</span>
            <span>•</span>
            <span>Full-Stack Space Travel &amp; Global Exploration Platform</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>React + Three.js + Lenis + Leaflet + Express</span>
            <button
              onClick={() => scrollToSection('hero')}
              className="text-[#00F5D4] hover:underline font-semibold"
            >
              Return to Orbit ↑
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
