import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Info, Sparkles } from 'lucide-react';

const SECTORS = [
  { id: 'hero', code: '00', name: 'ORBIT ENTRY' },
  { id: 'destinations', code: '01', name: 'VISA MATRIX' },
  { id: 'radar', code: '02', name: 'LIVE RADAR' },
  { id: 'booking', code: '03', name: 'FLIGHT DECK' },
  { id: 'planner', code: '04', name: 'ITINERARY' },
  { id: 'toolkit', code: '05', name: 'TELEMETRY' }
];

export default function OrbitalHUD({ scrollProgress, activeSection, onNavigate, toasts }) {
  const altitudeKm = Math.max(12, Math.round(420 * (1 - scrollProgress * 0.92)));

  return (
    <>
      {/* Top Cosmic Scroll Beam */}
      <div className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] bg-white/5 pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-[#00F5D4] via-[#7B2CBF] to-[#FF6D00] shadow-[0_0_14px_#00F5D4]"
          style={{ width: `${Math.min(100, Math.max(2, scrollProgress * 100))}%` }}
        />
      </div>

      {/* Right Side Orbital Sector Rail (Desktop) */}
      <aside className="fixed right-4 top-1/2 -translate-y-1/2 z-40 hidden 2xl:flex flex-col items-end gap-3">
        <div className="glass-panel rounded-xl px-2.5 py-1.5 text-[10px] font-mono tracking-widest text-[#00F5D4] border border-[#00F5D4]/25">
          ALT {altitudeKm} KM
        </div>
        <div className="flex flex-col gap-2 items-end">
          {SECTORS.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => onNavigate(sec.id)}
                className="group flex items-center gap-2 focus:outline-none"
              >
                <span
                  className={`text-[10px] font-mono tracking-wider transition-all ${
                    active
                      ? 'text-[#00F5D4] opacity-100 translate-x-0'
                      : 'text-slate-400 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0'
                  }`}
                >
                  {sec.code} // {sec.name}
                </span>
                <span
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active
                      ? 'w-7 bg-gradient-to-r from-[#00F5D4] to-[#7B2CBF] shadow-[0_0_12px_rgba(0,245,212,0.8)]'
                      : 'w-2.5 bg-white/20 group-hover:bg-white/60'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </aside>

      {/* Toast Stack (Anchored bottom-left so bottom-right TravelFloatWidget remains clear) */}
      <div className="fixed bottom-4 left-4 z-[70] flex flex-col gap-2.5 max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.94 }}
              className="pointer-events-auto glass-panel rounded-2xl px-4 py-3 border border-[#00F5D4]/35 flex items-start gap-3 shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#00F5D4] shrink-0 mt-0.5" />
              ) : toast.type === 'spark' ? (
                <Sparkles className="w-4 h-4 text-[#FF6D00] shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              )}
              <div className="text-xs text-slate-200 leading-relaxed">{toast.message}</div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
