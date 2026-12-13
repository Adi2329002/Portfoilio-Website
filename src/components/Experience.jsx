import React from 'react';
import { EXPERIENCE } from '../data/experience';

// Short, stable "commit hash" from the entry id, for the git-log look.
const shortHash = (id) => {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h.toString(16).padStart(7, '0').slice(0, 7);
};

const Experience = () => (
  <section id="experience" className="max-w-[90%] 2xl:max-w-[1400px] mx-auto px-6 py-20 border-t border-gray-800/50 scroll-mt-20">
    <div className="mb-12">
      <h2 className="text-3xl md:text-4xl font-bold text-gray-100 flex items-center gap-3 tracking-tight">
        <span className="text-emerald-500 font-mono text-2xl">&gt;</span> git log --experience
      </h2>
      <p className="text-gray-500 font-mono text-sm mt-3 ml-8">Showing {EXPERIENCE.length} commits on branch career</p>
    </div>

    <ol className="relative border-l border-gray-800 ml-3 space-y-10">
      {EXPERIENCE.map((item) => (
        <li key={item.id} className="ml-8 relative">
          <span
            className={`absolute -left-[41px] top-1.5 w-4 h-4 rounded-full border-2 ${
              item.current ? 'bg-emerald-500 border-emerald-300 shadow-[0_0_10px_#10b981]' : 'bg-[#050505] border-gray-600'
            }`}
            aria-hidden="true"
          />

          <div className="font-mono text-xs mb-2 flex flex-wrap items-center gap-2">
            <span className="text-yellow-500/80">commit {shortHash(item.id)}</span>
            {item.current && <span className="text-emerald-400">(HEAD -&gt; current)</span>}
            <span className="text-gray-500">· {item.period}</span>
          </div>

          <div className="bg-[#050505] p-6 rounded-lg border border-gray-800 hover:border-gray-700 transition-colors">
            <h3 className="text-xl font-bold text-gray-100">{item.role}</h3>
            <p className="text-emerald-400 font-mono text-sm mt-1 mb-3">@ {item.org}</p>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">{item.summary}</p>
            <div className="flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <span key={tag} className="px-2.5 py-1 bg-[#111] border border-gray-800 text-gray-400 text-[11px] font-mono rounded">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </li>
      ))}
    </ol>
  </section>
);

export default Experience;
