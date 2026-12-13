import React from 'react';

const PROOF = {
  src: { label: 'src', hint: 'Public source code' },
  live: { label: 'live', hint: 'Running deployment you can open' },
  demo: { label: 'demo', hint: 'Video of it working' },
  lab: { label: 'lab', hint: 'Rebuilt in my homelab with my own configs and results' },
  cert: { label: 'cert', hint: 'Certificate or award' },
  writeup: { label: 'writeup', hint: 'Report or case study' },
  restricted: { label: 'restricted', hint: 'Original work is confidential; summary only' },
};

const base =
  'inline-flex items-center px-2 py-0.5 rounded border font-mono text-[11px] tracking-wide transition-colors';

const ProofBadge = ({ type, url }) => {
  const meta = PROOF[type];
  if (!meta) return null;

  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        title={meta.hint}
        className={`${base} border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500`}
      >
        [{meta.label}]<span aria-hidden="true" className="ml-1 text-[9px]">↗</span>
      </a>
    );
  }

  return (
    <span title={meta.hint} className={`${base} border-gray-700 text-gray-400 cursor-help`}>
      [{meta.label}]
    </span>
  );
};

export default ProofBadge;
