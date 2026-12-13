import React, { useMemo, useState } from 'react';
import ProjectCard from './ProjectCard';
import { PROJECTS } from '../data/projects';
import { PILLARS, PILLAR_ORDER } from '../data/pillars';
import { useProjectFilter } from '../hooks/useProjectFilter';

const pillarRank = (project) =>
  project.pillars.length ? PILLAR_ORDER[project.pillars[0]] : PILLARS.length;

// Featured first, then cloud → security → embedded → ml, then newest first.
const SORTED = [...PROJECTS].sort(
  (a, b) =>
    Number(b.featured) - Number(a.featured) ||
    pillarRank(a) - pillarRank(b) ||
    b.year - a.year,
);

const COUNTS = Object.fromEntries(
  PILLARS.map((p) => [p.id, PROJECTS.filter((proj) => proj.pillars.includes(p.id)).length]),
);

const Project = () => {
  const [filter, setFilter] = useProjectFilter();
  const [showAll, setShowAll] = useState(false);

  const matching = useMemo(
    () => (filter === 'all' ? SORTED : SORTED.filter((p) => p.pillars.includes(filter))),
    [filter],
  );

  // Only the unfiltered view is trimmed to featured projects.
  const visible = filter === 'all' && !showAll ? matching.filter((p) => p.featured) : matching;
  const hiddenCount = matching.length - visible.length;

  const filterButton = (id, label, count, activeClass) => {
    const isActive = filter === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => setFilter(id)}
        aria-pressed={isActive}
        className={`px-3 py-1.5 rounded border font-mono text-xs uppercase tracking-wider transition-colors ${
          isActive ? activeClass : 'border-gray-800 text-gray-500 hover:text-gray-300 hover:border-gray-600'
        }`}
      >
        {label} <span className="opacity-60">({count})</span>
      </button>
    );
  };

  return (
    <section id="projects" className="max-w-[90%] 2xl:max-w-[1400px] mx-auto px-6 py-20 border-t border-gray-800/50 scroll-mt-20">
      <div className="mb-10">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-100 flex items-center gap-3 tracking-tight">
          <span className="text-emerald-500 font-mono text-2xl">&gt;</span> ls -la ./projects
        </h2>
        <p className="text-gray-500 font-mono text-sm mt-3 ml-8">
          drwxr-xr-x  aditya  admin  Deployed Systems &amp; Architecture
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="Filter projects by area">
        {filterButton('all', 'all', PROJECTS.length, 'border-gray-300 bg-white/10 text-gray-100')}
        {PILLARS.map((p) => filterButton(p.id, p.id, COUNTS[p.id], p.active))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {visible.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>

      {filter === 'all' && (hiddenCount > 0 || showAll) && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="px-6 py-3 border border-gray-700 text-gray-300 hover:border-emerald-500 hover:text-emerald-400 rounded-md font-mono text-sm transition-colors"
          >
            {showAll ? 'show --featured' : `show --all (+${hiddenCount})`}
          </button>
        </div>
      )}
    </section>
  );
};

export default Project;
