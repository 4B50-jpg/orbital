import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, X, Send, ArrowUpRight, ShieldCheck, Plane, MapPin, Compass } from 'lucide-react';
import { DESTINATIONS, PASSPORT_OPTIONS } from '../data/destinations';
import { formatMoney } from '../utils/api';

const QUICK_PROMPTS = [
  'Visa-free countries for my passport?',
  'Cheapest international flight right now?',
  'Find restaurants near my location',
  'Help me plan a 4-day trip'
];

export default function TravelFloatWidget({
  citizenship,
  currency,
  rates,
  activeLocation,
  onNavigate
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'agent',
      text: 'Hi! Welcome to ORBITA Travel Desk. Need visa requirements, live flight fares, or local dining recommendations?',
      time: 'Just now'
    }
  ]);

  const scrollBodyRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setHasAnimated(true), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = scrollBodyRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const currentPassport = PASSPORT_OPTIONS.find((p) => p.code === citizenship) || PASSPORT_OPTIONS[0];

  const generateSmartReply = (queryText) => {
    const q = queryText.toLowerCase();

    if (q.includes('visa')) {
      const visaFree = DESTINATIONS.filter(
        (d) => d.visaByPassport[citizenship]?.status === 'Visa-Free'
      ).map((d) => d.country);
      const voa = DESTINATIONS.filter(
        (d) => d.visaByPassport[citizenship]?.status === 'Visa on Arrival'
      ).map((d) => d.country);

      return {
        text: `For ${currentPassport.flag} ${currentPassport.label}: Visa-Free (${visaFree.join(', ') || 'check e-Visa'}) and Visa on Arrival (${voa.join(', ') || 'None'}). Open the Visa Explorer for document checklists.`,
        actionLabel: 'Open Visa Explorer',
        actionTarget: 'destinations'
      };
    }

    if (q.includes('flight') || q.includes('cheap') || q.includes('book') || q.includes('price')) {
      const sorted = [...DESTINATIONS].sort((a, b) => a.avgFlightINR - b.avgFlightINR);
      const best = sorted[0];
      return {
        text: `Best value route right now is ${best.city}, ${best.country} starting around ${formatMoney(best.avgFlightINR, currency, rates)} one-way. You can pick seats and download a PDF boarding pass in Bookings.`,
        actionLabel: 'Check Live Flights',
        actionTarget: 'booking'
      };
    }

    if (q.includes('restaurant') || q.includes('food') || q.includes('near') || q.includes('map')) {
      return {
        text: `Scanning restaurants near ${activeLocation?.name || 'your sector'}. Open the Live Map & Radar to filter cuisines, ratings, and get turn-by-turn pin navigation.`,
        actionLabel: 'Open Nearby Radar',
        actionTarget: 'radar'
      };
    }

    if (q.includes('plan') || q.includes('trip') || q.includes('itinerary') || q.includes('day')) {
      return {
        text: 'You can drag and drop destinations, hotels, and restaurants across Day 1–4 in the Trip Planner with an automatic live budget calculator.',
        actionLabel: 'Go to Trip Planner',
        actionTarget: 'planner'
      };
    }

    const matchedCountry = DESTINATIONS.find(
      (d) => q.includes(d.country.toLowerCase()) || q.includes(d.city.toLowerCase())
    );
    if (matchedCountry) {
      const visa = matchedCountry.visaByPassport[citizenship] || matchedCountry.visaByPassport.IN;
      return {
        text: `${matchedCountry.country} (${matchedCountry.city}): ${visa.status} • Fee: ${visa.fee} • Best season: ${matchedCountry.bestSeason}. Flights start around ${formatMoney(matchedCountry.avgFlightINR, currency, rates)}.`,
        actionLabel: `View ${matchedCountry.country} in Explorer`,
        actionTarget: 'destinations'
      };
    }

    return {
      text: `I can check ${currentPassport.label} visa rules, compare flight & hotel fares, scan restaurants near ${activeLocation?.name || 'you'}, or build a day-by-day budget plan. Try asking about a country like Japan or Bali!`,
      actionLabel: 'Explore Destinations',
      actionTarget: 'destinations'
    };
  };

  const handleSend = (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: clean, time: now };
    const reply = generateSmartReply(clean);
    const agentMsg = {
      id: `a-${Date.now() + 1}`,
      sender: 'agent',
      text: reply.text,
      actionLabel: reply.actionLabel,
      actionTarget: reply.actionTarget,
      time: now
    };

    setMessages((prev) => [...prev, userMsg, agentMsg]);
    if (!textToSend) setInput('');
  };

  return (
    <div
      className={`sales-float-widget sales-float-widget--bottom-right ${
        hasAnimated ? 'sales-float-widget--active' : ''
      }`}
    >
      {/* Expanded Crisp White Chatbox */}
      {isOpen && (
        <div className="sales-float-widget__chatbox w-[330px] sm:w-[368px] mb-3 border border-slate-200/90 sales-float-widget--active">
          {/* Header */}
          <div className="bg-[#0B1120] text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="relative w-9 h-9 rounded-full bg-gradient-to-br from-[#00F5D4] to-[#0284C7] flex items-center justify-center text-[#05070F] font-bold text-xs">
                OT
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0B1120]" />
              </div>
              <div>
                <div className="text-sm font-semibold leading-tight flex items-center gap-1.5">
                  ORBITA Travel Desk
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00F5D4]" />
                </div>
                <div className="text-[11px] text-slate-300">
                  Live Advisor • {currentPassport.flag} {currentPassport.code} Passport
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close travel desk chat"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Body */}
          <div
            ref={scrollBodyRef}
            className="bg-slate-50 p-3.5 space-y-3 max-h-[290px] overflow-y-auto"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-[#0F172A] text-white rounded-br-sm'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.actionLabel && msg.actionTarget && (
                    <button
                      onClick={() => {
                        onNavigate(msg.actionTarget);
                        setIsOpen(false);
                      }}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:text-sky-900 underline underline-offset-2"
                    >
                      {msg.actionLabel}
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.time}</span>
              </div>
            ))}
          </div>

          {/* Quick Suggestion Chips */}
          <div className="bg-white px-3 pt-2 pb-1.5 border-t border-slate-100 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="bg-white p-2.5 border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about visas, flights, Japan..."
              className="flex-1 bg-slate-100 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="p-2 rounded-xl bg-[#0B1120] hover:bg-slate-800 text-white transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Mini Footer Shortcut Strip */}
          <div className="bg-slate-50 px-3 py-2 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
            <button
              onClick={() => {
                onNavigate('destinations');
                setIsOpen(false);
              }}
              className="flex items-center gap-1 hover:text-slate-800"
            >
              <Compass className="w-3 h-3" /> Visas
            </button>
            <button
              onClick={() => {
                onNavigate('radar');
                setIsOpen(false);
              }}
              className="flex items-center gap-1 hover:text-slate-800"
            >
              <MapPin className="w-3 h-3" /> Live Map
            </button>
            <button
              onClick={() => {
                onNavigate('booking');
                setIsOpen(false);
              }}
              className="flex items-center gap-1 hover:text-slate-800"
            >
              <Plane className="w-3 h-3" /> Book
            </button>
          </div>
        </div>
      )}

      {/* Floating Launcher Pill (mirrors .sales-agent-chat-bar toggle) */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Toggle ORBITA Travel Concierge"
        className="sales-agent-chat-bar flex items-center gap-2.5 px-4 py-3 rounded-full bg-white text-slate-900 shadow-[0_8px_28px_rgba(0,0,0,0.45)] border border-slate-200 hover:scale-[1.03] active:scale-[0.98] transition-all"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
        </span>
        <MessageSquare className="w-4 h-4 text-slate-900" />
        <span className="text-xs font-semibold tracking-tight">
          {isOpen ? 'Minimize Desk' : 'Travel Concierge'}
        </span>
      </button>
    </div>
  );
}
