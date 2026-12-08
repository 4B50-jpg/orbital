import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  Crosshair,
  Search,
  Plane,
  Car,
  Utensils,
  Star,
  Navigation,
  Clock,
  Plus,
  LocateFixed,
  Sparkles
} from 'lucide-react';
import { DESTINATIONS, PRESET_CITIES } from '../data/destinations';
import {
  estimateTravelMetrics,
  formatDurationHours,
  generateFallbackRestaurants,
  greatCircleArcPoints,
  haversineDistanceKm
} from '../utils/geo';
import { fetchDrivingRoute, fetchNearbyRestaurants, geocodeCity } from '../utils/api';

// Custom glowing div icons for Leaflet dark cosmic map
function createPulseIcon(color = '#00F5D4', size = 16) {
  return L.divIcon({
    className: 'custom-cosmic-marker',
    html: `<div style="position:relative;width:${size}px;height:${size}px;">
      <span style="position:absolute;inset:-6px;border-radius:9999px;background:${color};opacity:0.35;animation:orbitPulse 2s infinite;"></span>
      <span style="position:relative;display:block;width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:2px solid #05070F;box-shadow:0 0 14px ${color};"></span>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  });
}

const USER_ICON = createPulseIcon('#00F5D4', 16);
const DEST_ICON = createPulseIcon('#FF6D00', 16);
const FOOD_ICON = createPulseIcon('#a855f7', 12);
const ACTIVE_FOOD_ICON = createPulseIcon('#facc15', 16);

function MapController({ center, zoom, routeBounds }) {
  const map = useMap();
  useEffect(() => {
    if (routeBounds && routeBounds.length === 2) {
      map.flyToBounds(routeBounds, { padding: [45, 45], duration: 1.2 });
    } else if (center) {
      map.flyTo(center, zoom || 13, { duration: 1.1 });
    }
  }, [center, zoom, routeBounds, map]);
  return null;
}

export default function LiveMapTelemetrySection({
  userLocation,
  setUserLocation,
  selectedDestination,
  onSelectDestination,
  onAddToPlanner
}) {
  const [cityQuery, setCityQuery] = useState('');
  const [gpsStatus, setGpsStatus] = useState('Ready');
  const [restaurants, setRestaurants] = useState([]);
  const [restaurantSource, setRestaurantSource] = useState('loading');
  const [cuisineFilter, setCuisineFilter] = useState('All');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [focusedRestaurant, setFocusedRestaurant] = useState(null);
  const [mapMode, setMapMode] = useState('global'); // 'global' | 'local'
  const [drivingRoute, setDrivingRoute] = useState(null);
  const [customTarget, setCustomTarget] = useState(null);

  const activeTarget = customTarget || {
    name: `${selectedDestination.city}, ${selectedDestination.country}`,
    lat: selectedDestination.lat,
    lon: selectedDestination.lon
  };

  // Detect live GPS on user action or initial mount
  const detectLiveGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation unavailable — using manual hub');
      return;
    }
    setGpsStatus('Acquiring satellite lock...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          name: 'Live GPS Position',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          isLiveGPS: true
        });
        setGpsStatus('GPS Lock Acquired');
      },
      () => {
        setGpsStatus('GPS permission declined — using fallback city');
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  useEffect(() => {
    detectLiveGPS();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch nearby restaurants whenever userLocation updates
  useEffect(() => {
    let active = true;
    async function loadRestaurants() {
      setRestaurantSource('loading');
      const res = await fetchNearbyRestaurants(userLocation.lat, userLocation.lon);
      if (!active) return;
      if (res.places && res.places.length > 0) {
        setRestaurants(res.places);
        setRestaurantSource('osm-live');
      } else {
        setRestaurants(generateFallbackRestaurants(userLocation.lat, userLocation.lon, userLocation.name));
        setRestaurantSource('curated-local');
      }
    }
    loadRestaurants();
    return () => {
      active = false;
    };
  }, [userLocation.lat, userLocation.lon, userLocation.name]);

  // Compute Great-Circle + OSRM driving route
  const flightKm = useMemo(
    () => haversineDistanceKm(userLocation.lat, userLocation.lon, activeTarget.lat, activeTarget.lon),
    [userLocation.lat, userLocation.lon, activeTarget.lat, activeTarget.lon]
  );

  const metrics = useMemo(() => estimateTravelMetrics(flightKm), [flightKm]);

  const flightArc = useMemo(
    () => greatCircleArcPoints(userLocation.lat, userLocation.lon, activeTarget.lat, activeTarget.lon),
    [userLocation.lat, userLocation.lon, activeTarget.lat, activeTarget.lon]
  );

  useEffect(() => {
    let active = true;
    setDrivingRoute(null);
    if (flightKm < 3800 && flightKm > 1) {
      fetchDrivingRoute(userLocation.lat, userLocation.lon, activeTarget.lat, activeTarget.lon).then((r) => {
        if (active && r) setDrivingRoute(r);
      });
    }
    return () => {
      active = false;
    };
  }, [userLocation.lat, userLocation.lon, activeTarget.lat, activeTarget.lon, flightKm]);

  const handleManualOriginSearch = async (e) => {
    e.preventDefault();
    if (!cityQuery.trim()) return;
    const found = await geocodeCity(cityQuery);
    if (found) {
      setUserLocation({ ...found, isLiveGPS: false });
      setGpsStatus(`Locked to ${found.name}`);
      setMapMode('local');
    } else {
      setGpsStatus('City not found — try another query');
    }
  };

  const handleNavigateRestaurant = (rest) => {
    setFocusedRestaurant(rest);
    setMapMode('local');
  };

  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((r) => {
      const matchOpen = !onlyOpen || r.isOpen;
      const matchCuisine =
        cuisineFilter === 'All' || r.cuisine.toLowerCase().includes(cuisineFilter.toLowerCase());
      return matchOpen && matchCuisine;
    });
  }, [restaurants, onlyOpen, cuisineFilter]);

  const mapView = useMemo(() => {
    if (mapMode === 'local') {
      if (focusedRestaurant) {
        return {
          center: [focusedRestaurant.lat, focusedRestaurant.lon],
          zoom: 15,
          routeBounds: null
        };
      }
      return {
        center: [userLocation.lat, userLocation.lon],
        zoom: 14,
        routeBounds: null
      };
    }
    return {
      center: null,
      zoom: 3,
      routeBounds: [
        [userLocation.lat, userLocation.lon],
        [activeTarget.lat, activeTarget.lon]
      ]
    };
  }, [mapMode, focusedRestaurant, userLocation.lat, userLocation.lon, activeTarget.lat, activeTarget.lon]);

  return (
    <section id="telemetry-map" className="relative py-24 px-4 sm:px-6 lg:px-8 z-10">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-[#00F5D4]">
              <Crosshair className="h-4 w-4" /> PHASE 02 • LIVE GPS RADAR &amp; CULINARY TELEMETRY
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
              Distance Measurer &amp; <span className="aurora-text">Nearby Discovery</span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Auto-detect your live GPS coordinates, compute geodesic flight vs. driving telemetry to any country,
              and navigate nearby restaurants directly on the dark cosmic radar.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setMapMode('global');
                setFocusedRestaurant(null);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                mapMode === 'global'
                  ? 'bg-[#00F5D4]/20 text-[#00F5D4] border-[#00F5D4]/50'
                  : 'bg-white/5 text-slate-300 border-white/10'
              }`}
            >
              Global Flight Arc View
            </button>
            <button
              onClick={() => setMapMode('local')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                mapMode === 'local'
                  ? 'bg-[#7B2CBF]/30 text-violet-200 border-[#7B2CBF]'
                  : 'bg-white/5 text-slate-300 border-white/10'
              }`}
            >
              Local Restaurants Radar
            </button>
          </div>
        </motion.div>

        {/* Controls Bar */}
        <div className="glass-panel rounded-2xl p-4 sm:p-5 grid lg:grid-cols-12 gap-4 items-end">
          {/* Origin GPS + Search */}
          <div className="lg:col-span-5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-slate-400 uppercase">Origin Coordinates</span>
              <span className="text-[#00F5D4] font-mono text-[11px]">{gpsStatus}</span>
            </div>
            <form onSubmit={handleManualOriginSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder={`Origin: ${userLocation.name} (search city...)`}
                  className="w-full rounded-xl bg-[#070b18] border border-white/15 pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#00F5D4]"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white"
              >
                Set
              </button>
              <button
                type="button"
                onClick={detectLiveGPS}
                title="Detect Live GPS"
                className="px-3.5 py-2.5 rounded-xl bg-[#00F5D4]/20 hover:bg-[#00F5D4]/30 border border-[#00F5D4]/40 text-xs font-semibold text-[#00F5D4] flex items-center gap-1.5"
              >
                <LocateFixed className="h-4 w-4" />
                <span className="hidden sm:inline">GPS</span>
              </button>
            </form>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {PRESET_CITIES.slice(0, 5).map((city) => (
                <button
                  key={city.iata}
                  onClick={() => {
                    setUserLocation({ name: city.name, lat: city.lat, lon: city.lon, isLiveGPS: false });
                    setGpsStatus(`Origin: ${city.name}`);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 text-[11px] text-slate-300 border border-white/5"
                >
                  {city.iata}
                </button>
              ))}
            </div>
          </div>

          {/* Destination Target */}
          <div className="lg:col-span-4 space-y-2">
            <label className="block text-xs font-mono text-slate-400 uppercase">
              Target Destination
            </label>
            <select
              value={selectedDestination.id}
              onChange={(e) => {
                const found = DESTINATIONS.find((d) => d.id === e.target.value);
                if (found) {
                  setCustomTarget(null);
                  onSelectDestination(found);
                  setMapMode('global');
                }
              }}
              className="w-full rounded-xl bg-[#070b18] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6D00]"
            >
              {DESTINATIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.country} — {d.city} ({d.iata})
                </option>
              ))}
            </select>
            <div className="text-[11px] font-mono text-slate-400">
              Origin: {userLocation.lat.toFixed(3)}°, {userLocation.lon.toFixed(3)}° → Target:{' '}
              {activeTarget.lat.toFixed(3)}°, {activeTarget.lon.toFixed(3)}°
            </div>
          </div>

          {/* Quick Metrics Summary */}
          <div className="lg:col-span-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-[#070b18] p-3 border border-[#00F5D4]/25">
              <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                <Plane className="h-3 w-3 text-[#00F5D4]" /> FLIGHT ARC
              </div>
              <div className="font-display text-lg font-bold text-white mt-0.5">
                {metrics.flightKm.toLocaleString()} km
              </div>
              <div className="text-[11px] text-[#00F5D4] font-mono">
                {formatDurationHours(metrics.flightHours)} • ~₹{metrics.flightCostINR.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl bg-[#070b18] p-3 border border-[#FF6D00]/25">
              <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                <Car className="h-3 w-3 text-[#FF6D00]" /> ROAD ROUTE
              </div>
              {metrics.drivingPossible ? (
                <>
                  <div className="font-display text-lg font-bold text-white mt-0.5">
                    {(drivingRoute?.distanceKm || metrics.estimatedRoadKm).toLocaleString()} km
                  </div>
                  <div className="text-[11px] text-[#FF6D00] font-mono">
                    {formatDurationHours(drivingRoute?.durationHours || metrics.drivingHours)} • Fuel ₹
                    {metrics.fuelCostINR.toLocaleString()}
                  </div>
                </>
              ) : (
                <>
                  <div className="font-display text-sm font-bold text-slate-300 mt-1">Trans-Oceanic</div>
                  <div className="text-[11px] text-slate-400">Air / Sea Corridor</div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Main Split: Interactive Dark Cosmic Map + Nearby Restaurants Panel */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Map */}
          <div className="lg:col-span-7 glass-panel rounded-3xl overflow-hidden min-h-[470px] relative border border-white/15">
            <MapContainer
              center={[userLocation.lat, userLocation.lon]}
              zoom={4}
              scrollWheelZoom={true}
              className="h-full min-h-[470px] w-full z-10"
            >
              <TileLayer
                attribution="&copy; OpenStreetMap &copy; CARTO"
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />
              <MapController center={mapView.center} zoom={mapView.zoom} routeBounds={mapView.routeBounds} />

              {/* User GPS Marker + Radar Circle */}
              <Marker position={[userLocation.lat, userLocation.lon]} icon={USER_ICON}>
                <Popup>
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-[#00F5D4]">Origin: {userLocation.name}</div>
                    <div>
                      {userLocation.lat.toFixed(4)}, {userLocation.lon.toFixed(4)}
                    </div>
                  </div>
                </Popup>
              </Marker>
              <Circle
                center={[userLocation.lat, userLocation.lon]}
                radius={2800}
                pathOptions={{ color: '#00F5D4', fillColor: '#00F5D4', fillOpacity: 0.05, weight: 1, dashArray: '4 4' }}
              />

              {/* Target Destination Marker */}
              <Marker position={[activeTarget.lat, activeTarget.lon]} icon={DEST_ICON}>
                <Popup>
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-[#FF6D00]">{activeTarget.name}</div>
                    <div>Flight: {metrics.flightKm.toLocaleString()} km</div>
                    <div>Est. Airfare: ${metrics.flightCostUSD}</div>
                  </div>
                </Popup>
              </Marker>

              {/* Great Circle Flight Arc */}
              <Polyline
                positions={flightArc}
                pathOptions={{ color: '#00F5D4', weight: 2.5, dashArray: '8 6', opacity: 0.85 }}
              />

              {/* Live OSRM Driving Route */}
              {drivingRoute?.coordinates && (
                <Polyline
                  positions={drivingRoute.coordinates}
                  pathOptions={{ color: '#FF6D00', weight: 3.5, opacity: 0.85 }}
                />
              )}

              {/* Focused Restaurant Connector */}
              {focusedRestaurant && (
                <Polyline
                  positions={[
                    [userLocation.lat, userLocation.lon],
                    [focusedRestaurant.lat, focusedRestaurant.lon]
                  ]}
                  pathOptions={{ color: '#facc15', weight: 3, dashArray: '5 5' }}
                />
              )}

              {/* Nearby Restaurant Pins */}
              {filteredRestaurants.map((rest) => {
                const isFocused = focusedRestaurant?.id === rest.id;
                return (
                  <Marker
                    key={rest.id}
                    position={[rest.lat, rest.lon]}
                    icon={isFocused ? ACTIVE_FOOD_ICON : FOOD_ICON}
                  >
                    <Popup>
                      <div className="text-xs space-y-1.5 min-w-[170px]">
                        <div className="font-bold text-white">{rest.name}</div>
                        <div className="text-slate-300">
                          {rest.cuisine} • {rest.priceTier} • ⭐ {rest.rating}
                        </div>
                        <div className={rest.isOpen ? 'text-emerald-400' : 'text-rose-400'}>
                          {rest.isOpen ? 'Open Now' : 'Currently Closed'}
                        </div>
                        <button
                          onClick={() =>
                            onAddToPlanner({
                              title: `Dine at ${rest.name}`,
                              type: 'restaurant',
                              cost: rest.priceTier === '$$$' ? 55 : rest.priceTier === '$$' ? 28 : 14,
                              notes: `${rest.cuisine} near ${userLocation.name}`
                            })
                          }
                          className="w-full mt-1 px-2 py-1 rounded bg-[#00F5D4] text-[#05070F] font-semibold"
                        >
                          + Add to Trip Planner
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>

            {/* Floating Map Legend */}
            <div className="absolute bottom-3 left-3 z-[400] glass-panel rounded-xl px-3 py-2 text-[11px] flex flex-wrap gap-3">
              <span className="flex items-center gap-1.5 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-[#00F5D4]" /> Your GPS
              </span>
              <span className="flex items-center gap-1.5 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF6D00]" /> Destination
              </span>
              <span className="flex items-center gap-1.5 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-purple-400" /> Restaurants
              </span>
            </div>
          </div>

          {/* Nearby Restaurants & Local Discovery Panel */}
          <div className="lg:col-span-5 glass-panel rounded-3xl p-5 flex flex-col justify-between space-y-4 max-h-[540px]">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono uppercase text-[#00F5D4] flex items-center gap-1.5">
                    <Utensils className="h-3.5 w-3.5" /> NEARBY CULINARY DISCOVERY
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">
                    Dining Near {userLocation.name.split(',')[0]}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-white/5 border border-white/10 text-slate-300">
                  {restaurantSource === 'osm-live' ? 'OSM LIVE' : 'RADAR SYNC'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {['All', 'Fusion', 'Japanese', 'Coffee', 'Italian'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setCuisineFilter(tag)}
                    className={`px-2.5 py-1 rounded-lg text-xs transition ${
                      cuisineFilter === tag
                        ? 'bg-[#7B2CBF]/35 text-violet-200 border border-[#7B2CBF]'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
                <button
                  onClick={() => setOnlyOpen(!onlyOpen)}
                  className={`ml-auto px-2.5 py-1 rounded-lg text-xs border transition ${
                    onlyOpen
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  Open Now
                </button>
              </div>
            </div>

            {/* Restaurant List */}
            <div className="space-y-2.5 overflow-y-auto pr-1 flex-1">
              {filteredRestaurants.map((rest) => {
                const distKm = haversineDistanceKm(userLocation.lat, userLocation.lon, rest.lat, rest.lon);
                const isFocused = focusedRestaurant?.id === rest.id;
                return (
                  <div
                    key={rest.id}
                    className={`rounded-2xl p-3.5 border transition-all ${
                      isFocused
                        ? 'bg-[#7B2CBF]/20 border-[#00F5D4]/60'
                        : 'bg-[#070b18]/80 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-display font-semibold text-sm text-white">{rest.name}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {rest.cuisine} • {rest.address} • {distKm.toFixed(1)} km away
                        </p>
                      </div>
                      <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-300 text-xs font-semibold shrink-0">
                        <Star className="h-3 w-3 fill-amber-300" /> {rest.rating}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[11px]">
                        <span
                          className={`px-2 py-0.5 rounded-md font-medium ${
                            rest.isOpen ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          <Clock className="h-3 w-3 inline mr-1" />
                          {rest.isOpen ? 'Open' : 'Closed'}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white/5 text-slate-300 font-mono">
                          {rest.priceTier}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() =>
                            onAddToPlanner({
                              title: `Dine at ${rest.name}`,
                              type: 'restaurant',
                              cost: rest.priceTier === '$$$' ? 55 : rest.priceTier === '$$' ? 28 : 14,
                              notes: `${rest.cuisine} • ${rest.address}`
                            })
                          }
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-200 border border-white/10"
                          title="Add to Trip Planner"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleNavigateRestaurant(rest)}
                          className="px-3 py-1.5 rounded-lg bg-[#00F5D4]/15 hover:bg-[#00F5D4]/25 border border-[#00F5D4]/40 text-[#00F5D4] text-xs font-semibold flex items-center gap-1"
                        >
                          <Navigation className="h-3 w-3" /> Navigate on Map
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredRestaurants.length === 0 && (
                <div className="text-center py-8 text-xs text-slate-400">
                  <Sparkles className="h-5 w-5 mx-auto mb-2 text-[#00F5D4]" />
                  No restaurants match this filter. Try clearing &ldquo;Open Now&rdquo; or Cuisine tag.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
