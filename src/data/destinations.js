export const PASSPORT_OPTIONS = [
  { code: 'IN', name: 'India', label: 'Indian Passport', flag: '🇮🇳' },
  { code: 'US', name: 'United States', label: 'US Passport', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', label: 'UK Passport', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', label: 'EU / Schengen Passport', flag: '🇪🇺' },
  { code: 'JP', name: 'Japan', label: 'Japanese Passport', flag: '🇯🇵' },
  { code: 'SG', name: 'Singapore', label: 'Singapore Passport', flag: '🇸🇬' },
  { code: 'AU', name: 'Australia', label: 'Australian Passport', flag: '🇦🇺' },
  { code: 'AE', name: 'UAE', label: 'UAE Passport', flag: '🇦🇪' }
];

export const VISA_STATUS_META = {
  'Visa-Free': {
    color: '#00F5D4',
    badgeClass: 'bg-[#00F5D4]/15 text-[#00F5D4] border-[#00F5D4]/40',
    description: 'Immediate orbital entry with valid passport'
  },
  'Visa on Arrival': {
    color: '#38BDF8',
    badgeClass: 'bg-sky-400/15 text-sky-300 border-sky-400/40',
    description: 'Clearance issued at destination port'
  },
  'e-Visa': {
    color: '#A855F7',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
    description: 'Digital pre-departure authorization'
  },
  'Visa Required': {
    color: '#FF6D00',
    badgeClass: 'bg-[#FF6D00]/15 text-[#FF9E44] border-[#FF6D00]/40',
    description: 'Embassy / VFS biometric clearance needed'
  }
};

export const HUB_CITIES = [
  { name: 'New Delhi, India', short: 'DEL', lat: 28.6139, lon: 77.209 },
  { name: 'Mumbai, India', short: 'BOM', lat: 19.076, lon: 72.8777 },
  { name: 'Bengaluru, India', short: 'BLR', lat: 12.9716, lon: 77.5946 },
  { name: 'Hyderabad, India', short: 'HYD', lat: 17.385, lon: 78.4867 },
  { name: 'Chennai, India', short: 'MAA', lat: 13.0827, lon: 80.2707 },
  { name: 'Dubai, UAE', short: 'DXB', lat: 25.2048, lon: 55.2708 },
  { name: 'Singapore', short: 'SIN', lat: 1.3521, lon: 103.8198 },
  { name: 'Tokyo, Japan', short: 'HND', lat: 35.6762, lon: 139.6503 },
  { code: 'London, UK', short: 'LHR', lat: 51.5074, lon: -0.1278 },
  { name: 'New York, USA', short: 'JFK', lat: 40.7128, lon: -74.006 }
];

export const DESTINATIONS = [
  {
    id: 'jp',
    iso2: 'JP',
    country: 'Japan',
    city: 'Tokyo & Kyoto',
    airportCode: 'HND',
    region: 'Asia',
    lat: 35.6762,
    lon: 139.6503,
    tagline: 'Neon cyber-metropolis meets ancient Zen sanctuaries',
    bestSeason: 'Mar – May & Oct – Nov',
    currency: 'JPY (¥)',
    currencyCode: 'JPY',
    avgTemp: '18°C',
    climate: 'temperate',
    safetyScore: 96,
    avgFlightINR: 44500,
    avgHotelNightINR: 12500,
    image:
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Shibuya Sky Observatory', 'TeamLab Planets', 'Fushimi Inari Shrine', 'Shinkansen Bullet Rail'],
    emergency: {
      police: '110',
      ambulance: '119',
      embassy: 'Indian Embassy Tokyo: +81-3-3262-2391'
    },
    visaByPassport: {
      IN: {
        status: 'e-Visa',
        duration: 'Up to 90 days (Single Entry)',
        processingTime: '5–7 working days',
        fee: '₹500 (e-Visa) + VFS service fee',
        documents: ['Valid Passport (6+ months)', 'Bank Statements (6 months)', 'Confirmed Return Flight & Hotel', 'ITR / Employment Proof']
      },
      US: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant on arrival', fee: 'Free', documents: ['Valid US Passport', 'Return Ticket'] },
      GB: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant on arrival', fee: 'Free', documents: ['Valid UK Passport', 'Return Ticket'] },
      DE: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant on arrival', fee: 'Free', documents: ['Valid EU Passport', 'Return Ticket'] },
      JP: { status: 'Visa-Free', duration: 'Citizen', processingTime: 'N/A', fee: 'Free', documents: ['Japanese Passport'] },
      SG: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Valid Singapore Passport'] },
      AU: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Valid Australian Passport'] },
      AE: { status: 'Visa-Free', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Valid UAE Passport'] }
    }
  },
  {
    id: 'th',
    iso2: 'TH',
    country: 'Thailand',
    city: 'Bangkok & Phuket',
    airportCode: 'BKK',
    region: 'Asia',
    lat: 13.7563,
    lon: 100.5018,
    tagline: 'Bioluminescent bays, floating night markets & golden spires',
    bestSeason: 'Nov – Feb',
    currency: 'THB (฿)',
    currencyCode: 'THB',
    avgTemp: '30°C',
    climate: 'tropical',
    safetyScore: 84,
    avgFlightINR: 18500,
    avgHotelNightINR: 5800,
    image:
      'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Grand Palace Bangkok', 'Phi Phi Limestone Lagoons', 'Chiang Mai Lanterns', 'Mahanakhon Skywalk'],
    emergency: {
      police: '191 / Tourist Police 1155',
      ambulance: '1669',
      embassy: 'Indian Embassy Bangkok: +66-2-258-0300'
    },
    visaByPassport: {
      IN: {
        status: 'Visa-Free',
        duration: '60 days (Visa Exemption)',
        processingTime: 'Instant at airport',
        fee: 'Free',
        documents: ['Passport (6+ months)', 'Return Flight Ticket', 'Hotel Confirmation', 'Proof of 10,000 THB funds']
      },
      US: { status: 'Visa-Free', duration: '60 days', processingTime: 'Instant', fee: 'Free', documents: ['US Passport', 'Onward Ticket'] },
      GB: { status: 'Visa-Free', duration: '60 days', processingTime: 'Instant', fee: 'Free', documents: ['UK Passport', 'Onward Ticket'] },
      DE: { status: 'Visa-Free', duration: '60 days', processingTime: 'Instant', fee: 'Free', documents: ['EU Passport'] },
      JP: { status: 'Visa-Free', duration: '60 days', processingTime: 'Instant', fee: 'Free', documents: ['Japanese Passport'] },
      SG: { status: 'Visa-Free', duration: '60 days', processingTime: 'Instant', fee: 'Free', documents: ['Singapore Passport'] },
      AU: { status: 'Visa-Free', duration: '60 days', processingTime: 'Instant', fee: 'Free', documents: ['Australian Passport'] },
      AE: { status: 'Visa-Free', duration: '60 days', processingTime: 'Instant', fee: 'Free', documents: ['UAE Passport'] }
    }
  },
  {
    id: 'mv',
    iso2: 'MV',
    country: 'Maldives',
    city: 'Malé & Maafushi Atoll',
    airportCode: 'MLE',
    region: 'Asia',
    lat: 4.1755,
    lon: 73.5093,
    tagline: 'Starlight coral atolls & overwater cosmic villas',
    bestSeason: 'Dec – Apr',
    currency: 'MVR (Rf)',
    currencyCode: 'USD',
    avgTemp: '29°C',
    climate: 'tropical',
    safetyScore: 91,
    avgFlightINR: 22000,
    avgHotelNightINR: 18000,
    image:
      'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Vaadhoo Bioluminescent Beach', 'Underwater Dining Pod', 'Seaplane Atoll Hopping', 'Manta Ray Night Snorkel'],
    emergency: {
      police: '119',
      ambulance: '102',
      embassy: 'Indian High Commission Malé: +960-332-3015'
    },
    visaByPassport: {
      IN: {
        status: 'Visa on Arrival',
        duration: '30 days (Free)',
        processingTime: 'Instant on arrival + IMUGA form',
        fee: 'Free',
        documents: ['Passport (1+ month)', 'IMUGA Traveller Declaration (96h prior)', 'Confirmed Resort Booking', 'Return Ticket']
      },
      US: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'IMUGA QR'] },
      GB: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'IMUGA QR'] },
      DE: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'IMUGA QR'] },
      JP: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'IMUGA QR'] },
      SG: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'IMUGA QR'] },
      AU: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'IMUGA QR'] },
      AE: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'IMUGA QR'] }
    }
  },
  {
    id: 'ae',
    iso2: 'AE',
    country: 'United Arab Emirates',
    city: 'Dubai & Abu Dhabi',
    airportCode: 'DXB',
    region: 'Middle East',
    lat: 25.2048,
    lon: 55.2708,
    tagline: 'Futuristic megastructures rising from golden desert dunes',
    bestSeason: 'Nov – Mar',
    currency: 'AED (د.إ)',
    currencyCode: 'AED',
    avgTemp: '27°C',
    climate: 'arid',
    safetyScore: 95,
    avgFlightINR: 19500,
    avgHotelNightINR: 11200,
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Museum of the Future', 'Burj Khalifa At The Top', 'Al Marmoom Stargazing Safari', 'Louvre Abu Dhabi'],
    emergency: {
      police: '999',
      ambulance: '998',
      embassy: 'Indian Consulate Dubai: +971-4-397-1222'
    },
    visaByPassport: {
      IN: {
        status: 'e-Visa',
        duration: '30 / 60 days (VOA if holding valid US/UK/EU visa)',
        processingTime: '2–4 working days',
        fee: '₹6,800 – ₹8,500',
        documents: ['Passport (6+ months)', 'Passport Photo', 'Return Flight & Hotel', 'US/UK/EU Visa copy (for VOA option)']
      },
      US: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['US Passport'] },
      GB: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['UK Passport'] },
      DE: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['EU Passport'] },
      JP: { status: 'Visa-Free', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Japanese Passport'] },
      SG: { status: 'Visa-Free', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Singapore Passport'] },
      AU: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Australian Passport'] },
      AE: { status: 'Visa-Free', duration: 'Citizen', processingTime: 'N/A', fee: 'Free', documents: ['Emirates ID / Passport'] }
    }
  },
  {
    id: 'sg',
    iso2: 'SG',
    country: 'Singapore',
    city: 'Marina Bay & Sentosa',
    airportCode: 'SIN',
    region: 'Asia',
    lat: 1.3521,
    lon: 103.8198,
    tagline: 'Vertical solar supertrees & hyper-connected garden city',
    bestSeason: 'Feb – Apr & Jul – Sep',
    currency: 'SGD (S$)',
    currencyCode: 'SGD',
    avgTemp: '29°C',
    climate: 'tropical',
    safetyScore: 98,
    avgFlightINR: 21000,
    avgHotelNightINR: 13800,
    image:
      'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Gardens by the Bay Supertrees', 'Jewel Changi Rain Vortex', 'Marina Bay SkyPark', 'ArtScience Museum'],
    emergency: {
      police: '999',
      ambulance: '995',
      embassy: 'Indian High Commission Singapore: +65-6737-6777'
    },
    visaByPassport: {
      IN: {
        status: 'e-Visa',
        duration: 'Up to 30 days',
        processingTime: '3–5 working days',
        fee: 'SGD 30 (~₹1,900) + Agent Fee',
        documents: ['Passport (6+ months)', 'Form 14A & Cover Letter', 'Flight + Hotel Itinerary', 'SG Arrival Card (3 days prior)']
      },
      US: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'SG Arrival Card'] },
      GB: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'SG Arrival Card'] },
      DE: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'SG Arrival Card'] },
      JP: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'SG Arrival Card'] },
      SG: { status: 'Visa-Free', duration: 'Citizen', processingTime: 'N/A', fee: 'Free', documents: ['Singapore Passport'] },
      AU: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'SG Arrival Card'] },
      AE: { status: 'Visa-Free', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Passport', 'SG Arrival Card'] }
    }
  },
  {
    id: 'id',
    iso2: 'ID',
    country: 'Indonesia',
    city: 'Bali & Ubud',
    airportCode: 'DPS',
    region: 'Asia',
    lat: -8.4095,
    lon: 115.1889,
    tagline: 'Volcanic emerald terraces & Pacific cliffside temples',
    bestSeason: 'Apr – Oct',
    currency: 'IDR (Rp)',
    currencyCode: 'USD',
    avgTemp: '28°C',
    climate: 'tropical',
    safetyScore: 87,
    avgFlightINR: 26500,
    avgHotelNightINR: 6500,
    image:
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Nusa Penida Kelingking Cliff', 'Ubud Tegallalang Rice Terraces', 'Mount Batur Sunrise Trek', 'Uluwatu Cliff Sunset'],
    emergency: {
      police: '110',
      ambulance: '118',
      embassy: 'Indian Consulate Bali: +62-361-259-502'
    },
    visaByPassport: {
      IN: {
        status: 'Visa on Arrival',
        duration: '30 days (Extendable once)',
        processingTime: 'Instant at Ngurah Rai / e-VOA online',
        fee: 'IDR 500,000 (~₹2,700)',
        documents: ['Passport (6+ months)', 'Return Flight Ticket', 'Bali Tourist Levy QR (IDR 150k)', 'Customs Electronic Form']
      },
      US: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'IDR 500,000', documents: ['Passport', 'Return Ticket'] },
      GB: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'IDR 500,000', documents: ['Passport', 'Return Ticket'] },
      DE: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'IDR 500,000', documents: ['Passport', 'Return Ticket'] },
      JP: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'IDR 500,000', documents: ['Passport', 'Return Ticket'] },
      SG: { status: 'Visa-Free', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Singapore Passport'] },
      AU: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'IDR 500,000', documents: ['Passport', 'Return Ticket'] },
      AE: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'IDR 500,000', documents: ['Passport', 'Return Ticket'] }
    }
  },
  {
    id: 'ch',
    iso2: 'CH',
    country: 'Switzerland',
    city: 'Zermatt & Interlaken',
    airportCode: 'ZRH',
    region: 'Europe',
    lat: 46.8182,
    lon: 8.2275,
    tagline: 'Glacial alpine peaks, panoramic rails & crystal fjords',
    bestSeason: 'Jun – Sep & Dec – Feb',
    currency: 'CHF (Fr)',
    currencyCode: 'CHF',
    avgTemp: '11°C',
    climate: 'alpine',
    safetyScore: 97,
    avgFlightINR: 56000,
    avgHotelNightINR: 21000,
    image:
      'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Jungfraujoch Top of Europe', 'Matterhorn Glacier Paradise', 'Glacier Express Panoramic Train', 'Lauterbrunnen Valley'],
    emergency: {
      police: '117',
      ambulance: '144',
      embassy: 'Indian Embassy Bern: +41-31-350-1130'
    },
    visaByPassport: {
      IN: {
        status: 'Visa Required',
        duration: 'Up to 90 days (Schengen Type C)',
        processingTime: '15 working days',
        fee: '€90 (~₹8,300) + VFS fee',
        documents: ['Schengen Application & Biometrics', 'Travel Insurance (€30k coverage)', '3 Months Bank Statement & ITR', 'Confirmed Flights & Stays']
      },
      US: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['US Passport'] },
      GB: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['UK Passport'] },
      DE: { status: 'Visa-Free', duration: 'Unlimited (Schengen)', processingTime: 'N/A', fee: 'Free', documents: ['EU ID / Passport'] },
      JP: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Japanese Passport'] },
      SG: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Singapore Passport'] },
      AU: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Australian Passport'] },
      AE: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['UAE Passport'] }
    }
  },
  {
    id: 'fr',
    iso2: 'FR',
    country: 'France',
    city: 'Paris & Nice',
    airportCode: 'CDG',
    region: 'Europe',
    lat: 48.8566,
    lon: 2.3522,
    tagline: 'Illuminated boulevards, cosmic art museums & Riviera coasts',
    bestSeason: 'Apr – Jun & Sep – Oct',
    currency: 'EUR (€)',
    currencyCode: 'EUR',
    avgTemp: '16°C',
    climate: 'temperate',
    safetyScore: 86,
    avgFlightINR: 52000,
    avgHotelNightINR: 16500,
    image:
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Eiffel Tower Night Sparkle', 'Louvre Glass Pyramid', 'Mont-Saint-Michel', 'French Riviera Promenade'],
    emergency: {
      police: '17 / 112',
      ambulance: '15',
      embassy: 'Indian Embassy Paris: +33-1-40-50-70-70'
    },
    visaByPassport: {
      IN: {
        status: 'Visa Required',
        duration: 'Up to 90 days (Schengen)',
        processingTime: '15–20 working days',
        fee: '€90 (~₹8,300) + VFS fee',
        documents: ['Passport (2 blank pages)', 'Schengen Travel Insurance', 'Financial Proof & ITR', 'Flight & Hotel Reservations']
      },
      US: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['US Passport'] },
      GB: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['UK Passport'] },
      DE: { status: 'Visa-Free', duration: 'Unlimited (EU)', processingTime: 'N/A', fee: 'Free', documents: ['EU Passport / ID'] },
      JP: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Japanese Passport'] },
      SG: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Singapore Passport'] },
      AU: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Australian Passport'] },
      AE: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['UAE Passport'] }
    }
  },
  {
    id: 'vn',
    iso2: 'VN',
    country: 'Vietnam',
    city: 'Hanoi, Da Nang & Ha Long',
    airportCode: 'HAN',
    region: 'Asia',
    lat: 21.0278,
    lon: 105.8342,
    tagline: 'Emerald karst bays, lantern towns & golden mountain bridges',
    bestSeason: 'Feb – Apr & Aug – Oct',
    currency: 'VND (₫)',
    currencyCode: 'USD',
    avgTemp: '26°C',
    climate: 'tropical',
    safetyScore: 89,
    avgFlightINR: 17500,
    avgHotelNightINR: 4200,
    image:
      'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Ha Long Bay Overnight Cruise', 'Ba Na Hills Golden Bridge', 'Hoi An Lantern Old Town', 'Sapa Cloud Terraces'],
    emergency: {
      police: '113',
      ambulance: '115',
      embassy: 'Indian Embassy Hanoi: +84-24-3824-4989'
    },
    visaByPassport: {
      IN: {
        status: 'e-Visa',
        duration: 'Up to 90 days (Single / Multiple)',
        processingTime: '3 working days',
        fee: 'USD 25 (~₹2,100)',
        documents: ['Passport (6+ months)', 'Digital Portrait Photo', 'Entry Port & Dates', 'Valid Debit/Credit Card']
      },
      US: { status: 'e-Visa', duration: '90 days', processingTime: '3 days', fee: 'USD 25', documents: ['US Passport', 'e-Visa PDF'] },
      GB: { status: 'Visa-Free', duration: '45 days', processingTime: 'Instant', fee: 'Free', documents: ['UK Passport'] },
      DE: { status: 'Visa-Free', duration: '45 days', processingTime: 'Instant', fee: 'Free', documents: ['EU Passport'] },
      JP: { status: 'Visa-Free', duration: '45 days', processingTime: 'Instant', fee: 'Free', documents: ['Japanese Passport'] },
      SG: { status: 'Visa-Free', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Singapore Passport'] },
      AU: { status: 'e-Visa', duration: '90 days', processingTime: '3 days', fee: 'USD 25', documents: ['Australian Passport'] },
      AE: { status: 'e-Visa', duration: '90 days', processingTime: '3 days', fee: 'USD 25', documents: ['UAE Passport'] }
    }
  },
  {
    id: 'is',
    iso2: 'IS',
    country: 'Iceland',
    city: 'Reykjavik & Vik',
    airportCode: 'KEF',
    region: 'Europe',
    lat: 64.1466,
    lon: -21.9426,
    tagline: 'Aurora borealis skies, black volcanic sands & geothermal lagoons',
    bestSeason: 'Sep – Mar (Aurora) / Jun – Aug',
    currency: 'ISK (kr)',
    currencyCode: 'EUR',
    avgTemp: '4°C',
    climate: 'arctic',
    safetyScore: 99,
    avgFlightINR: 68000,
    avgHotelNightINR: 19500,
    image:
      'https://images.unsplash.com/photo-1504829857797-ddff29c27927?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Northern Lights Hunting', 'Blue Lagoon Geothermal Spa', 'Reynisfjara Black Sand Beach', 'Skógafoss Waterfall'],
    emergency: {
      police: '112',
      ambulance: '112',
      embassy: 'Indian Embassy Reykjavik: +354-534-9955'
    },
    visaByPassport: {
      IN: {
        status: 'Visa Required',
        duration: 'Up to 90 days (Schengen)',
        processingTime: '15 working days',
        fee: '€90 (~₹8,300) + VFS fee',
        documents: ['Passport', 'Schengen Insurance', 'Itinerary & Bank Statements', 'VFS Biometrics']
      },
      US: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['US Passport'] },
      GB: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['UK Passport'] },
      DE: { status: 'Visa-Free', duration: 'Unlimited (EEA)', processingTime: 'N/A', fee: 'Free', documents: ['EU Passport / ID'] },
      JP: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Japanese Passport'] },
      SG: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Singapore Passport'] },
      AU: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Australian Passport'] },
      AE: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['UAE Passport'] }
    }
  },
  {
    id: 'gr',
    iso2: 'GR',
    country: 'Greece',
    city: 'Santorini & Athens',
    airportCode: 'ATH',
    region: 'Europe',
    lat: 37.9838,
    lon: 23.7275,
    tagline: 'Aegean whitewashed calderas & timeless Mediterranean horizons',
    bestSeason: 'May – Jun & Sep – Oct',
    currency: 'EUR (€)',
    currencyCode: 'EUR',
    avgTemp: '23°C',
    climate: 'temperate',
    safetyScore: 89,
    avgFlightINR: 49500,
    avgHotelNightINR: 15000,
    image:
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Oia Sunset Caldera', 'Acropolis Parthenon', 'Milos Lunar Sea Caves', 'Meteora Sky Monasteries'],
    emergency: {
      police: '100 / 112',
      ambulance: '166',
      embassy: 'Indian Embassy Athens: +30-210-721-6227'
    },
    visaByPassport: {
      IN: {
        status: 'Visa Required',
        duration: 'Up to 90 days (Schengen)',
        processingTime: '15 working days',
        fee: '€90 (~₹8,300)',
        documents: ['Passport', 'Travel Insurance', 'Flight & Island Ferry Bookings', 'Financial Proof']
      },
      US: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['US Passport'] },
      GB: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['UK Passport'] },
      DE: { status: 'Visa-Free', duration: 'Unlimited (EU)', processingTime: 'N/A', fee: 'Free', documents: ['EU Passport'] },
      JP: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Japanese Passport'] },
      SG: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Singapore Passport'] },
      AU: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Australian Passport'] },
      AE: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['UAE Passport'] }
    }
  },
  {
    id: 'lk',
    iso2: 'LK',
    country: 'Sri Lanka',
    city: 'Kandy, Ella & Galle',
    airportCode: 'CMB',
    region: 'Asia',
    lat: 6.9271,
    lon: 79.8612,
    tagline: 'Emerald cloud forests, scenic hill trains & turquoise reefs',
    bestSeason: 'Dec – Apr (West/South) & May – Sep (East)',
    currency: 'LKR (Rs)',
    currencyCode: 'USD',
    avgTemp: '28°C',
    climate: 'tropical',
    safetyScore: 86,
    avgFlightINR: 13500,
    avgHotelNightINR: 5200,
    image:
      'https://images.unsplash.com/photo-1586613835341-78c143aef52c?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Nine Arch Bridge Ella', 'Sigiriya Lion Rock', 'Galle Dutch Fort Sunset', 'Yala Leopard Safari'],
    emergency: {
      police: '119 / Tourist Police 1912',
      ambulance: '1990',
      embassy: 'Indian High Commission Colombo: +94-11-232-7587'
    },
    visaByPassport: {
      IN: {
        status: 'Visa-Free',
        duration: '30 days (Free ETA Scheme)',
        processingTime: 'Instant / 24h online ETA',
        fee: 'Free for Indian citizens',
        documents: ['Passport (6+ months)', 'Return Flight', 'ETA Confirmation']
      },
      US: { status: 'e-Visa', duration: '30 days', processingTime: '24–48h', fee: 'USD 50', documents: ['US Passport', 'ETA'] },
      GB: { status: 'e-Visa', duration: '30 days', processingTime: '24–48h', fee: 'USD 50', documents: ['UK Passport', 'ETA'] },
      DE: { status: 'e-Visa', duration: '30 days', processingTime: '24–48h', fee: 'USD 50', documents: ['EU Passport', 'ETA'] },
      JP: { status: 'Visa-Free', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Japanese Passport'] },
      SG: { status: 'Visa-Free', duration: '30 days', processingTime: 'Instant', fee: 'Free', documents: ['Singapore Passport'] },
      AU: { status: 'e-Visa', duration: '30 days', processingTime: '24–48h', fee: 'USD 50', documents: ['Australian Passport'] },
      AE: { status: 'e-Visa', duration: '30 days', processingTime: '24–48h', fee: 'USD 50', documents: ['UAE Passport'] }
    }
  },
  {
    id: 'kr',
    iso2: 'KR',
    country: 'South Korea',
    city: 'Seoul & Busan',
    airportCode: 'ICN',
    region: 'Asia',
    lat: 37.5665,
    lon: 126.978,
    tagline: 'Hyper-tech K-culture, Joseon palaces & coastal cable cars',
    bestSeason: 'Apr – Jun & Sep – Nov',
    currency: 'KRW (₩)',
    currencyCode: 'USD',
    avgTemp: '16°C',
    climate: 'temperate',
    safetyScore: 95,
    avgFlightINR: 42000,
    avgHotelNightINR: 10800,
    image:
      'https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Lotte World Tower Sky', 'Gyeongbokgung Palace', 'Myeongdong Night Market', 'Haeundae Sky Capsule'],
    emergency: {
      police: '112',
      ambulance: '119',
      embassy: 'Indian Embassy Seoul: +82-2-798-4257'
    },
    visaByPassport: {
      IN: {
        status: 'Visa Required',
        duration: 'Up to 90 days (C-3-9 Tourist)',
        processingTime: '7–10 working days',
        fee: '₹3,200 + VFS charge',
        documents: ['Passport (6+ months)', 'Bank Statements & ITR', 'Employment / Student NOC', 'Flight & Hotel Proof']
      },
      US: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant (K-ETA)', fee: 'Free / KRW 10k', documents: ['US Passport'] },
      GB: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['UK Passport'] },
      DE: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['EU Passport'] },
      JP: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Japanese Passport'] },
      SG: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Singapore Passport'] },
      AU: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['Australian Passport'] },
      AE: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['UAE Passport'] }
    }
  },
  {
    id: 'eg',
    iso2: 'EG',
    country: 'Egypt',
    city: 'Cairo, Giza & Luxor',
    airportCode: 'CAI',
    region: 'Africa / Middle East',
    lat: 30.0444,
    lon: 31.2357,
    tagline: 'Monumental star-aligned pyramids & Nile river twilight cruises',
    bestSeason: 'Oct – Apr',
    currency: 'EGP (E£)',
    currencyCode: 'USD',
    avgTemp: '25°C',
    climate: 'arid',
    safetyScore: 80,
    avgFlightINR: 34000,
    avgHotelNightINR: 7900,
    image:
      'https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=1200&q=80',
    highlights: ['Great Pyramids of Giza', 'Grand Egyptian Museum', 'Luxor Hot Air Balloon', 'Red Sea Dahab Reefs'],
    emergency: {
      police: '122 / Tourist Police 126',
      ambulance: '123',
      embassy: 'Indian Embassy Cairo: +20-2-2736-0052'
    },
    visaByPassport: {
      IN: {
        status: 'e-Visa',
        duration: '30 days (Single / Multiple)',
        processingTime: '5–7 working days',
        fee: 'USD 25 (~₹2,100)',
        documents: ['Passport (6+ months)', 'Approved Egypt e-Visa Printout', 'Hotel & Flight Confirmation', 'USD 2,000 / Card Proof']
      },
      US: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'USD 25', documents: ['US Passport'] },
      GB: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'USD 25', documents: ['UK Passport'] },
      DE: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'USD 25', documents: ['EU Passport / ID'] },
      JP: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'USD 25', documents: ['Japanese Passport'] },
      SG: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'USD 25', documents: ['Singapore Passport'] },
      AU: { status: 'Visa on Arrival', duration: '30 days', processingTime: 'Instant', fee: 'USD 25', documents: ['Australian Passport'] },
      AE: { status: 'Visa-Free', duration: '90 days', processingTime: 'Instant', fee: 'Free', documents: ['UAE Passport'] }
    }
  }
];

export const AIRLINES = [
  { code: '6E', name: 'IndiGo Airlines', tier: 'Saver Economy', badge: 'On-Time Leader' },
  { code: 'AI', name: 'Air India', tier: 'Full Service', badge: 'Direct Route' },
  { code: 'EK', name: 'Emirates', tier: 'Widebody Flagship', badge: 'Free Baggage 30kg' },
  { code: 'SQ', name: 'Singapore Airlines', tier: '5-Star Carrier', badge: 'Award-Winning Cabin' },
  { code: 'NH', name: 'ANA All Nippon', tier: 'Premium Pacific', badge: 'Boeing 787 Dreamliner' },
  { code: 'LH', name: 'Lufthansa', tier: 'Euro Executive', badge: 'Star Alliance' }
];

export const HOTEL_CHAINS = [
  {
    prefix: 'Park Hyatt',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
    rating: 4.9,
    amenities: ['Infinity Rooftop Pool', 'Executive Lounge', 'High-Speed Wi-Fi', 'Breakfast Included']
  },
  {
    prefix: 'Four Seasons Hotel',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',
    rating: 4.8,
    amenities: ['Panoramic City Suite', '24/7 Concierge', 'Spa & Wellness', 'Airport Transfer']
  },
  {
    prefix: 'The Ritz-Carlton',
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=80',
    rating: 4.7,
    amenities: ['Skyline Terrace', 'Fine Dining', 'Club Access', 'Late Checkout']
  }
];
