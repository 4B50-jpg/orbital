import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DEFAULT_STORE = {
  trips: [
    {
      id: 'trip-tokyo-orbit',
      title: 'Neon Kyoto & Tokyo Orbit',
      destination: 'Japan',
      citizenship: 'India',
      daysCount: 4,
      createdAt: new Date().toISOString(),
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
    }
  ],
  bookings: []
};

function readStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2));
      return DEFAULT_STORE;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return DEFAULT_STORE;
  }
}

function writeStore(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2));
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'ORBITA Telemetry & Travel Engine',
    timestamp: new Date().toISOString()
  });
});

// Trips CRUD
app.get('/api/trips', (_req, res) => {
  const store = readStore();
  res.json({ trips: store.trips || [] });
});

app.post('/api/trips', (req, res) => {
  const store = readStore();
  const payload = req.body;
  const newTrip = {
    id: payload.id || `trip-${Date.now()}`,
    title: payload.title || 'Untitled Cosmic Expedition',
    destination: payload.destination || 'Global',
    citizenship: payload.citizenship || 'India',
    daysCount: payload.daysCount || 3,
    days: payload.days || { 1: [], 2: [], 3: [] },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  const existingIdx = store.trips.findIndex((t) => t.id === newTrip.id);
  if (existingIdx >= 0) {
    store.trips[existingIdx] = { ...store.trips[existingIdx], ...newTrip, updatedAt: new Date().toISOString() };
  } else {
    store.trips.unshift(newTrip);
  }
  writeStore(store);
  res.status(201).json({ trip: newTrip });
});

app.delete('/api/trips/:id', (req, res) => {
  const store = readStore();
  store.trips = (store.trips || []).filter((t) => t.id !== req.params.id);
  writeStore(store);
  res.json({ deleted: req.params.id });
});

// Bookings CRUD
app.get('/api/bookings', (_req, res) => {
  const store = readStore();
  res.json({ bookings: store.bookings || [] });
});

app.post('/api/bookings', (req, res) => {
  const store = readStore();
  const booking = {
    id: `ORB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    ...req.body,
    createdAt: new Date().toISOString()
  };
  store.bookings = [booking, ...(store.bookings || [])].slice(0, 30);
  writeStore(store);
  res.status(201).json({ booking });
});

// Live Weather proxy via Open-Meteo
app.get('/api/weather', async (req, res) => {
  const { lat, lon } = req.query;
  if (!lat || !lon) {
    return res.status(400).json({ error: 'lat and lon required' });
  }
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Weather upstream failed');
    const data = await response.json();
    res.json({ source: 'open-meteo-live', data });
  } catch (err) {
    res.json({
      source: 'fallback',
      data: {
        current: {
          temperature_2m: 24,
          relative_humidity_2m: 58,
          apparent_temperature: 25,
          weather_code: 1,
          wind_speed_10m: 12.4
        },
        daily: {
          time: ['Today', 'Day +1', 'Day +2', 'Day +3'],
          temperature_2m_max: [26, 27, 25, 28],
          temperature_2m_min: [18, 19, 17, 19],
          weather_code: [1, 2, 0, 1]
        }
      }
    });
  }
});

// Live Currency Exchange via Frankfurter
app.get('/api/currency', async (req, res) => {
  const base = (req.query.base || 'INR').toUpperCase();
  try {
    const response = await fetch(`https://api.frankfurter.app/latest?from=${encodeURIComponent(base)}`);
    if (!response.ok) throw new Error('Currency upstream failed');
    const data = await response.json();
    res.json({ source: 'frankfurter-live', ...data });
  } catch {
    const fallbackINR = {
      INR: 1, USD: 0.0118, EUR: 0.0112, JPY: 1.79, GBP: 0.0093,
      AED: 0.0434, SGD: 0.0159, THB: 0.408, CHF: 0.0104, AUD: 0.0183
    };
    res.json({
      source: 'fallback',
      base: 'INR',
      date: new Date().toISOString().slice(0, 10),
      rates: fallbackINR
    });
  }
});

// Live Nearby Restaurants via OpenStreetMap Overpass API
app.get('/api/places', async (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lon = parseFloat(req.query.lon);
  const radius = parseInt(req.query.radius || '3000', 10);

  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    return res.status(400).json({ error: 'Valid lat and lon required' });
  }

  try {
    const query = `[out:json][timeout:10];(node["amenity"="restaurant"](around:${radius},${lat},${lon});node["amenity"="cafe"](around:${radius},${lat},${lon}););out body 18;`;
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`
    });
    if (!response.ok) throw new Error('Overpass error');
    const json = await response.json();
    const elements = (json.elements || [])
      .filter((el) => el.tags && el.tags.name)
      .slice(0, 12)
      .map((el, idx) => {
        const cuisines = (el.tags.cuisine || 'Fusion, Local').split(';').map((c) => c.trim());
        const tierList = ['$', '$$', '$$$', '$$'];
        return {
          id: `osm-${el.id}`,
          name: el.tags.name,
          lat: el.lat,
          lon: el.lon,
          cuisine: cuisines[0] || 'Contemporary',
          rating: (4.2 + ((idx * 7) % 8) * 0.1).toFixed(1),
          isOpen: idx % 5 !== 4,
          priceTier: tierList[idx % tierList.length],
          address: el.tags['addr:street'] || el.tags['addr:city'] || 'Nearby Sector',
          source: 'osm-live'
        };
      });
    res.json({ places: elements, source: 'osm-live' });
  } catch {
    res.json({ places: [], source: 'fallback' });
  }
});

// Serve production build if present
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`ORBITA backend online at http://localhost:${PORT}`);
});
