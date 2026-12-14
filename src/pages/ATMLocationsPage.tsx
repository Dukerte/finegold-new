import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { Header } from '../components/layout/Header';

// ─── DATA — add more locations here as you expand ─────────────────────────────
// mapSrc / mapsLink are built from lat,lng so a new location only needs coords.
const embed = (lat: number, lng: number) =>
  `https://www.google.com/maps?q=${lat},${lng}&hl=mn&z=17&output=embed`;
const link = (lat: number, lng: number) =>
  `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

const ATM_LOCATIONS = [
  {
    id: 1,
    type: 'kiosk',
    typeLabel: 'FGN Алтны киоск',
    name: 'Хан-Уул Emart салбар',
    address: 'УБ хот, Хан-Уул дүүрэг, Emart салбар, 1 давхар',
    hours: 'Emart-ын ажиллах цагийн дагуу',
    hoursWeekend: 'Даваа–Ням: Emart-ын хуваарийн дагуу',
    phone: '7799-9999',
    available: true,
    services: ['Алт худалдан авах', 'Апп дахь алтаа биетээр авах', 'Ханшийн мэдээлэл'],
    mapSrc: embed(47.88906, 106.90585),
    mapsLink: link(47.88906, 106.90585),
  },
  {
    // Opened 2026-11-15. Coordinates are the Google Maps place pin for
    // Улсын Их Дэлгүүр, not the viewport centre.
    id: 5,
    type: 'kiosk',
    typeLabel: 'FGN Алтны киоск',
    name: 'Улсын Их Дэлгүүр салбар',
    address: 'УБ хот, Чингэлтэй дүүрэг, Улсын Их Дэлгүүр',
    hours: 'УИД-ийн ажиллах цагийн дагуу',
    hoursWeekend: 'Даваа–Ням: УИД-ийн хуваарийн дагуу',
    phone: '7799-9999',
    available: true,
    services: ['Алт худалдан авах', 'Апп дахь алтаа биетээр авах', 'Ханшийн мэдээлэл'],
    mapSrc: embed(47.9167931, 106.9063038),
    mapsLink: link(47.9167931, 106.9063038),
  },
  {
    id: 2,
    type: 'branch',
    typeLabel: 'FGN Салбар',
    name: 'Салбар 1 — Централ Тауэр',
    address: 'УБ хот, Централ Тауэр, 6 давхар, 606 тоот',
    hours: 'Даваа–Баасан: 09:00–16:00',
    hoursWeekend: 'Бямба–Ням: Амарна',
    phone: '7799-9999',
    available: true,
    services: ['Алт худалдан авах', 'Алт зарах', 'Зөвлөгөө авах'],
    mapSrc: embed(47.918018537606386, 106.92006411520828),
    mapsLink: link(47.918018537606386, 106.92006411520828),
  },
  {
    id: 3,
    type: 'branch',
    typeLabel: 'FGN Салбар',
    name: 'Салбар 2 — Parko Riveria',
    address: 'УБ хот, Parko Riveria хотхон, 1 давхар, 107 тоот',
    hours: 'Даваа–Баасан: 09:00–16:00',
    hoursWeekend: 'Бямба–Ням: Амарна',
    phone: '7799-9999',
    available: true,
    services: ['Алт худалдан авах', 'Алт зарах', 'Зөвлөгөө авах'],
    mapSrc: embed(47.90452943065717, 106.90296301252836),
    mapsLink: link(47.90452943065717, 106.90296301252836),
  },
  {
    id: 4,
    type: 'office',
    typeLabel: 'FGN Төв оффис',
    name: 'Хоймор оффис',
    address: 'УБ хот, СБД, Хоймор оффис, 14 давхар, 1406 тоот',
    hours: 'Даваа–Баасан: 09:00–17:30',
    hoursWeekend: 'Бямба–Ням: Амарна',
    phone: '7799-9999',
    available: true,
    services: ['Байгууллагын үйлчилгээ', 'Хамтын ажиллагаа', 'Зөвлөгөө авах'],
    mapSrc: embed(47.932338243718505, 106.9131853955673),
    mapsLink: link(47.932338243718505, 106.9131853955673),
  },
];

const FILTERS = ['Бүгд', 'FGN Алтны киоск', 'FGN Салбар', 'FGN Төв оффис'];

// Branches and the head office carry the same range, so it is defined once.
const FULL_RANGE = [
  { label: 'Шинэ жилийн Executive бэлгийн багц', href: '/executive' },
  { label: 'Шинэ жилийн Holiday бэлгийн багц', href: '/holiday' },
  { label: 'Мөнгөн мод загварын алтан гулдмай — 1, 2.5, 5, 10, 20 гр, 1 унц, 50, 100 гр' },
];

const PRODUCTS_BY_TYPE: Record<string, { label: string; href?: string }[]> = {
  kiosk: [
    { label: '0.5 гр Holiday бэлгийн багц', href: '/holiday' },
    { label: 'Алтан гулдмай — 1, 2.5, 5, 10, 20 гр' },
  ],
  branch: FULL_RANGE,
  office: FULL_RANGE,
};

// One accent per location type. Gold stays with the kiosks — the flagship
// product — and the other two take desaturated tones that read as distinct
// without competing with the brand colour.
const TYPE_THEME: Record<string, { accent: string; tint: string }> = {
  kiosk: { accent: '#E2B56D', tint: 'rgba(226,181,109,0.12)' },
  branch: { accent: '#8FC7A8', tint: 'rgba(143,199,168,0.12)' },
  office: { accent: '#8FA5C7', tint: 'rgba(143,165,199,0.12)' },
};

const IconKiosk = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="2" width="14" height="15" rx="2" /><path d="M9 21h6M12 17v4" />
  </svg>
);
const IconStore = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M4 9h16" /><path d="M9 20v-6h6v6" />
  </svg>
);
const IconBuilding = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="3" width="14" height="18" rx="1.5" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" />
  </svg>
);
const TYPE_ICON: Record<string, React.FC> = {
  kiosk: IconKiosk,
  branch: IconStore,
  office: IconBuilding,
};

// ─── ICONS ────────────────────────────────────────────────────────────────────
const IconPin = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
);
const IconClock = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
  </svg>
);
const IconPhone = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.63A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/>
  </svg>
);
const IconExternal = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
  </svg>
);

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export const ATMLocationsPage = () => {
  const [selectedId, setSelectedId] = useState<number>(1);
  const [filter, setFilter] = useState('Бүгд');

  const filtered = ATM_LOCATIONS.filter(l =>
    filter === 'Бүгд' || l.typeLabel === filter
  );

  const selectedLoc = ATM_LOCATIONS.find(l => l.id === selectedId) ?? ATM_LOCATIONS[0];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">

      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <Header solid />

      {/* ── HERO STRIP ─────────────────────────────────────────────────────── */}
      <div className="pt-[72px] border-b border-white/[0.06]">
        <div className="relative overflow-hidden px-6 lg:px-8 py-8">
          <div className="absolute right-0 top-0 w-[500px] h-[160px] bg-[#E2B56D]/6 blur-[120px] rounded-full pointer-events-none" />
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            {/* Left: title */}
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <div className="h-px w-6 bg-[#E2B56D]" />
                <span className="text-[#E2B56D] text-xs font-medium tracking-widest uppercase">FGN сүлжээ</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
                Салбар, байршил
              </h1>
            </div>
            {/* Right: stats + tagline */}
            <div className="flex flex-col items-start sm:items-end gap-1">
              <p className="text-white/40 text-xs italic">Сүлжээ тасралтгүй өргөжиж байна</p>
              <div className="flex gap-5">
                {[
                  { label: 'Нийт байршил', value: `${ATM_LOCATIONS.filter(l => l.available).length}` },
                  { label: 'Алтны киоск', value: `${ATM_LOCATIONS.filter(l => l.type === 'kiosk' && l.available).length}` },
                  { label: 'Салбар', value: `${ATM_LOCATIONS.filter(l => l.type === 'branch' && l.available).length}` },
                  { label: 'Удахгүй нэмэгдэж буй', value: '5+' },
                ].map((s, i) => (
                  <div key={i} className="text-right">
                    <p className="text-base font-bold text-[#E2B56D] leading-none">{s.value}</p>
                    <p className="text-white/35 text-xs mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="max-w-7xl mx-auto mt-6 flex flex-wrap gap-2">
            {FILTERS.map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  filter === f
                    ? 'bg-[#E2B56D] text-black'
                    : 'border border-white/15 text-white/50 hover:text-white hover:border-white/30'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── MAP + SIDEBAR ───────────────────────────────────────────────────── */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-6 lg:px-8 py-6">
        <div className="grid lg:grid-cols-[300px_1fr] gap-5 h-full">

          {/* SIDEBAR */}
          <div className="flex flex-col gap-3">
            {filtered.length > 0 ? filtered.map(loc => {
              const theme = TYPE_THEME[loc.type] ?? TYPE_THEME.kiosk;
              const TypeIcon = TYPE_ICON[loc.type] ?? IconKiosk;
              const products = PRODUCTS_BY_TYPE[loc.type] ?? [];
              const isSelected = selectedId === loc.id;
              return (
              <motion.button
                key={loc.id}
                onClick={() => setSelectedId(loc.id)}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className={`text-left rounded-2xl border p-4 transition-all duration-200 ${
                  isSelected ? 'bg-white/[0.04]' : 'border-white/8 bg-white/[0.02] hover:border-white/15'
                }`}
                style={isSelected ? { borderColor: `${theme.accent}80` } : undefined}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-md shrink-0"
                    style={{ background: theme.tint, color: theme.accent }}
                  >
                    <TypeIcon />
                  </span>
                  <span className="text-xs font-medium tracking-wide" style={{ color: theme.accent }}>
                    {loc.typeLabel}
                  </span>
                </span>
                <p className="text-white text-sm font-semibold mt-1">{loc.name}</p>
                <div className="flex items-start gap-1.5 mt-2 text-white/45 text-xs">
                  <span className="mt-0.5 shrink-0" style={{ color: `${theme.accent}b3` }}><IconPin /></span>
                  {loc.address}
                </div>
                <div className="flex items-center gap-1.5 mt-1.5 text-white/45 text-xs">
                  <span className="shrink-0" style={{ color: `${theme.accent}b3` }}><IconClock /></span>
                  {loc.hours}
                </div>
                <div className="flex items-center gap-1.5 mt-1.5 text-white/45 text-xs">
                  <span className="shrink-0" style={{ color: `${theme.accent}b3` }}><IconPhone /></span>
                  {loc.phone}
                </div>

                {/* Stock list opens on the selected card only: showing it on all
                    five at once would make the sidebar unscannable. */}
                {isSelected && products.length > 0 && (
                  <div className="mt-3 border-t border-white/8 pt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/30">
                      Боломжтой бүтээгдэхүүн
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {products.map(p => (
                        <li key={p.label} className="flex items-start gap-1.5 text-xs leading-snug text-white/55">
                          <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full" style={{ background: theme.accent }} />
                          {p.href ? (
                            <a
                              href={p.href}
                              onClick={e => e.stopPropagation()}
                              className="underline decoration-white/20 underline-offset-2 transition-colors hover:text-white"
                            >
                              {p.label}
                            </a>
                          ) : p.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center gap-1.5 mt-3">
                  <span className={`w-1.5 h-1.5 rounded-full ${loc.available ? 'bg-green-400' : 'bg-white/20'}`} />
                  <span className="text-xs text-white/40">{loc.available ? 'Нээлттэй' : 'Удахгүй'}</span>
                </div>
              </motion.button>
              );
            }) : (
              <div className="text-white/25 text-sm text-center py-10">Энэ ангилалд байршил алга</div>
            )}

            {/* Coming soon */}
            <div className="rounded-2xl border border-dashed border-white/8 p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center shrink-0">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-white/25"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </div>
              <div>
                <p className="text-white/40 text-xs font-medium">Удахгүй нэмэгдэх</p>
                <p className="text-white/20 text-xs">Шинэ байршлууд</p>
              </div>
            </div>
          </div>

          {/* MAP */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative rounded-2xl overflow-hidden border border-white/8 min-h-[480px] lg:min-h-0 bg-white/[0.02]"
            >
              <iframe
                src={selectedLoc.mapSrc}
                width="100%"
                height="100%"
                style={{
                  border: 0,
                  minHeight: 480,
                  filter: 'invert(90%) hue-rotate(180deg) brightness(0.85) saturate(0.85)',
                }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="ATM Location Map"
              />
              {/* Info bar */}
              <div className="absolute bottom-4 left-4 right-4">
                <div className="rounded-xl border border-white/10 bg-black/85 backdrop-blur-sm p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[#E2B56D] text-xs font-medium">{selectedLoc.typeLabel}</p>
                    <p className="text-white font-semibold text-sm mt-0.5">{selectedLoc.name}</p>
                    <p className="text-white/45 text-xs mt-0.5">{selectedLoc.hours}</p>
                  </div>
                  <a
                    href={selectedLoc.mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-black transition-opacity hover:opacity-85"
                    style={{ background: 'linear-gradient(135deg, #E0B165, #FFD700, #E0B165)' }}
                  >
                    <IconExternal />
                    Google Maps
                  </a>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

        </div>
      </div>

      {/* ── FOOTER ─────────────────────────────────────────────────────────── */}
      <div className="border-t border-white/[0.05] px-6 py-4 mt-2">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-white/20 text-xs">© {new Date().getFullYear()} Fine Gold Nation ХХК</p>
          <p className="text-white/20 text-xs">
            Шинэ байршил:{' '}
            <a href="mailto:info@finegold.mn" className="text-[#E2B56D]/50 hover:text-[#E2B56D] transition-colors">
              info@finegold.mn
            </a>
          </p>
        </div>
      </div>

    </div>
  );
};
