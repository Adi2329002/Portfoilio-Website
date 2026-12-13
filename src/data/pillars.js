// The four pillars, in display order. Every colour class is written out in
// full so Tailwind can find it when it scans the source files.
export const PILLARS = [
  {
    id: 'cloud',
    label: 'CLOUD_INFRA',
    text: 'text-emerald-400',
    badge: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.15)]',
    active: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
    stripe: 'via-emerald-500',
  },
  {
    id: 'security',
    label: 'SECURITY',
    text: 'text-red-400',
    badge: 'border-red-500/30 bg-red-500/5 text-red-400 hover:bg-red-500/15',
    active: 'border-red-500 bg-red-500/15 text-red-300',
    stripe: 'via-red-500',
  },
  {
    id: 'embedded',
    label: 'EMBEDDED_IoT',
    text: 'text-blue-400',
    badge: 'border-blue-500/30 bg-blue-500/5 text-blue-400 hover:bg-blue-500/15',
    active: 'border-blue-500 bg-blue-500/15 text-blue-300',
    stripe: 'via-blue-500',
  },
  {
    id: 'ml',
    label: 'AI/ML',
    text: 'text-purple-400',
    badge: 'border-purple-500/30 bg-purple-500/5 text-purple-400 hover:bg-purple-500/15',
    active: 'border-purple-500 bg-purple-500/15 text-purple-300',
    stripe: 'via-purple-500',
  },
];

export const PILLAR_BY_ID = Object.fromEntries(PILLARS.map((p) => [p.id, p]));
export const PILLAR_ORDER = Object.fromEntries(PILLARS.map((p, i) => [p.id, i]));
