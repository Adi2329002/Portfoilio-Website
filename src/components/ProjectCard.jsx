import React from 'react';
import ProofBadge from './ProofBadge';
import { PILLAR_BY_ID } from '../data/pillars';

const ProjectCard = ({ project }) => {
  const primary = PILLAR_BY_ID[project.pillars[0]];
  const stripe = primary ? primary.stripe : 'via-gray-500';
  const accent = primary ? primary.text : 'text-gray-400';

  return (
    <article className="bg-[#050505] p-7 rounded-lg border border-gray-800 hover:border-gray-600 transition-all duration-300 group flex flex-col h-full relative overflow-hidden shadow-lg">
      <div className={`absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent ${stripe} to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500`} />

      <div className="flex items-start justify-between gap-4 mb-4">
        <p className={`${accent} font-mono text-xs tracking-widest uppercase`}>[{project.type}]</p>
        {project.status === 'in-progress' && (
          <span className="shrink-0 px-2 py-0.5 rounded border border-yellow-500/40 bg-yellow-500/5 text-yellow-400 font-mono text-[10px] uppercase tracking-wider">
            in_progress
          </span>
        )}
      </div>

      <h3 className="text-2xl font-bold text-gray-100 mb-3">{project.title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed mb-6 flex-grow">{project.summary}</p>

      <div className="flex flex-wrap gap-2 mb-5">
        {project.stack.map((tech) => (
          <span key={tech} className="px-2.5 py-1 bg-[#111] border border-gray-800 text-gray-400 text-[11px] font-mono rounded">
            {tech}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-gray-900">
        <span className="text-gray-600 font-mono text-[11px] mr-1">proof:</span>
        {project.proof.length > 0 ? (
          project.proof.map((p) => <ProofBadge key={p.type} type={p.type} url={p.url} />)
        ) : (
          <span className="text-gray-600 font-mono text-[11px]">coming_soon</span>
        )}
      </div>
    </article>
  );
};

export default ProjectCard;
