import React from 'react';

const SkillBar = () => {
  // Same four pillars, same order and colours as the hero badges.
  const skills = [
    {
      category: "Cloud & Infrastructure",
      accent: "text-emerald-400",
      items: ["OpenStack (kolla-ansible)", "Proxmox VE", "Docker", "Linux Administration", "Nginx", "Cloudflare Tunnel", "GitHub Actions CI/CD", "TrueNAS", "AWS"]
    },
    {
      category: "Security",
      accent: "text-red-400",
      items: ["Packet Analysis (libpcap)", "Post-Quantum Crypto (ML-KEM)", "Air-Gapped Deployments"]
    },
    {
      category: "Embedded & IoT",
      accent: "text-blue-400",
      items: ["ESP32", "Raspberry Pi", "Arduino", "Embedded C++", "Edge AI Deployment"]
    },
    {
      category: "AI / ML",
      accent: "text-purple-400",
      items: ["Scikit-Learn", "Pandas", "YOLOv8", "OpenCV", "MediaPipe"]
    }
  ];

  const languages = ["Rust", "C/C++", "Python", "Bash", "JavaScript", "Java"];

  return (
    <section id="skills" className="max-w-[90%] 2xl:max-w-[1400px] mx-auto px-6 py-20 border-t border-gray-800/50">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-8">
        <div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-100 flex items-center gap-3 tracking-tight">
            <span className="text-emerald-500 font-mono text-2xl">&gt;</span> sudo apt install skills
          </h2>
          <p className="text-gray-500 font-mono text-sm mt-3 ml-8">
            Scanning local repositories... Found 4 core modules.
          </p>
        </div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {skills.map((group, index) => (
          <div key={index} className="bg-[#050505] p-6 rounded-lg border border-gray-800 hover:border-emerald-500/40 transition-all duration-500 group relative">
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-[10px] font-mono text-emerald-500/50">MOD_0{index + 1}</span>
            </div>

            <h3 className={`${group.accent} font-mono text-xs mb-6 uppercase tracking-[0.2em] border-b border-gray-800 pb-2`}>
              {group.category}
            </h3>
            
            <div className="flex flex-wrap gap-2">
              {group.items.map((skill, i) => (
                <span key={i} className="px-3 py-1 bg-[#111] border border-gray-800 text-gray-400 text-[11px] font-mono rounded hover:text-emerald-400 hover:border-emerald-500/30 transition-colors cursor-default">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-[#050505] p-6 rounded-lg border border-gray-800 hover:border-emerald-500/40 transition-all duration-500">
        <h3 className="text-gray-300 font-mono text-xs mb-5 uppercase tracking-[0.2em] border-b border-gray-800 pb-2">
          <span className="text-emerald-500">$</span> languages --list
        </h3>
        <div className="flex flex-wrap gap-3">
          {languages.map((lang) => (
            <span key={lang} className="px-4 py-2 bg-[#111] border border-gray-700 text-gray-200 text-sm md:text-base font-mono rounded hover:text-emerald-400 hover:border-emerald-500/40 transition-colors cursor-default">
              {lang}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillBar;