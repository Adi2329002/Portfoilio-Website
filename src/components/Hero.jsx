import React, { useState, useEffect } from 'react';
import { PILLARS } from '../data/pillars';
import { setProjectFilter } from '../hooks/useProjectFilter';


// Boot sequence typed into the hero terminal
const BOOT_TEXT = `> system.boot()
> initializing core_modules...
  [██████████████████] 100%
> identity: infrastructure & systems engineer
> pillars: [cloud_infra, security, embedded_iot, ai_ml]
> homelab: proxmox online
> establishing secure connection...
> root@aditya:~# `;

const Hero = () => {
  const [text, setText] = useState('');
  
  useEffect(() => {
    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < BOOT_TEXT.length) {
        setText(BOOT_TEXT.substring(0, i + 1));
        i++;
      } else {
        clearInterval(typingInterval);
      }
    }, 25); // Faster typing speed for a snappier boot sequence
    return () => clearInterval(typingInterval);
  }, []);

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
            Infrastructure &amp; Systems Engineer_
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
          &gt; I build and secure the systems underneath: private clouds, homelab infrastructure, edge hardware and the ML that runs on them.
        </p>

        <div className="flex flex-wrap gap-4 pt-4">
          <a 
            href="#contacts" 
            className="px-8 py-4 bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all duration-300 rounded-md font-mono text-sm shadow-[0_0_15px_rgba(16,185,129,0.15)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]"
          >
            init_contact()
          </a> 
          <a 
            href="/resume.pdf" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="px-8 py-4 border border-gray-700 text-gray-300 hover:border-emerald-500 hover:text-emerald-400 transition-all duration-300 rounded-md font-mono text-sm bg-[#121212]/50 backdrop-blur-sm group"
          >
            view_resume<span className="text-emerald-500 group-hover:text-white transition-colors">.pdf</span>
          </a>
        </div>
      </div>

      {/* RIGHT SIDE: Taller, more dominant Terminal Window */}
      <div className="flex-1 w-full mt-16 md:mt-0 z-10 relative group">
        
        {/* Glowing backplate */}
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-600 to-blue-600 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>

        <div className="relative bg-[#050505] rounded-lg border border-gray-800 shadow-2xl overflow-hidden min-h-[420px] flex flex-col">
          
          {/* Terminal Header */}
          <div className="bg-[#111] px-4 py-3 border-b border-gray-800 flex items-center justify-between">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
            </div>
            <span className="text-xs font-mono text-gray-500">root@aditya-dev: ~</span>
            <div className="flex gap-1">
              <span className="w-1 h-3 bg-emerald-500 animate-pulse"></span>
              <span className="w-1 h-3 bg-emerald-500 animate-pulse delay-75"></span>
              <span className="w-1 h-3 bg-emerald-500 animate-pulse delay-150"></span>
            </div>
          </div>
          
          {/* Terminal Body */}
          <div className="p-6 font-mono text-sm md:text-base text-emerald-400 flex-grow whitespace-pre-wrap relative leading-relaxed">
            
            {/* Fake CRT Scanline Effect Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] pointer-events-none"></div>

            <div className="relative z-10">
              {text}
              <span className="animate-pulse inline-block w-2.5 h-5 bg-emerald-500 ml-1 align-middle shadow-[0_0_8px_#10b981]"></span>
            </div>

          </div>
        </div>
      </div>

    </section>
  );
};

export default Hero;