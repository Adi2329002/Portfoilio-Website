/**
 * Every project on the site. Components only display this list.
 *
 * pillars : ids from ./pillars.js (first one sets the card colour; empty = shown under "all" only)
 * proof   : { type, url? } where type is one of src | live | demo | lab | cert | writeup | restricted
 * status  : 'complete' | 'in-progress'
 * featured: shown before "show all" is clicked
 * year    : used for sorting only
 */
export const PROJECTS = [
  {
    slug: 'openstack-lab',
    title: 'Air-Gapped OpenStack Private Cloud',
    type: 'Private Cloud / IaC',
    summary:
      'Multi-node OpenStack deployed with kolla-ansible, running fully offline from a local package and container-image mirror. Being rebuilt in my homelab as a documented, reproducible reference.',
    pillars: ['cloud'],
    stack: ['OpenStack', 'kolla-ansible', 'Ansible', 'Proxmox', 'Air-Gapped'],
    proof: [{ type: 'lab' }],
    status: 'in-progress',
    featured: true,
    year: 2026,
  },
  {
    slug: 'self-hosted-platform',
    title: 'Self-Hosted Portfolio Platform',
    type: 'Infrastructure / DevOps',
    summary:
      'This website: a Proxmox LXC behind Cloudflare Tunnel, CI/CD on a self-hosted GitHub Actions runner, and a hardened, Dockerised contact API (Node.js, SQLite, Turnstile) replacing third-party email services.',
    pillars: ['cloud', 'security'],
    stack: ['Proxmox', 'Docker', 'GitHub Actions', 'Cloudflare Tunnel', 'Nginx', 'Node.js'],
    proof: [
      { type: 'live', url: 'https://www.adityaalok0088.com' },
      { type: 'src', url: 'https://github.com/Adi2329002/Portfoilio-Website' },
    ],
    status: 'complete',
    featured: true,
    year: 2026,
  },
  {
    slug: 'ml-kem-arm',
    title: 'ML-KEM on ARM',
    type: 'Post-Quantum Cryptography / Research',
    summary:
      'Research with a faculty member on optimising ML-KEM, the NIST post-quantum key-encapsulation standard, for ARM-based CPUs in Rust.',
    pillars: ['security'],
    stack: ['Rust', 'ML-KEM (FIPS 203)', 'ARM'],
    proof: [],
    status: 'complete',
    featured: true,
    year: 2026,
  },
  {
    slug: 'rust-packet-sniffer',
    title: 'Rust TCP Packet Sniffer',
    type: 'Systems / Security',
    summary:
      'A high-performance network packet sniffer built from scratch in Rust. Captures and logs TCP traffic for deep packet inspection and network security monitoring.',
    pillars: ['security'],
    stack: ['Rust', 'TCP/IP', 'libpcap', 'Networking'],
    proof: [{ type: 'src', url: 'https://github.com/Adi2329002/Rust-TCP-packet-Sniffer' }],
    status: 'complete',
    featured: true,
    year: 2025,
  },
  {
    slug: 'edge-ai-drone-detection',
    title: 'Edge-AI Drone Detection',
    type: 'Embedded ML / Computer Vision',
    summary:
      'YOLOv8n drone detector optimised for real-time inference on a Raspberry Pi 5. KIIT minor project, built as a team of four.',
    pillars: ['embedded', 'ml'],
    stack: ['YOLOv8', 'NCNN', 'Raspberry Pi 5', 'OpenCV', 'Python'],
    proof: [{ type: 'writeup', url: '/reports/edge-ai-drone-detection.pdf' }],
    status: 'complete',
    featured: true,
    year: 2026,
  },
  {
    slug: 'mining-deforestation-ews',
    title: 'Illegal Mining & Deforestation Early Warning',
    type: 'Geospatial ML / Pipeline',
    summary:
      'Satellite-imagery pipeline: cheap spectral pre-filtering at scale, then deep-learning change detection on candidate tiles, with alerting and a geospatial dashboard. KIIT major project, team of six.',
    pillars: ['ml'],
    stack: ['Python', 'Deep Learning', 'Change Detection', 'YOLO', 'Geospatial'],
    proof: [{ type: 'demo', url: 'https://youtu.be/IRkS2-XhTgQ' }],
    status: 'complete',
    featured: true,
    year: 2026,
  },
  {
    slug: 'bharatdocs',
    title: 'BharatDocs',
    type: 'Full-Stack Web App / AI',
    summary:
      'A cloud-first word processor for Indian languages: real-time multilingual translation, voice typing tuned for Indian accents, and AI-assisted summarisation.',
    pillars: ['ml'],
    stack: ['Next.js', 'Convex', 'Clerk Auth', 'Tailwind CSS'],
    proof: [
      { type: 'live', url: 'https://bharatdocs.org' },
      { type: 'demo', url: 'https://youtu.be/jARc4d-hYuM' },
      { type: 'src', url: 'https://github.com/Adi2329002/Indian_Word_Prossecor' },
    ],
    status: 'complete',
    featured: false,
    year: 2025,
  },
  {
    slug: 'search-and-rescue-bot',
    title: 'Search and Rescue Bot',
    type: 'Robotics / SIH 2024',
    summary:
      'Runner-up at Smart India Hackathon 2024 (Hardware Edition). A hardware search-and-rescue robot built to navigate hazardous environments during disaster recovery.',
    pillars: ['embedded'],
    stack: ['Robotics', 'Microcontrollers', 'IoT', 'Hardware Design'],
    proof: [{ type: 'cert' }],
    status: 'complete',
    featured: false,
    year: 2024,
  },
  {
    slug: 'health-insurance-cross-sell',
    title: 'Health Insurance Cross-Sell',
    type: 'Machine Learning / NUS',
    summary:
      'Built during the NUS Global Immersion Program. Led a team modelling customer data to predict cross-selling opportunities for health insurance.',
    pillars: ['ml'],
    stack: ['Python', 'Scikit-Learn', 'Pandas', 'Data Analytics'],
    proof: [{ type: 'cert' }],
    status: 'complete',
    featured: false,
    year: 2025,
  },
  {
    slug: 'ai-virtual-mouse',
    title: 'AI Virtual Mouse',
    type: 'Computer Vision',
    summary:
      'Real-time hand tracking and gesture recognition that controls the desktop entirely through a webcam feed.',
    pillars: ['ml'],
    stack: ['Python', 'MediaPipe', 'OpenCV', 'PyQt6'],
    proof: [{ type: 'src', url: 'https://github.com/Adi2329002/AI_Virtual_Mouse' }],
    status: 'complete',
    featured: false,
    year: 2025,
  },
  {
    slug: 'market-nash-equilibrium',
    title: 'Market Analysis & Nash Equilibrium',
    type: 'Game Theory / Data Analysis',
    summary:
      'Applies game theory and Nash equilibrium to market data to simulate competitive pricing strategies.',
    pillars: ['ml'],
    stack: ['Python', 'Pandas', 'Game Theory'],
    proof: [{ type: 'src', url: 'https://github.com/Adi2329002/Market-analysis-Nash-equilibrium-' }],
    status: 'complete',
    featured: false,
    year: 2025,
  },
  {
    slug: 'medlify',
    title: 'Medlify',
    type: 'Full-Stack Web App',
    summary:
      'Medicine marketplace: medicine search, pharmacy map, cart and orders on a PostgreSQL backend. KIIT major project, team of six.',
    pillars: [],
    stack: ['PostgreSQL', 'REST API', 'JavaScript'],
    proof: [{ type: 'src', url: 'https://github.com/Cenizas036/Medlify' }],
    status: 'complete',
    featured: false,
    year: 2026,
  },
];
