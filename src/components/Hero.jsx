import React from 'react';
import Terminal from './Terminal';
import { PILLARS } from '../data/pillars';
import { PROFILE } from '../data/profile';
import { setProjectFilter } from '../hooks/useProjectFilter';

const Hero = () => {
  return (
    <section id="home" className="min-h-[85vh] flex flex-col md:flex-row items-center justify-between max-w-[90%] 2xl:max-w-[1400px] mx-auto px-6 py-20 bg-transparent text-white">
      
      {/* LEFT SIDE: Visual Tags & Less Text */}
      <div className="flex-1 space-y-8 md:pr-12 z-10 w-full">
        
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <p className="text-emerald-400 font-mono text-xs uppercase tracking-widest">
              System.Status: Online
            </p>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 pb-2">
            Aditya Alok
          </h1>
          <h2 className="text-2xl md:text-3xl font-medium text-gray-400 font-mono mt-2">
            {PROFILE.title}_
          </h2>
        </div>

        {/* Four pillars, Cloud first. Each badge opens the projects list filtered to that pillar. */}
        <div className="flex flex-wrap gap-3">
          {PILLARS.map((pillar) => (
            <a
              key={pillar.id}
              href={`?filter=${pillar.id}#projects`}
              onClick={(e) => {
                e.preventDefault();
                setProjectFilter(pillar.id);
                document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`px-4 py-2 border font-mono text-sm transition-colors ${pillar.badge}`}
            >
              [ {pillar.label} ]
            </a>
          ))}
        </div>

        <p className="text-gray-500 font-mono text-sm max-w-lg border-l-2 border-gray-700 pl-4">
          &gt; {PROFILE.tagline}
        </p>

        <div className="flex flex-wrap gap-4 pt-4">
          <a 
            href="#contacts" 
            className="px-8 py-4 bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all duration-300 rounded-md font-mono text-sm shadow-[0_0_15px_rgba(16,185,129,0.15)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]"
          >
            init_contact()
          </a> 
          <a 
            href={PROFILE.resume} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="px-8 py-4 border border-gray-700 text-gray-300 hover:border-emerald-500 hover:text-emerald-400 transition-all duration-300 rounded-md font-mono text-sm bg-[#121212]/50 backdrop-blur-sm group"
          >
            view_resume<span className="text-emerald-500 group-hover:text-white transition-colors">.pdf</span>
          </a>
        </div>
      </div>

      {/* RIGHT SIDE: interactive terminal */}
      <div className="flex-1 w-full mt-16 md:mt-0 z-10 relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-600 to-blue-600 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200 pointer-events-none"></div>
        <div className="relative">
          <Terminal />
        </div>
      </div>

    </section>
  );
};

export default Hero;