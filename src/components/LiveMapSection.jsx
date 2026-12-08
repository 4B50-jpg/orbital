import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import {
  LocateFixed,
  Search,
  Navigation,
  Plane,
  Car,
  Fuel,
  UtensilsCrossed,
  Star,
  PlusCircle,
  Loader2,
  Compass
} from 'lucide-react';
import { DESTINATIONS, HUB_CITIES } from '../data/destinations';
import { fetchNearbyPlaces, formatMoney } from '../utils/api';
import {
  estimateTravelMetrics,
  fetchOSRMRoute,
  generateFallbackPlaces,
  generateGreatCircleArc,
  geocodeCity,
  haversineKm
} from '../utils/geo';

function createCosmicIcon(color = '#00F5D4', pulse = false, label = '') {
  return L.divIcon({
    className: 'custom-cosmic-pin',
    html: `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;width:24px;height:24px;">
        ${
          pulse
            ? `<span style="position:absolute;inset:-6px;border-radius:9999px;background:${color};opacity:0.32;" class="gps-pulse"></span>`
            : ''
        }
        <span style="width:14px;height:14px;border-radius:9999px;background:${color};border:2px solid #05070F;box-shadow:0 0 14px ${color};"></span>
        ${
          label
            ? `<span style="position:absolute;top:-22px;white-space:nowrap;font-size:10px;font-weight:700;padding:1px 6px;border-radius:6px;background:rgba(5,7,15,0.88);color:${color};border:1px solid ${color}66;">${label}</span>`
            : ''
        }
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
}

function MapViewportController({ center, zoom, focusTarget }) {
  const map = useMap();
  useEffect(() => {
    if (focusTarget) {
      map.flyTo([focusTarget.lat, focusTarget.lon], focusTarget.zoom || 14, { duration: 1.1 });
    }
  }, [focusTarget, map]);

  useEffect(() => {
    if (center && !focusTarget) {
      map.flyTo(center, zoom, { duration: 1.0 });
    }
  }, [center, zoom, focusTarget, map]);

  return null;
}

function MapClickPicker({ onPick }) {
  useMapEvents({
    click(e) {
      onPick({
        name: `Custom Pin (${e.latlng.lat.toFixed(2)}°, ${e.latlng.lng.toFixed(2)}°)`,
        lat: e.latlng.lat,
        lon: e.latlng.lng
      });
    }
  });
  return null;
}

export default function LiveMapSection({
  activeLocation,
  setActiveLocation,
  selectedMapDest,
  setSelectedMapDest,
  currency,
  rates,
  onAddRestaurantToTrip,
  notify
}) {
  const [cityQuery, setCityQuery] = useState('');
  const [geocoding, setGeocoding] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);

  const [roadRoute, setRoadRoute] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [placesSource, setPlacesSource] = useState('loading');
  const [activeRestaurant, setActiveRestaurant] = useState(null);
  const [focusTarget, setFocusTarget] = useState(null);
  const [mapMode, setMapMode] = useState('route'); // 'route' | 'restaurants'

  const originIcon = useMemo(() => createCosmicIcon('#00F5D4', true, 'YOU'), []);
  const destIcon = useMemo(() => createCosmicIcon('#FF6D00', false, 'TARGET'), []);
  const foodIcon = useMemo(() => createCosmicIcon('#A855F7', false, ''), []);
  const activeFoodIcon = useMemo(() => createCosmicIcon('#00F5D4', true, 'FOOD'), []);

  // Fetch OSRM driving route when origin or destination changes
  useEffect(() => {
    if (!activeLocation || !selectedMapDest) return;
    let cancelled = false;
    setRoadRoute(null);
    fetchOSRMRoute(activeLocation.lat, activeLocation.lon, selectedMapDest.lat, selectedMapDest.lon).then((res) => {
      if (!cancelled) setRoadRoute(res);
    });
    return () => {
      cancelled = true;
    };
  }, [activeLocation, selectedMapDest]);

  // Fetch Nearby Restaurants whenever activeLocation changes
  useEffect(() => {
    if (!activeLocation) return;
    let cancelled = false;
    setPlacesSource('loading');
    fetchNearbyPlaces(activeLocation.lat, activeLocation.lon, 3500).then((res) => {
      if (cancelled) return;
      if (res.places && res.places.length > 0) {
        setRestaurants(res.places);
        setPlacesSource('osm-live');
      } else {
        setRestaurants(generateFallbackPlaces(activeLocation.lat, activeLocation.lon, activeLocation.name));
        setPlacesSource('curated-radar');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeLocation]);

  const metrics = useMemo(() => {
    if (!activeLocation || !selectedMapDest) return null;
    return estimateTravelMetrics(
      activeLocation.lat,
      activeLocation.lon,
      selectedMapDest.lat,
      selectedMapDest.lon,
      roadRoute
    );
  }, [activeLocation, selectedMapDest, roadRoute]);

  const flightArcCoords = useMemo(() => {
    if (!activeLocation || !selectedMapDest) return [];
    return generateGreatCircleArc(activeLocation.lat, activeLocation.lon, selectedMapDest.lat, selectedMapDest.lon);
  }, [activeLocation, selectedMapDest]);

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      notify('Browser Geolocation unavailable — select a city hub instead.', 'info');
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLoc = {
          name: 'Live GPS Coordinates',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude
        };
        setActiveLocation(nextLoc);
        setActiveRestaurant(null);
        setFocusTarget({ lat: nextLoc.lat, lon: nextLoc.lon, zoom: 13 });
        setLocatingGps(false);
        notify(`GPS locked at ${nextLoc.lat.toFixed(3)}°, ${nextLoc.lon.toFixed(3)}°`, 'success');
      },
      () => {
        setLocatingGps(false);
        notify('Location permission denied — use manual city search or quick hubs.', 'info');
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handleCitySearch = async (e) => {
    e.preventDefault();
    if (!cityQuery.trim()) return;
    setGeocoding(true);
    const result = await geocodeCity(cityQuery);
    setGeocoding(false);
    if (result) {
      setActiveLocation({ name: result.name, lat: result.lat, lon: result.lon });
      setActiveRestaurant(null);
      setFocusTarget({ lat: result.lat, lon: result.lon, zoom: 12 });
      notify(`Origin sector locked: ${result.name}`, 'success');
    } else {
      notify(`Could not locate "${cityQuery}". Try a major city name.`, 'info');
    }
  };

  const handleNavigateRestaurant = (rest) => {
    setActiveRestaurant(rest);
    setMapMode('restaurants');
    setFocusTarget({ lat: rest.lat, lon: rest.lon, zoom: 15 });
    notify(`Navigating on radar to ${rest.name}`, 'spark');
  };

  const mapCenter = useMemo(() => {
    if (mapMode === 'restaurants' && activeLocation) {
      return [activeLocation.lat, activeLocation.lon];
    }
    if (activeLocation && selectedMapDest) {
      return [(activeLocation.lat + selectedMapDest.lat) / 2, (activeLocation.lon + selectedMapDest.lon) / 2];
    }
    return [activeLocation.lat, activeLocation.lon];
  }, [mapMode, activeLocation, selectedMapDest]);

  const mapZoom = useMemo(() => {
    if (mapMode === 'restaurants') return 13;
    if (!metrics) return 4;
    if (metrics.flightKm > 6000) return 2;
    if (metrics.flightKm > 2000) return 3;
    if (metrics.flightKm > 500) return 5;
    return 8;
  }, [mapMode, metrics]);

  return (
    <section id="radar" className="relative py-24 px-4 sm:px-6">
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6D00]/15 border border-[#FF6D00]/35 text-[11px] font-mono tracking-widest text-[#FF9E44] uppercase">
              Sector 02 // Live GPS, Route Telemetry &amp; Local Radar
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
              Live Satellite Map &amp; <span className="aurora-text">Nearby Discovery</span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Lock your live GPS or search any city to measure straight-line flight arcs, OSRM road routes, fuel/flight
              costs, and scan live restaurants around you.
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="flex items-center gap-2 glass-panel rounded-2xl p-1.5 self-start lg:self-auto">
            <button
              onClick={() => {
                setMapMode('route');
                setFocusTarget(null);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                mapMode === 'route'
                  ? 'bg-gradient-to-r from-[#00F5D4] to-[#38BDF8] text-[#05070F]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Global Route Arc
            </button>
            <button
              onClick={() => {
                setMapMode('restaurants');
                setFocusTarget({ lat: activeLocation.lat, lon: activeLocation.lon, zoom: 13 });
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                mapMode === 'restaurants'
                  ? 'bg-gradient-to-r from-[#7B2CBF] to-[#FF6D00] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <UtensilsCrossed className="w-3.5 h-3.5" />
              Local Dining Radar
            </button>
          </div>
        </motion.div>

        {/* Controls Bar */}
        <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="grid lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-2">
              <button
                onClick={handleDetectGPS}
                disabled={locatingGps}
                className="w-full px-4 py-2.5 rounded-xl bg-[#00F5D4]/15 hover:bg-[#00F5D4]/25 border border-[#00F5D4]/45 text-xs font-semibold text-[#00F5D4] flex items-center justify-center gap-2 transition-all"
              >
                {locatingGps ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
                {locatingGps ? 'Locating...' : 'Detect My GPS'}
              </button>
            </div>

            <form onSubmit={handleCitySearch} className="lg:col-span-5 flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="Manual origin city (e.g. Hyderabad, Mumbai, London)..."
                  className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00F5D4]"
                />
              </div>
              <button
                type="submit"
                disabled={geocoding}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white"
              >
                {geocoding ? '...' : 'Set Origin'}
              </button>
            </form>

            <div className="lg:col-span-5 flex items-center gap-2">
              <span className="text-xs text-slate-400 shrink-0">Target:</span>
              <select
                value={selectedMapDest?.id || 'custom'}
                onChange={(e) => {
                  const found = DESTINATIONS.find((d) => d.id === e.target.value);
                  if (found) {
                    setSelectedMapDest({
                      id: found.id,
                      name: `${found.city}, ${found.country}`,
                      lat: found.lat,
                      lon: found.lon
                    });
                    setMapMode('route');
                    setFocusTarget(null);
                  }
                }}
                className="w-full bg-[#090D1C] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#FF6D00]"
              >
                {DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.country} — {d.city}
                  </option>
                ))}
                {selectedMapDest?.id === undefined && (
                  <option value="custom">{selectedMapDest?.name || 'Custom Map Pin'}</option>
                )}
              </select>
            </div>
          </div>

          {/* Quick Origin City Chips */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="text-slate-400 mr-1">Quick Hubs:</span>
            {HUB_CITIES.slice(0, 7).map((hub) => (
              <button
                key={hub.short}
                onClick={() => {
                  setActiveLocation({ name: hub.name, lat: hub.lat, lon: hub.lon });
                  setActiveRestaurant(null);
                  setFocusTarget({ lat: hub.lat, lon: hub.lon, zoom: mapMode === 'restaurants' ? 13 : 4 });
                }}
                className={`px-2.5 py-1 rounded-lg border transition-colors ${
                  activeLocation.name === hub.name
                    ? 'bg-[#00F5D4]/15 border-[#00F5D4]/45 text-[#00F5D4]'
                    : 'bg-white/[0.03] border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {hub.name}
              </button>
            ))}
            <span className="text-slate-500 ml-auto hidden md:inline">
              Tip: Click anywhere on the dark map to drop a custom target pin
            </span>
          </div>
        </div>

        {/* Main Split: Interactive Leaflet Map + Telemetry/Restaurant Sidebar */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Map Container */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="glass-panel rounded-3xl overflow-hidden border border-white/15 h-[430px] sm:h-[490px] relative">
              <MapContainer center={mapCenter} zoom={mapZoom} className="w-full h-full z-10" scrollWheelZoom={false}>
                <TileLayer
                  attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap'
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                />
                <MapViewportController center={mapCenter} zoom={mapZoom} focusTarget={focusTarget} />
                <MapClickPicker
                  onPick={(pin) => {
                    setSelectedMapDest(pin);
                    setMapMode('route');
                    setFocusTarget(null);
                    notify(`Target pin dropped at ${pin.lat.toFixed(2)}°, ${pin.lon.toFixed(2)}°`, 'info');
                  }}
                />

                {/* Origin Marker */}
                <Marker position={[activeLocation.lat, activeLocation.lon]} icon={originIcon}>
                  <Popup>
                    <div className="text-xs">
                      <strong className="text-[#00F5D4]">Origin Sector</strong>
                      <div>{activeLocation.name}</div>
                    </div>
                  </Popup>
                </Marker>

                {/* Target Destination Marker */}
                {selectedMapDest && (
                  <Marker position={[selectedMapDest.lat, selectedMapDest.lon]} icon={destIcon}>
                    <Popup>
                      <div className="text-xs">
                        <strong className="text-[#FF9E44]">Target Destination</strong>
                        <div>{selectedMapDest.name}</div>
                      </div>
                    </Popup>
                  </Marker>
                )}

                {/* Flight Straight-line Great-circle Arc */}
                {flightArcCoords.length > 0 && (
                  <Polyline
                    positions={flightArcCoords}
                    pathOptions={{ color: '#00F5D4', weight: 2.5, dashArray: '6 8', opacity: 0.85 }}
                  />
                )}

                {/* OSRM Live Driving Route if available */}
                {roadRoute?.coordinates?.length > 0 && (
                  <Polyline
                    positions={roadRoute.coordinates}
                    pathOptions={{ color: '#FF6D00', weight: 3.5, opacity: 0.9 }}
                  />
                )}

                {/* Nearby Restaurants Markers */}
                {restaurants.map((rest) => {
                  const isFocused = activeRestaurant?.id === rest.id;
                  return (
                    <Marker
                      key={rest.id}
                      position={[rest.lat, rest.lon]}
                      icon={isFocused ? activeFoodIcon : foodIcon}
                    >
                      <Popup>
                        <div className="text-xs space-y-1">
                          <div className="font-bold text-white">{rest.name}</div>
                          <div className="text-slate-300">
                            {rest.cuisine} • ⭐ {rest.rating} • {rest.priceTier}
                          </div>
                          <div className={rest.isOpen ? 'text-emerald-400' : 'text-rose-400'}>
                            {rest.isOpen ? 'Open Now' : 'Closed'}
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}

                {/* Direct vector from User to Active Restaurant */}
                {activeRestaurant && (
                  <Polyline
                    positions={[
                      [activeLocation.lat, activeLocation.lon],
                      [activeRestaurant.lat, activeRestaurant.lon]
                    ]}
                    pathOptions={{ color: '#A855F7', weight: 3, opacity: 0.95 }}
                  />
                )}

                <CircleMarker
                  center={[activeLocation.lat, activeLocation.lon]}
                  radius={22}
                  pathOptions={{ color: '#00F5D4', fillColor: '#00F5D4', fillOpacity: 0.08, weight: 1 }}
                />
              </MapContainer>

              {/* Floating Map Legend */}
              <div className="absolute bottom-3 left-3 z-[400] glass-panel rounded-xl px-3 py-1.5 text-[10px] flex items-center gap-3 pointer-events-none">
                <span className="flex items-center gap-1 text-[#00F5D4]">
                  <span className="w-2.5 h-0.5 bg-[#00F5D4] inline-block" /> Flight Arc
                </span>
                <span className="flex items-center gap-1 text-[#FF9E44]">
                  <span className="w-2.5 h-0.5 bg-[#FF6D00] inline-block" /> Road Route
                </span>
                <span className="flex items-center gap-1 text-purple-300">
                  <span className="w-2 h-2 rounded-full bg-[#A855F7] inline-block" /> Dining Pins
                </span>
              </div>
            </div>

            {/* Distance & Cost Telemetry Cards */}
            {metrics && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="glass-card rounded-2xl p-3.5">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <Plane className="w-3.5 h-3.5 text-[#00F5D4]" /> Flight Distance
                  </div>
                  <div className="text-lg font-display font-bold text-white mt-1">
                    {metrics.flightKm.toLocaleString()} km
                  </div>
                  <div className="text-[11px] text-[#00F5D4]">Est. {metrics.flightDuration}</div>
                </div>

                <div className="glass-card rounded-2xl p-3.5">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-[#38BDF8]" /> Est. Flight Fare
                  </div>
                  <div className="text-lg font-display font-bold text-white mt-1">
                    {formatMoney(metrics.flightCostINR, currency, rates)}
                  </div>
                  <div className="text-[11px] text-slate-400">One-way economy</div>
                </div>

                <div className="glass-card rounded-2xl p-3.5">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-[#FF6D00]" /> Road Distance
                  </div>
                  <div className="text-lg font-display font-bold text-white mt-1">
                    {metrics.drivingKm.toLocaleString()} km
                  </div>
                  <div className="text-[11px] text-[#FF9E44]">
                    {metrics.isLiveRoadRoute ? `OSRM ${metrics.drivingDuration}` : `Est. ${metrics.drivingDuration}`}
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-3.5">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <Fuel className="w-3.5 h-3.5 text-[#A855F7]" /> Est. Fuel Cost
                  </div>
                  <div className="text-lg font-display font-bold text-white mt-1">
                    {formatMoney(metrics.fuelCostINR, currency, rates)}
                  </div>
                  <div className="text-[11px] text-slate-400">14 km/L benchmark</div>
                </div>
              </div>
            )}
          </div>

          {/* Nearby Restaurants Panel */}
          <div className="lg:col-span-5 glass-panel rounded-3xl p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-white flex items-center gap-2">
                  <UtensilsCrossed className="w-5 h-5 text-[#00F5D4]" />
                  Nearby Restaurants
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Around {activeLocation.name}</p>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-200">
                {placesSource === 'loading'
                  ? 'SCANNING...'
                  : placesSource === 'osm-live'
                  ? 'OSM LIVE'
                  : 'RADAR SEED'}
              </span>
            </div>

            <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
              {restaurants.map((rest) => {
                const distKm = haversineKm(activeLocation.lat, activeLocation.lon, rest.lat, rest.lon);
                const isSelected = activeRestaurant?.id === rest.id;
                return (
                  <div
                    key={rest.id}
                    className={`rounded-2xl p-3.5 border transition-all ${
                      isSelected
                        ? 'bg-[#00F5D4]/10 border-[#00F5D4]/50'
                        : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-white">{rest.name}</h4>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-[#7B2CBF]/25 text-purple-200 border border-purple-400/20">
                            {rest.cuisine}
                          </span>
                          <span className="text-amber-300 flex items-center gap-0.5 font-medium">
                            <Star className="w-3 h-3 fill-amber-300" /> {rest.rating}
                          </span>
                          <span className="text-slate-300 font-mono">{rest.priceTier}</span>
                          <span className={rest.isOpen ? 'text-[#00F5D4]' : 'text-rose-400'}>
                            • {rest.isOpen ? 'Open' : 'Closed'}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">{distKm.toFixed(1)} km</span>
                    </div>

                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={() => handleNavigateRestaurant(rest)}
                        className="flex-1 px-3 py-1.5 rounded-xl bg-[#00F5D4]/15 hover:bg-[#00F5D4]/25 border border-[#00F5D4]/40 text-[11px] font-semibold text-[#00F5D4] flex items-center justify-center gap-1.5"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        Navigate on Map
                      </button>
                      <button
                        onClick={() => onAddRestaurantToTrip(rest)}
                        className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[11px] font-semibold text-white flex items-center gap-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5 text-[#FF6D00]" />
                        Add
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
