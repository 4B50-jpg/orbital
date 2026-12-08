const TRIPS_STORAGE_KEY = 'orbita_saved_trips_v1';
const BOOKINGS_STORAGE_KEY = 'orbita_saved_bookings_v1';

async function safeJsonFetch(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function checkBackendHealth() {
  try {
    return await safeJsonFetch('/api/health', {}, 2500);
  } catch {
    return { status: 'SANDBOX', service: 'ORBITA Local Engine' };
  }
}

export async function fetchWeather(lat, lon) {
  try {
    return await safeJsonFetch(`/api/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`, {}, 5000);
  } catch {
    // Direct Open-Meteo fallback if backend proxy unavailable
    try {
      const data = await safeJsonFetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4`,
        {},
        5000
      );
      return { source: 'open-meteo-direct', data };
    } catch {
      return {
        source: 'fallback',
        data: {
          current: { temperature_2m: 23.5, relative_humidity_2m: 56, apparent_temperature: 24.0, weather_code: 1, wind_speed_10m: 11.2 },
          daily: {
            time: ['Today', 'Day +1', 'Day +2', 'Day +3'],
            temperature_2m_max: [26, 27, 25, 28],
            temperature_2m_min: [18, 19, 17, 20],
            weather_code: [1, 2, 0, 1]
          }
        }
      };
    }
  }
}

export async function fetchCurrencyRates(base = 'INR') {
  try {
    return await safeJsonFetch(`/api/currency?base=${encodeURIComponent(base)}`, {}, 5000);
  } catch {
    try {
      const data = await safeJsonFetch(`https://api.frankfurter.app/latest?from=${encodeURIComponent(base)}`, {}, 5000);
      return { source: 'frankfurter-direct', ...data };
    } catch {
      const fallbackINR = {
        INR: 1,
        USD: 0.0118,
        EUR: 0.0111,
        JPY: 1.79,
        GBP: 0.0093,
        AED: 0.0434,
        SGD: 0.0159,
        THB: 0.408,
        CHF: 0.0104,
        AUD: 0.0183
      };
      return { source: 'fallback', base: 'INR', date: new Date().toISOString().slice(0, 10), rates: fallbackINR };
    }
  }
}

export async function fetchNearbyPlaces(lat, lon, radius = 3500) {
  try {
    return await safeJsonFetch(`/api/places?lat=${lat}&lon=${lon}&radius=${radius}`, {}, 7000);
  } catch {
    return { places: [], source: 'fallback' };
  }
}

export async function fetchRestCountriesMetadata(isoCodes = []) {
  if (!isoCodes.length) return {};
  try {
    const codes = isoCodes.join(',');
    const data = await safeJsonFetch(
      `https://restcountries.com/v3.1/alpha?codes=${encodeURIComponent(codes)}&fields=cca2,capital,population,timezones,languages,flags`,
      {},
      5500
    );
    const map = {};
    (data || []).forEach((item) => {
      if (item.cca2) {
        map[item.cca2] = {
          capital: item.capital?.[0] || '',
          population: item.population || null,
          timezone: item.timezones?.[0] || '',
          languages: item.languages ? Object.values(item.languages).slice(0, 2).join(', ') : '',
          flagSvg: item.flags?.svg || ''
        };
      }
    });
    return map;
  } catch {
    return {};
  }
}

export async function fetchTrips() {
  try {
    const res = await safeJsonFetch('/api/trips', {}, 3000);
    if (res.trips) {
      localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(res.trips));
      return res.trips;
    }
  } catch {
    // Fallback to localStorage
  }
  try {
    const cached = localStorage.getItem(TRIPS_STORAGE_KEY);
    return cached ? JSON.parse(cached) : [];
  } catch {
    return [];
  }
}

export async function saveTrip(trip) {
  try {
    const res = await safeJsonFetch(
      '/api/trips',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trip)
      },
      3500
    );
    if (res.trip) {
      return res.trip;
    }
  } catch {
    // Save locally if offline
  }
  const local = JSON.parse(localStorage.getItem(TRIPS_STORAGE_KEY) || '[]');
  const nextTrip = { ...trip, id: trip.id || `trip-${Date.now()}`, updatedAt: new Date().toISOString() };
  const idx = local.findIndex((t) => t.id === nextTrip.id);
  if (idx >= 0) local[idx] = nextTrip;
  else local.unshift(nextTrip);
  localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(local));
  return nextTrip;
}

export async function deleteTripById(id) {
  try {
    await safeJsonFetch(`/api/trips/${encodeURIComponent(id)}`, { method: 'DELETE' }, 3000);
  } catch {
    // Continue local deletion
  }
  const local = JSON.parse(localStorage.getItem(TRIPS_STORAGE_KEY) || '[]').filter((t) => t.id !== id);
  localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(local));
  return id;
}

export async function fetchBookings() {
  try {
    const res = await safeJsonFetch('/api/bookings', {}, 3000);
    if (res.bookings) {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(res.bookings));
      return res.bookings;
    }
  } catch {
    // Fallback
  }
  try {
    return JSON.parse(localStorage.getItem(BOOKINGS_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export async function createBooking(payload) {
  try {
    const res = await safeJsonFetch(
      '/api/bookings',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      },
      3500
    );
    if (res.booking) return res.booking;
  } catch {
    // Fallback local booking
  }
  const booking = {
    id: `ORB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    ...payload,
    createdAt: new Date().toISOString()
  };
  const existing = JSON.parse(localStorage.getItem(BOOKINGS_STORAGE_KEY) || '[]');
  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify([booking, ...existing].slice(0, 30)));
  return booking;
}

export function formatMoney(amountINR, currency = 'INR', rates = null) {
  if (currency === 'INR' || !rates) {
    return `₹${Math.round(amountINR).toLocaleString('en-IN')}`;
  }
  const rate = rates[currency];
  if (!rate) return `₹${Math.round(amountINR).toLocaleString('en-IN')}`;
  const converted = amountINR * rate;
  const symbolMap = { USD: '$', EUR: '€', GBP: '£', JPY: '¥', AED: 'AED ', SGD: 'S$' };
  const sym = symbolMap[currency] || `${currency} `;
  return `${sym}${Math.round(converted).toLocaleString('en-US')}`;
}

export function describeWeatherCode(code) {
  if (code === 0) return { label: 'Clear Orbit Skies', icon: '☀️' };
  if (code <= 3) return { label: 'Partly Cloudy', icon: '⛅' };
  if (code <= 48) return { label: 'Atmospheric Mist', icon: '🌫️' };
  if (code <= 67) return { label: 'Light Rain', icon: '🌧️' };
  if (code <= 77) return { label: 'Alpine Snow', icon: '❄️' };
  if (code <= 82) return { label: 'Tropical Showers', icon: '🌦️' };
  return { label: 'Ion Storm', icon: '⛈️' };
}
