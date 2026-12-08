import { DESTINATIONS, HUB_CITIES } from '../data/destinations';

const EARTH_RADIUS_KM = 6371;

export function toRad(deg) {
  return (deg * Math.PI) / 180;
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function generateGreatCircleArc(lat1, lon1, lat2, lon2, steps = 48) {
  const points = [];
  const distance = haversineKm(lat1, lon1, lat2, lon2);
  // Add gentle visual curvature proportional to distance for cosmic flight arc feel
  const arcLift = Math.min(10, distance / 900);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = lat1 + (lat2 - lat1) * t + Math.sin(Math.PI * t) * arcLift;
    const lon = lon1 + (lon2 - lon1) * t;
    points.push([lat, lon]);
  }
  return points;
}

export function formatDuration(hoursDecimal) {
  const totalMinutes = Math.max(15, Math.round(hoursDecimal * 60));
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

export function estimateTravelMetrics(lat1, lon1, lat2, lon2, roadRoute = null) {
  const flightKm = haversineKm(lat1, lon1, lat2, lon2);
  // Jet cruising ~840 km/h + 35 mins taxi/ascent/descent
  const flightHours = flightKm / 840 + 0.58;
  const flightCostINR = Math.round(3500 + flightKm * 7.8);

  const drivingKm = roadRoute ? roadRoute.distanceKm : Math.round(flightKm * 1.24);
  const drivingHours = roadRoute ? roadRoute.durationHours : drivingKm / 62;
  // ~14 km/l fuel economy, ~₹104/L petrol
  const fuelCostINR = Math.round((drivingKm / 14) * 104);

  return {
    flightKm: Math.round(flightKm),
    flightDuration: formatDuration(flightHours),
    flightCostINR,
    drivingKm: Math.round(drivingKm),
    drivingDuration: formatDuration(drivingHours),
    fuelCostINR,
    isLiveRoadRoute: Boolean(roadRoute)
  };
}

export async function fetchOSRMRoute(lat1, lon1, lat2, lon2) {
  const straightKm = haversineKm(lat1, lon1, lat2, lon2);
  if (straightKm > 4500) {
    // Intercontinental routes generally cross oceans; skip OSRM road query
    return null;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${lon1},${lat1};${lon2},${lat2}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json.routes || !json.routes.length) return null;
    const route = json.routes[0];
    const coords = route.geometry.coordinates.map(([lng, lt]) => [lt, lng]);
    return {
      distanceKm: route.distance / 1000,
      durationHours: route.duration / 3600,
      coordinates: coords
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function geocodeCity(query) {
  const trimmed = query.trim();
  if (!trimmed) return null;

  // Check local hubs & destinations first for instant zero-latency match
  const lower = trimmed.toLowerCase();
  const localMatch = [...HUB_CITIES, ...DESTINATIONS].find(
    (item) =>
      item.name?.toLowerCase().includes(lower) ||
      item.country?.toLowerCase().includes(lower) ||
      item.city?.toLowerCase().includes(lower)
  );

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(trimmed)}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (res.ok) {
      const list = await res.json();
      if (list && list.length > 0) {
        return {
          name: list[0].display_name.split(',').slice(0, 2).join(', '),
          lat: parseFloat(list[0].lat),
          lon: parseFloat(list[0].lon),
          source: 'nominatim-live'
        };
      }
    }
  } catch {
    // Fallback to local match
  }

  if (localMatch) {
    return {
      name: localMatch.name || `${localMatch.city}, ${localMatch.country}`,
      lat: localMatch.lat,
      lon: localMatch.lon,
      source: 'local-hub'
    };
  }
  return null;
}

export function generateFallbackPlaces(lat, lon, sectorName = 'City Center') {
  const templates = [
    { name: 'Saffron & Cedar Kitchen', cuisine: 'Modern Asian & Grill', tier: '$$', rating: '4.8', open: true, dLat: 0.008, dLon: 0.009 },
    { name: 'La Piazza Trattoria', cuisine: 'Italian & Woodfire', tier: '$$$', rating: '4.7', open: true, dLat: -0.007, dLon: 0.011 },
    { name: 'Ichiran Ramen Bar', cuisine: 'Japanese', tier: '$$', rating: '4.6', open: true, dLat: 0.012, dLon: -0.006 },
    { name: 'Blue Tokai Roasters', cuisine: 'Specialty Coffee', tier: '$', rating: '4.9', open: true, dLat: -0.005, dLon: -0.009 },
    { name: 'Tamasha Courtyard', cuisine: 'Indian Contemporary', tier: '$$', rating: '4.5', open: true, dLat: 0.004, dLon: 0.014 },
    { name: 'Bistro Marais', cuisine: 'French Bakery & Tapas', tier: '$', rating: '4.4', open: false, dLat: -0.011, dLon: 0.003 }
  ];

  return templates.map((t, idx) => ({
    id: `local-${idx}-${Math.round(lat * 100)}`,
    name: t.name,
    lat: lat + t.dLat,
    lon: lon + t.dLon,
    cuisine: t.cuisine,
    rating: t.rating,
    isOpen: t.open,
    priceTier: t.tier,
    address: `${sectorName} • District ${idx + 1}`,
    source: 'local-directory'
  }));
}
