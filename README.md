# ORBITA — Space-Themed Full-Stack Travel & Global Exploration Platform

ORBITA is a futuristic, responsive full-stack travel intelligence platform built with React, Three.js (`@react-three/fiber` & `@react-three/drei`), Lenis smooth inertia scrolling, GSAP ScrollTrigger, Framer Motion, Leaflet, Tailwind CSS, and an Express.js telemetry backend.

## Key Modules
1. **3D Deep-Space Earth & Scroll Choreography:** Semi-transparent 3D rotating Earth rendered with procedural landmass/bathymetric textures, emissive night-side city lights, swirling cloud shell, Fresnel atmospheric cyan/violet rim shader, orbital flight rings, and scroll-synchronized camera motion.
2. **Countries Explorer & Smart Passport/Visa Checker:** Interactive destination grid with citizenship selector (Indian Passport default + 7 global passports), Visa-Free / Visa on Arrival / e-Visa / Visa Required filters, required documents dossier, fees, processing times, safety scores, and live REST Countries metadata.
3. **Live GPS Location, Route Telemetry & Nearby Restaurants Radar:** Browser Geolocation + manual Nominatim city search, dark cosmic Leaflet map, great-circle flight arcs, live OSRM road routes, distance/duration/fuel/flight cost calculator, and live OpenStreetMap Overpass restaurant radar with one-click map navigation.
4. **Live Booking Simulation Engine:** Dynamic flight & hotel search, interactive cabin seat map & suite tier picker, checkout persistence (`POST /api/bookings`), scannable QR code (`qrcode.react`), and downloadable PDF Cosmic Boarding Pass (`jspdf`).
5. **Interactive Day-by-Day Trip Planner:** Drag-and-drop multi-day itinerary builder with automatic live budget breakdown and persistent trip saving (`POST /api/trips`).
6. **Smart Telemetry Toolkit:** Live Frankfurter FX currency converter, Open-Meteo 4-day destination weather forecast, climate-aware AI packing checklist, emergency SOS/embassy directory, and Saved Missions Dashboard.

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, Three.js, React Three Fiber, Drei, Lenis, GSAP, Framer Motion, React-Leaflet, Lucide Icons, jsPDF, QRCode.react
- **Backend:** Node.js, Express.js, JSON file persistence (`server/data/store.json`), API proxies for Open-Meteo, Frankfurter, and OpenStreetMap Overpass

## Local Setup
```bash
cd orbita
npm install
npm run dev
```
- Frontend runs at `http://localhost:5173`
- Backend API runs at `http://localhost:5000`
- Production build & unified server:
```bash
npm run build
npm start
```
