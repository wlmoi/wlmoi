import type { Capability, Credential, CredlyBadge, Experience, Project, Recognition } from '../types/portfolio'

export const person = {
  name: 'William Anthony',
  role: 'Electrical and Electronics Engineering Student',
  location: 'Bandung, Indonesia',
  institution: 'Institut Teknologi Bandung',
  graduation: '2027',
  gpa: '3.70 of 4.00',
  graduationDate: 'August 2027 (expected)',
  headline: 'Engineering intelligence from RTL to real-world systems.',
  alternateHeadline: 'From silicon logic to intelligent systems.',
  supporting:
    'William Anthony designs and verifies digital systems across ASIC, FPGA, embedded platforms, signal processing, and Edge AI. His work connects low-level hardware architecture with practical, measurable engineering outcomes.',
  email: 'willomooi@gmail.com',
  linkedin: 'https://www.linkedin.com/in/wlmoi/',
  github: 'https://github.com/wlmoi',
  githubRepository: 'https://github.com/wlmoi/wlmoi',
  instagram: 'https://www.instagram.com/wlmoi/',
  portfolio: 'https://wlmoi.vercel.app/',
  resumeUrl: '/resume',
  paperUrl: '/1571326725_An%20Area-Optimized%208-bit%20Deep%20Learning%20Accelerator%20for%20GAN%20Image%20Generation%20on%20GF180MCU.pdf.pdf',
} as const

export const education = {
  degree: 'Bachelor of Engineering in Electrical and Electronics Engineering',
  institution: 'Institut Teknologi Bandung',
  dates: 'July 2023 – August 2027 (expected)',
  location: 'Bandung, Indonesia',
  gpa: '3.70 of 4.00',
  coursework: ['VLSI System Design', 'VLSI Digital Systems', 'Computer Architecture', 'Digital Systems', 'Digital IC Analysis and Design', 'Analog Mixed-Signal Electronic Design', 'Communication Systems', 'Electronics'],
  focus: ['Design Validation and Verification', 'FPGA and ASIC Architecture', 'Information Technology', 'Software Development', 'Artificial Intelligence and Machine Learning', 'Data Engineering', 'Data Analysis'],
} as const

export const credlyBadges: CredlyBadge[] = [
  {
    id: 'amd-rocm-certified-associate',
    title: 'AMD ROCm™ Certified Associate',
    issuer: 'AMD AI Academy',
    issuerGroup: 'AMD',
    category: 'AI & GPU Compute',
    badgeImage: '/badges/amd-rocm-certified-associate.png',
    badgeAlt: 'AMD ROCm Certified Associate digital badge',
    date: 'December 2, 2026',
    expiry: 'Valid through December 2, 2028',
    credentialId: '505fb2ed-c108-4b48-8ebe-afd698a66fcf',
    platform: 'Credly',
    credlyReferenceUrl: 'https://www.credly.com/',
    certificateHref: '/evidence/amd-rocm-certified-associate.pdf',
    certificatePreview: '/evidence/amd-rocm-certified-associate.jpg',
    summary: 'Industry-recognized developer certification for AI and high-performance computing workloads on the AMD ROCm open software stack.',
    howEarned: 'Earned via Credly after completing the five-module AMD AI Academy curriculum covering ROCm architecture, AMD Instinct GPUs, PyTorch and vLLM frameworks, HIP programming and CUDA porting, and performance profiling, followed by passing the certification exam.',
    skills: ['AMD ROCm', 'GPU Architecture', 'HIP Programming', 'AI & HPC Workloads', 'Performance Profiling'],
  },
  {
    id: 'github-copilot-pro-badge',
    title: 'GitHub Copilot Pro Badge (Proficient)',
    issuer: 'Microsoft & GitHub',
    issuerGroup: 'Microsoft & GitHub',
    category: 'AI Developer Tools',
    badgeImage: '/badges/github-copilot-pro-badge.png',
    badgeAlt: 'GitHub Copilot Pro Badge Proficient digital badge',
    date: '2026',
    platform: 'Credly',
    credlyReferenceUrl: 'https://www.credly.com/',
    summary: 'Verified Proficient tier credential recognizing real-world AI-assisted software engineering workflows with GitHub Copilot.',
    howEarned: 'Earned via Credly under Microsoft’s Pro Badge credential program, which objectively evaluates consistent real-world GitHub Copilot usage patterns across IDEs, command-line workflows, and GitHub repositories rather than a static quiz.',
    skills: ['GitHub Copilot', 'AI-Assisted Development', 'IDE & CLI Workflows', 'Code Generation', 'Prompt Engineering'],
  },
  {
    id: 'mongodb-vector-search-fundamentals',
    title: 'Vector Search Fundamentals',
    issuer: 'MongoDB University',
    issuerGroup: 'MongoDB',
    category: 'Data & Vector Search',
    badgeImage: '/badges/mongodb-vector-search-fundamentals.png',
    badgeAlt: 'MongoDB Skill Vector Search Fundamentals digital badge',
    date: '2026',
    platform: 'Credly',
    credlyReferenceUrl: 'https://www.credly.com/',
    summary: 'MongoDB skill badge focused on building semantic search and AI retrieval pipelines with MongoDB Atlas Vector Search.',
    howEarned: 'Earned via Credly by completing the MongoDB University Vector Search Fundamentals learning path and passing the hands-on skill check covering vector embeddings, indexing, and semantic retrieval strategies.',
    skills: ['Vector Search', 'Embeddings', 'Semantic Retrieval', 'MongoDB Atlas', 'RAG Foundations'],
  },
  {
    id: 'mongodb-overview',
    title: 'MongoDB Overview',
    issuer: 'MongoDB University',
    issuerGroup: 'MongoDB',
    category: 'Data & Vector Search',
    badgeImage: '/badges/mongodb-overview.png',
    badgeAlt: 'MongoDB Skill MongoDB Overview digital badge',
    date: '2026',
    platform: 'Credly',
    credlyReferenceUrl: 'https://www.credly.com/',
    summary: 'Foundational MongoDB skill badge covering the document data model, flexible schema design, and distributed database fundamentals.',
    howEarned: 'Earned via Credly upon completing MongoDB University’s MongoDB Overview course and passing the skill check validating document database architecture and semi-structured data modeling.',
    skills: ['MongoDB', 'Document Model', 'Schema Design', 'NoSQL Databases', 'Distributed Systems'],
  },
  {
    id: 'ibm-cybersecurity-fundamentals',
    title: 'Cybersecurity Fundamentals',
    issuer: 'IBM SkillsBuild',
    issuerGroup: 'IBM',
    category: 'Security',
    badgeImage: '/badges/ibm-cybersecurity-fundamentals.png',
    badgeAlt: 'IBM SkillsBuild Cybersecurity Fundamentals digital badge',
    date: '2026',
    platform: 'Credly',
    credlyReferenceUrl: 'https://www.credly.com/',
    summary: 'Foundational security credential covering modern threat landscapes, network defense concepts, cryptography, and data privacy.',
    howEarned: 'Earned via Credly after completing the IBM SkillsBuild Cybersecurity Fundamentals learning path and passing the end-of-course assessment with a qualifying score of 80 percent or higher.',
    skills: ['Cybersecurity Fundamentals', 'Threat Analysis', 'Security Principles', 'Data Privacy', 'Incident Response'],
  },
]

export const credentials: Credential[] = [
  { title: 'AMD ROCm™ Certified Associate', issuer: 'AMD AI Academy (Credly)', date: 'December 2, 2026', expiry: 'Valid through December 2, 2028', credentialId: '505fb2ed-c108-4b48-8ebe-afd698a66fcf', category: 'Engineering', href: '/evidence/amd-rocm-certified-associate.pdf', badgeImage: '/badges/amd-rocm-certified-associate.png', platform: 'Credly' },
  { title: 'GitHub Copilot Pro Badge (Proficient)', issuer: 'Microsoft & GitHub (Credly)', date: '2026', category: 'Software & data', badgeImage: '/badges/github-copilot-pro-badge.png', platform: 'Credly' },
  { title: 'Vector Search Fundamentals', issuer: 'MongoDB University (Credly)', date: '2026', category: 'Software & data', badgeImage: '/badges/mongodb-vector-search-fundamentals.png', platform: 'Credly' },
  { title: 'MongoDB Overview', issuer: 'MongoDB University (Credly)', date: '2026', category: 'Software & data', badgeImage: '/badges/mongodb-overview.png', platform: 'Credly' },
  { title: 'Cybersecurity Fundamentals', issuer: 'IBM SkillsBuild (Credly)', date: '2026', category: 'Software & data', badgeImage: '/badges/ibm-cybersecurity-fundamentals.png', platform: 'Credly' },
  { title: 'Global Interconnected Communication, 86.66, Highest Score, Grade A', issuer: 'SBM ITB (School of Business and Management ITB)', date: 'August 2026', category: 'Communication & leadership' },
  { title: 'SoC Verification using SystemVerilog', issuer: 'Ramdas Mozhikunnath, Udemy', category: 'Engineering' },
  { title: 'IEEE Innovation at Work (PDH)', issuer: 'IEEE', date: 'April 2026', credentialId: '180904172' },
  { title: 'Self Sensing Processor Systems', issuer: 'IEEE Educational Activities', date: 'February 2026', credentialId: '175679272' },
  { title: 'How to Design an LC Oscillator', issuer: 'IEEE Educational Activities', date: 'February 2026', credentialId: '173374336' },
  { title: 'Industrial Instrumentation, Level I', issuer: 'Toyota Indonesia (TMMIN)', category: 'Engineering' },
  { title: 'Winter School: Current Trends in Advanced Electronics', issuer: 'Tomsk State University of Control Systems and Radioelectronics', date: 'March 17-28, 2025', href: '/evidence/winter-school-2025.pdf' },
  { title: 'JavaScript (Intermediate)', issuer: 'HackerRank', date: 'January 2025', credentialId: '1442edef', category: 'Software & data' },
  { title: 'Quant Insider Market Making Challenge, Participation', issuer: 'Unstop', date: 'January 2026', credentialId: 'ce702129-3cab-4936-ab0a-3c66081b434b', category: 'Competitions' },
  { title: 'Weekly Coding Challenge 27, Participation', issuer: 'Unstop', credentialId: 'c0466719-83b3-4191-bfa7-9ad308aad1da', category: 'Competitions' },
  { title: 'Capture The Flag, CodeFest 2025', issuer: 'Indian Institute of Technology (BHU), Varanasi', category: 'Competitions' },
  { title: 'Capture The Flag, CodeFest 2025 Participation', issuer: 'Unstop', credentialId: '8fce6db1-831e-4d10-8c6b-e5d49f677ef5', category: 'Competitions' },
  { title: 'Discrete Mathematics', issuer: 'Wolfram U', date: 'July 2024', credentialId: '01f13a87-2f3a-483f-baad-86310dedf298', category: 'Software & data' },
  { title: 'Level 1 Calculus', issuer: 'Wolfram U', date: 'July 2024', credentialId: '01f13a87-2f3a-483f-baad-86310dedf298', category: 'Software & data' },
  { title: 'Responsive Web Design Developer', issuer: 'freeCodeCamp', date: 'June 2024', category: 'Software & data' },
  { title: 'Problem Solving (Basic)', issuer: 'HackerRank', date: 'June 2024', credentialId: '8a2461507e13', category: 'Software & data' },
  { title: 'Python (Basic)', issuer: 'HackerRank', date: 'June 2024', credentialId: '86a70b7e1386', category: 'Software & data' },
  { title: 'Coding Competition, Participation', issuer: 'Algobash', category: 'Competitions' },
  { title: 'Belajar Dasar Pemrograman JavaScript', issuer: 'Dicoding Indonesia', date: 'October 2023', expiry: 'Expires October 2026', credentialId: 'GRX52YY6KX0M', category: 'Software & data' },
  { title: 'EFSET English Certificate, 81 of 100, Proficient', issuer: 'EF SET', category: 'Communication & leadership' },
  { title: 'OPSI English 2023, Gold Medal, A+', issuer: 'Yapresindo', category: 'Competitions' },
  { title: 'Belajar Dasar Structured Query Language (SQL)', issuer: 'Dicoding Indonesia', date: 'August 2023', expiry: 'Expired August 2026', credentialId: 'GRX5DE6RVX0M', category: 'Software & data' },
  { title: 'Memulai Dasar Pemrograman untuk Menjadi Pengembang Software', issuer: 'Dicoding Indonesia', date: 'August 2023', expiry: 'Expired August 2026', credentialId: 'GRX5DEE8KX0M', category: 'Software & data' },
  { title: 'Belajar Dasar Manajemen Proyek', issuer: 'Dicoding Indonesia', date: 'July 2023', expiry: 'Expired July 2026', credentialId: '1OP80E582XQK', category: 'Communication & leadership' },
  { title: 'Google Ads Display Certification', issuer: 'Google Digital Academy (Skillshop)', date: 'June 2023', expiry: 'Expired June 2024', credentialId: '74785504', category: 'Software & data' },
  { title: '2nd Place, Sarasehan Temu Karya Nasional Catur', issuer: 'Keluarga Buddhis Indonesia', category: 'Competitions' },
  { title: 'Google Analytics Certification', issuer: 'Google Digital Academy (Skillshop)', date: 'May 2023', expiry: 'Expired May 2024', credentialId: '74061995', category: 'Software & data' },
  { title: 'OPSI Informatics 2023, Gold Medal, A+', issuer: 'Yapresindo', category: 'Competitions' },
  { title: 'OPSI Mathematics 2023, Gold Medal, A+', issuer: 'Yapresindo', category: 'Competitions' },
]

export const languages = [
  ['Indonesian', 'Native and bilingual'],
  ['English', 'Full professional'],
  ['Chinese', 'Professional working proficiency; Duolingo'],
] as const

export const capabilities: Capability[] = [
  {
    id: 'asic',
    title: 'ASIC Architecture & RTL-to-GDSII',
    summary: 'Architecture, RTL implementation, verification, physical implementation, and sign-off thinking.',
    tools: ['Verilog', 'SystemVerilog', 'LibreLane', 'OpenROAD', 'GF180MCU', 'Cadence Virtuoso'],
    methods: ['RTL design', 'Testbenches', 'STA', 'DRC', 'LVS', 'Antenna closure', 'SRAM macros'],
  },
  {
    id: 'fpga',
    title: 'FPGA Design & Verification',
    summary: 'Synchronous datapaths and control logic developed with simulation-led verification and hardware validation.',
    tools: ['VHDL', 'Quartus', 'ModelSim', 'FPGA', 'ESP32'],
    methods: ['Waveform analysis', 'FSM design', 'UART', 'Timing analysis', 'Resource utilization'],
  },
  {
    id: 'edge-ai',
    title: 'Edge AI & Embedded Systems',
    summary: 'On-device intelligence and embedded data paths that connect computation to physical systems.',
    tools: ['Python', 'C', 'C++', 'ESP32', 'Arduino', 'MQTT'],
    methods: ['Neural inference', 'Microcontroller integration', 'Low-latency pipelines', 'Data collection'],
  },
  {
    id: 'dsp',
    title: 'Digital Signal Processing',
    summary: 'Hardware-oriented signal processing for frequency analysis, peak detection, and coordinate transforms.',
    tools: ['MATLAB', 'Verilog', 'VHDL', 'FFT', 'CORDIC'],
    methods: ['DIT FFT', 'Peak detection', 'Fixed-point datapaths', 'Pipeline architecture'],
  },
  {
    id: 'software',
    title: 'Software, Data & Automation',
    summary: 'Engineering tools, AI workflows, and production automation that make technical data easier to operate and inspect.',
    tools: ['Python', 'FastAPI', 'Pandas', 'JavaScript', 'SQL', 'Power Apps', 'Power Automate', 'InfluxDB', 'Grafana'],
    methods: ['Data automation', 'Dashboard flows', 'Engineering scripting', 'Workflow integration'],
  },
]

export const featuredCaseStudy = {
  title: 'Signed INT8 GAN Accelerator, from RTL to GDSII',
  intro:
    'A hardware-first GAN acceleration study implemented as a structural INT8 datapath on GF180MCU 180 nm, carried through implementation and bit-exact post-route verification.',
  stages: [
    {
      label: 'Problem',
      kicker: 'Constrain the datapath',
      body: 'The design needed a compact, verifiable accelerator architecture that could process a complete 784-pixel image while remaining tractable for open-source physical implementation.',
    },
    {
      label: 'Architecture',
      kicker: 'Build the compute fabric',
      body: 'A structural 4 × 4 processing-element array is paired with SRAM buffers, a controller, and a serial host interface to keep computation and movement explicit.',
    },
    {
      label: 'Optimization',
      kicker: 'Reduce memory and area pressure',
      body: 'The implementation reduces the result-buffer area and SRAM macro count while preserving the accelerator’s signed INT8 behavior.',
    },
    {
      label: 'Verification',
      kicker: 'Check the silicon intent',
      body: 'RTL and post-route behavior are verified bit-for-bit across a complete 784-pixel image, alongside physical sign-off checks and nine STA corners.',
    },
    {
      label: 'Measured result',
      kicker: 'Make the outcome legible',
      body: 'The reported implementation reaches 0.8 GOPS peak throughput at 25 MHz with zero DRC, LVS, XOR, and antenna violations.',
    },
  ],
  metrics: [
    ['Result-buffer area', '−77%'],
    ['Die area', '−24%'],
    ['Estimated power', '−18%'],
    ['SRAM macros', '11 → 9'],
    ['DRC, LVS, XOR, and antenna', '0'],
    ['STA corners', '9'],
    ['Clock period', '40 ns'],
    ['Peak throughput', '0.8 GOPS @ 25 MHz'],
  ],
}

export const projects: Project[] = [
  {
    id: 'garda',
    title: 'GARDA, Ultra-Low-Power AI Semiconductor Chip for Inspection Drones',
    context: '3rd Place, KSTI 2026 Hackathon Award (Kemdiktisaintek, ITS Surabaya). An ultra-low-power semiconductor chip designed to support inspection drone reliability through applied artificial intelligence (AI).',
    role: 'Chip designer on Team Isee Design, developing the ultra-low-power AI semiconductor architecture and interactive chip presentation.',
    stack: ['Semiconductor Architecture', 'Ultra-Low-Power Design', 'Edge AI', 'Drone Inspection', 'RTL Design'],
    challenge: 'Support reliable autonomous and semi-autonomous drone inspection under tight onboard power budgets using dedicated AI semiconductor processing.',
    outcome: 'Won 3rd Place in the Hackathon Award at the Networking Gala Dinner of Konvensi Sains, Teknologi, dan Industri Indonesia (KSTI) 2026 hosted by Kemdiktisaintek at ITS Surabaya.',
    href: 'https://garda-chip-explorer.vercel.app/',
    resources: [
      { title: 'GARDA Chip Explorer', href: 'https://garda-chip-explorer.vercel.app/', format: 'Interactive web presentation' },
      { title: 'Kemdiktisaintek KSTI 2026 News Article', href: 'https://kemdiktisaintek.go.id/news/article/networking-gala-dinner-ksti-2026-perluas-jejaring-inovasi-teknologi', format: 'Official announcement' },
    ],
    discipline: 'Hardware & AI',
    metrics: [['Competition', '3rd Place, KSTI 2026'], ['Target', 'Inspection Drones'], ['Focus', 'Ultra-Low-Power AI']],
  },
  {
    id: 'igor',
    title: 'IGOR, Indonesian Gated Onboard Robotics',
    context: '2nd Place, PERURI Chip Hackathon 2026. An AI accelerator that helps a mobile robot adapt while keeping steering corrections bounded.',
    role: 'Chip designer on team iSeeDesignITB, with Karol Yangqian Poetracahya, Brian Albar Hadian, and Bennaya Siagian. Developed and verified the accelerator from RTL through FPGA integration and an IHP 130 nm ASIC flow.',
    stack: ['Verilog', 'Cyclone V', 'Fixed-point inference', 'Python', 'UART', 'IHP 130 nm'],
    challenge: 'Process 74 sensor and command inputs using an eight-lane neural accelerator, then integrate Jetson, FPGA, STM32, and four-wheel motor control with communication and safety checks.',
    outcome: 'Deterministic 138.32 µs FPGA inference at 50 MHz, 256 reference vectors with zero output mismatches. The later final presentation reports 98 of 98 successful physical Jetson–FPGA UART requests. The IHP ASIC is an input and output engine proof of concept, the neural core remains on FPGA.',
    href: 'https://igor-rtl-explorer.vercel.app/',
    resources: [
      { title: 'Presentation.pptx', href: '/presentations/Presentation.pptx', format: 'PPTX, Download presentation' },
      { title: 'IGOR, final presentation', href: '/presentations/IGOR-Final-Presentation.pdf', format: 'PDF, 40 slides' },
      { title: 'IGOR, PowerPoint presentation', href: 'https://drive.google.com/file/d/1Jh77bJqxKFW4QGphayTaAheFd9hZmQhw/view', format: 'PPTX, Google Drive' },
      { title: 'IGOR, project archive', href: 'https://drive.google.com/drive/folders/1OJZmk0_sK4DnrdGx4UgBH6NT0lN_wUky', format: 'Google Drive, Project files and supporting material' },
    ],
    images: [
      { src: '/projects/igor/robot-side.jpeg', alt: 'IGOR mobile robot prototype with mecanum wheels and onboard electronics, side view', caption: 'The prototype, PERURI Chip Hackathon 2026' },
      { src: '/projects/igor/robot-top.jpeg', alt: 'Top view of the IGOR robot showing the FPGA board, onboard wiring, and sensors', caption: 'Onboard integration, FPGA, sensing, and control' },
    ],
    discipline: 'Hardware & AI',
    metrics: [['Inference', '138.32 µs'], ['Reference vectors', '256'], ['Mismatches', '0']],
  },
  {
    id: 'spi-verification',
    title: 'APB-Controlled SPI Master Verification',
    context: 'A specification-led SystemVerilog verification flow developed for a Tiny Tapeout freelance engagement.',
    role: 'Built a modular testbench with stimulus generation, protocol monitors, an independent reference model, and a self-checking scoreboard.',
    stack: ['SystemVerilog', 'SVA', 'Functional coverage', 'Python', 'APB', 'SPI'],
    challenge: 'Trace requirements to tests covering register access, CPOL and CPHA modes, bit ordering, resets, and back-to-back transfers, diagnose assertion failures and scoreboard mismatches.',
    outcome: 'Automated simulation regressions and consolidated results, coverage observations, identified issues, and remaining gaps into a final verification report.',
    discipline: 'Design verification',
  },
  {
    id: 'fpga-gan',
    title: 'FPGA-Based Programmable GAN',
    context: 'Programmable Wasserstein GAN inference on a PYNQ-Z1 FPGA, connecting generative AI models with a reconfigurable implementation.',
    role: 'Implemented the MLP-based GAN with teammates I Made Medika and Dennis.',
    stack: ['PYNQ-Z1', 'SystemVerilog', 'Python', 'WGAN', 'MLP'],
    challenge: 'Map neural-network computation into programmable FPGA datapaths and coordinate model execution with Python.',
    outcome: 'Created an image GAN for MNIST and a MIDI GAN that generates music from random noise.',
    discipline: 'Hardware & AI',
  },
  {
    id: 'b200-traffic',
    title: 'B200 Traffic Monitoring',
    context: 'Computer vision dashboard for detecting and tracking vehicles in Indonesian street footage.',
    role: 'Integrated vehicle inference, tracking, video review, and a Streamlit dashboard for inspecting the results.',
    stack: ['Python', 'YOLO11n', 'ByteTrack', 'OpenCV', 'Streamlit'],
    challenge: 'Keep a clear link between each vehicle box, its video timestamp, and the track ID so results can be checked against the footage.',
    outcome: 'Reviewed a three-minute street clip and exposed the recorded boxes and IDs for verification, with separate inference for uploaded photos.',
    discipline: 'Computer Vision',
    previewUrl: '/projects/b200/replay.html',
  },
  {
    id: 'iot-noise',
    title: 'Outdoor IoT Noise Monitoring and Calibration',
    context: 'Outdoor acoustic monitoring pipeline for field data collection, visualization, and characterization.',
    role: 'Embedded and data-flow integration across sensing, transport, storage, and monitoring.',
    stack: ['ESP32-S3', 'Raspberry Pi 4', 'MQTT', 'Telegraf', 'InfluxDB', 'Grafana'],
    challenge: 'Create a traceable measurement pipeline and calibrate field readings against a reference sound-level meter.',
    outcome: 'Integrated environmental sensing, MQTT transport, time-series storage, and monitoring dashboards, with a reference-meter calibration workflow.',
    resources: [
      { title: 'Sonometri DB Architecture & Egress Study (william.md)', href: 'https://github.com/wlmoi/wlmoi/blob/main/william.md', format: 'Architecture Decision Record, GitHub' },
    ],
    discipline: 'IoT & embedded',
  },
  {
    id: 'sonometri-architecture',
    title: 'Sonometri DB High-Egress PostgreSQL & TimescaleDB Architecture Study',
    context: 'Infrastructure trade-off study resolving a 96% (4.8 GB in 4 days) monthly public network transfer bottleneck on Neon Free Tier.',
    role: 'Evaluated 10 cloud and edge database platforms (OCI Always Free, Cloudflare R2 + D1, Aiven, Turso, TiDB, Upstash, Azure, MongoDB Atlas, Neon, Supabase) and authored the production migration blueprint.',
    stack: ['PostgreSQL 16', 'TimescaleDB', 'PgBouncer', 'Docker', 'TLS', 'Oracle Cloud Always Free', 'Cloudflare R2'],
    challenge: 'Replace a 5 GB/month egress cap without splitting data across multiple accounts, rewriting PostgreSQL queries, or sacrificing serverless connection stability.',
    outcome: 'Designed a single-database OCI Always Free Ampere A1 architecture delivering 10 TB/month free outbound transfer (2,000x Neon Free), PgBouncer transaction pooling over TLS, TimescaleDB rollups, and zero-egress local backups.',
    href: 'https://github.com/wlmoi/wlmoi/blob/main/william.md',
    resources: [
      { title: 'Full Architecture Research & Migration Blueprint (william.md)', href: 'https://github.com/wlmoi/wlmoi/blob/main/william.md', format: 'Markdown ADR, GitHub' },
    ],
    discipline: 'Data analytics',
    metrics: [['Free Egress Capacity', '10 TB / month'], ['Scale vs Free Tier', '2,000x'], ['Database Engine', 'PG16 + TimescaleDB']],
  },
  {
    id: 'fft',
    title: '8,192-Point FFT and Peak Detection',
    context: 'High-resolution frequency-domain analysis within partial-discharge detection research.',
    role: 'Research assistant developing MATLAB models and Verilog signal-processing hardware.',
    stack: ['Verilog', 'MATLAB', 'CSV → MEM', 'DIT FFT'],
    challenge: 'Move a research signal-processing flow into a synchronous RTL architecture suitable for FPGA simulation and validation.',
    outcome: 'Implemented an 8,192-point DIT FFT module and a Verilog peak-detection path for simulation and validation.',
    discipline: 'DSP',
  },
  {
    id: 'qft',
    title: 'Three-Qubit Quantum Fourier Transform Tapeout Contribution',
    context: 'Team D22: Chipster, IEEE SSCS “Pico” Chipathon 2025. A three-qubit QFT design built with an agentic prompt-to-GDSII workflow.',
    role: 'Contributed digital signal-processing control and digital-track integration with Ade Irman and Rifki Afriadi.',
    stack: ['FastAPI', 'Pydantic', 'PyTorch', 'LangChain', 'ChromaDB', 'OpenLane 2'],
    challenge: 'Connect RTL generation and simulation with iterative physical-design feedback for timing, antenna violations, footprint, and input and output constraints.',
    outcome: 'Contributed to the completed GF180 tapeout and a workflow spanning reference retrieval, RTL generation, validation, and physical implementation.',
    discipline: 'Software & automation',
  },
  {
    id: 'alcon',
    title: 'Production Data Automation at Alcon',
    context: 'Manufacturing data workflow connecting many production sheets to a standardized operational view.',
    role: 'Product consumables intern focused on production-data automation.',
    stack: ['Power Apps', 'Power Automate', 'Excel'],
    challenge: 'Standardize fragmented production data and automate real-time notification flows around operational information.',
    outcome: 'Created dashboard data flows across 40+ sheets into a standardized sheet and built automatic notification flows for production use.',
    discipline: 'Software & automation',
    metrics: [['Production sheets', '40+'], ['Workflow', 'Automated']],
  },
  {
    id: 'hme-election',
    title: 'Mobile-Friendly Election Platform',
    context: 'Private voting website for the HME ITB President 2025 to 2026 election.',
    role: 'Front-end developer.',
    stack: ['Web development', 'MEAN framework', 'Mobile UI'],
    challenge: 'Deliver a usable private voting experience across mobile and desktop contexts.',
    outcome: 'Developed the mobile-friendly private election website for HME ITB.',
    discipline: 'Software & automation',
  },
  // Additional completed projects confirmed by William, UCIe remains in progress.
  {
    id: 'ucie-verifier', title: 'UCIe 3.0 Specification Verifier',
    context: 'A focused protocol-verification project investigating link-training behavior and recovery.',
    role: 'Developing a verification plan and a lightweight SystemVerilog environment for a selected subset of specification requirements.',
    stack: ['SystemVerilog', 'SVA', 'Protocol monitors', 'Functional coverage', 'Python'],
    challenge: 'Model timing variation, exercise deskew training, inject failures, and check the expected recovery sequence with traceable pass or fail reporting.',
    outcome: 'In progress: specification analysis and verification planning. Scope is selected protocol behavior, a complete PHY and commercial VIP are outside this project.',
    status: 'ongoing', discipline: 'Design verification',
  },
  {
    id: 'fir-filter', title: 'FPGA-Based FIR Digital Filter',
    context: 'A parameterized digital filter connecting algorithm design with an RTL implementation.',
    role: 'Designed the filtering datapath and compared the RTL behavior with a software reference.',
    stack: ['SystemVerilog', 'FPGA', 'Python and MATLAB', 'Fixed-point DSP'],
    challenge: 'Preserve the intended frequency response while handling finite precision and a synchronous multiply–accumulate datapath.',
    outcome: 'Implemented a parameterized FIR filter with software-versus-RTL comparison and frequency-response analysis.',
    discipline: 'DSP',
  },
  {
    id: 'spectrum-analyzer', title: 'Real-Time FFT Spectrum Analyzer',
    context: 'A sampled-signal pipeline for inspecting frequency content.',
    role: 'Connected windowing, FFT processing, and spectrum visualization into a signal-analysis flow.',
    stack: ['FFT', 'Windowing', 'Python and MATLAB', 'Digital signal processing'],
    challenge: 'Coordinate sampling, spectral resolution, and data presentation so the frequency output is interpretable.',
    outcome: 'Implemented a pipeline for windowed FFT analysis and frequency-spectrum display.',
    discipline: 'DSP',
  },
  {
    id: 'fixed-point-study', title: 'Fixed-Point vs Floating-Point DSP',
    context: 'A numerical study of precision and resource tradeoffs in DSP algorithms.',
    role: 'Compared floating-point and fixed-point implementations and analyzed quantization behavior.',
    stack: ['Python', 'MATLAB', 'Quantization', 'Fixed-point arithmetic'],
    challenge: 'Balance numerical accuracy, memory requirements, and computational cost across number formats.',
    outcome: 'Produced implementation comparisons covering quantization error, numerical accuracy, storage, and computational tradeoffs.',
    discipline: 'DSP',
  },
  {
    id: 'riscv-pipeline', title: 'Five-Stage Pipelined RISC-V Processor',
    context: 'A processor implementation spanning instruction execution and pipeline control.',
    role: 'Implemented fetch, decode, execute, memory, and write-back stages with forwarding and hazard handling.',
    stack: ['SystemVerilog', 'RISC-V', 'RTL design', 'Pipeline control'],
    challenge: 'Keep instruction flow correct across data dependencies and pipeline hazards.',
    outcome: 'Completed a five-stage processor design with forwarding paths and hazard-control logic.',
    discipline: 'Hardware & AI',
  },
  {
    id: 'sensor-analytics', title: 'IoT Sensor Data Analytics Dashboard',
    context: 'An analysis workspace for understanding environmental sensor measurements.',
    role: 'Processed time-series sensor data and built views for trends, anomalies, and summary statistics.',
    stack: ['Python', 'Pandas', 'SQL', 'Data visualization'],
    challenge: 'Turn raw sensor records into comparable daily and weekly statistics while highlighting unusual readings.',
    outcome: 'Created a dashboard for daily and weekly trends, correlations, and anomaly inspection.',
    discipline: 'Data analytics',
  },
  {
    id: 'rtl-regression', title: 'Automated FPGA and RTL Regression Framework',
    context: 'Python tooling that makes simulation runs and failures easier to inspect.',
    role: 'Automated test discovery, simulation launch, result parsing, and reporting.',
    stack: ['Python', 'RTL simulation', 'CLI', 'Test reporting'],
    challenge: 'Keep repeated simulation runs consistent and make failures traceable to their test and logs.',
    outcome: 'Built a command-line regression workflow that tracks pass or fail results and generates test reports.',
    discipline: 'Software & automation',
  },
]

export const experiences: Experience[] = [
  {
    "id": "edge-ai",
    "title": "Junior Edge AI Engineer, Computer Vision & Audio",
    "organization": "Institut Teknologi Bandung",
    "dates": "Sep 2026 - Present",
    "location": "Bandung, Indonesia \u00b7 Hybrid",
    "employmentType": "Part-time",
    "summary": "Build Python and embedded proof-of-concept systems for real-world audio and visual sensing, from acquisition and preprocessing to model deployment, evaluation, and result analysis.",
    "bullets": [
      "Develop microphone-based sensing pipelines with INMP441, I2S, ESP32-S3, USB CDC, and Raspberry Pi.",
      "Integrate YAMNet and TensorFlow models for environmental sound classification and evaluate model behavior using recorded WAV datasets and synthetic signals.",
      "Design modular, testable components for acquisition, preprocessing, inference, and analysis, validate behavior across the end-to-end sensing pipeline.",
      "Evaluate deployment latency, memory use, model caching, and real-time performance on embedded platforms."
    ]
  },
  {
    "id": "microelectronics",
    "title": "RTL Design Engineer",
    "organization": "Microelectronics Center of Institut Teknologi Bandung",
    "dates": "Sep 2026 - Present",
    "location": "Bandung, West Java, Indonesia \u00b7 On-site",
    "employmentType": "Full-time",
    "summary": "Engineer and verify synthesizable SystemVerilog hardware for embedded signal-processing applications, with end-to-end implementation on the ZCU104 FPGA board.",
    "bullets": [
      "Reduced FPGA DSP block usage by 77% by sharing arithmetic hardware for echo and reverberation, then verified bit-identical outputs across 24,000 test samples.",
      "Develop RTL microarchitecture, datapaths, and controllers for synchronous digital signal-processing systems.",
      "Build self-checking verification flows and analyze functional behavior and performance before FPGA validation.",
      "Completed end-to-end RTL implementation on the ZCU104 FPGA board with an I2S2 audio converter within two months, from microarchitecture and verification through FPGA validation."
    ]
  },
  {
    "id": "alcon",
    "title": "Product Consumables Intern",
    "organization": "Alcon",
    "dates": "Jul 2026 - Aug 2026",
    "location": "Batam, Indonesia",
    "employmentType": "Internship",
    "summary": "Delivered production-data automation during a manufacturing internship, consolidating more than 40 Excel sheets into a standardized operational dataset.",
    "bullets": [
      "Consolidated 40+ production Excel sheets into a standardized dataset using Power Apps, Power Automate, and Excel.",
      "Developed dashboard data flows against user requirements to make production information easier to review and maintain.",
      "Implemented automated notification flows for production operations and communicated the completed workflow in the final internship presentation."
    ]
  },
  {
    "id": "electronics-coordinator",
    "title": "Electronics II Laboratory Coordinator",
    "organization": "Institut Teknologi Bandung",
    "dates": "Sep 2026 - Present",
    "location": "Bandung, Indonesia \u00b7 On-site",
    "employmentType": "Part-time",
    "summary": "Coordinate end-to-end laboratory delivery for 111 students and train and supervise 12 assistants, maintaining approximately one assistant for every nine students.",
    "bullets": [
      "Translate learning outcomes into project requirements, functional and performance specifications, circuit constraints, instrumentation needs, deliverables, and assessment criteria.",
      "Train assistants in consistent technical instruction, laboratory equipment operation, circuit evaluation, fault diagnosis, and structured troubleshooting.",
      "Oversee 10+ analog-electronics areas, including feedback, active filters, oscillators, waveform generators, buck and boost converters, current mirrors, differential and multistage amplifiers, and cascode circuits.",
      "Guide project delivery from theoretical analysis and simulation through hardware implementation, measurement, validation, and technical reporting."
    ]
  },
  {
    "id": "circuits-assistant",
    "title": "Electric Circuits Laboratory Assistant",
    "organization": "Institut Teknologi Bandung",
    "dates": "Sep 2025 - Present",
    "location": "Bandung, Indonesia \u00b7 On-site",
    "employmentType": "Part-time",
    "summary": "Mentor 60+ students in circuit theory, LTspice simulation, oscilloscope operation, filter analysis, op-amp implementation, and practical debugging.",
    "bullets": [
      "Selected as the youngest and only third-year assistant on a 17-member team, voted Favorite Assistant for technical guidance and teaching impact.",
      "Help students compare theoretical, simulated, and measured results, diagnose circuit faults, and validate hardware behavior."
    ]
  },
  {
    "id": "programming-assistant",
    "title": "Programming Problem Solving Course Assistant",
    "organization": "Institut Teknologi Bandung",
    "dates": "Feb 2026 - Jun 2026",
    "location": "Bandung, Indonesia \u00b7 On-site",
    "employmentType": "Full-time",
    "summary": "Taught and supported 40+ students in C programming and Arduino integration through lectures, case studies, practical exercises, and team projects.",
    "bullets": [
      "Guided students in decomposing engineering problems, evaluating technical constraints and tradeoffs, and writing, testing, and debugging C programs and Arduino systems.",
      "Supported quizzes, assignments, examinations, and projects with constructive feedback, clear technical communication, and responsible programming practices."
    ]
  },
  {
    "id": "partial-discharge",
    "title": "Research Assistant in Partial-Discharge Detection",
    "organization": "Institut Teknologi Bandung",
    "dates": "Feb 2025 - Feb 2026",
    "location": "Bandung, Indonesia \u00b7 On-site",
    "employmentType": "Part-time",
    "summary": "Contributed to partial-discharge detection research under Prof. Nana Sutisna through MATLAB modeling and Verilog signal-processing implementation.",
    "bullets": [
      "Built and validated a 16-bit Verilog peak-detection path, using CSV-to-MEM data conversion for FPGA simulation and validation.",
      "Designed an 8,192-point FFT module in Verilog using a decimation-in-time butterfly architecture for high-resolution frequency-domain analysis."
    ]
  },
  {
    "id": "digital-lecturer",
    "title": "Digital Systems Assistant Lecturer",
    "organization": "Institut Teknologi Bandung",
    "dates": "Sep 2025 - Jan 2026",
    "location": "Bandung, Indonesia \u00b7 On-site",
    "employmentType": "Part-time",
    "summary": "Instructed 50+ students in VHDL, RTL methodology, finite-state machines, signal assignment, process blocks, and entity-architecture structure.",
    "bullets": [
      "Trained students to build ModelSim testbenches, inspect waveforms and state transitions, and debug timing and logic errors.",
      "Supervised CORDIC and 64-point FFT projects in VHDL, guided synthesis, pin assignment, compilation, and Cyclone IV deployment in Intel Quartus Prime Standard 24.1.",
      "Evaluated coursework and laboratory reports for correctness, timing analysis, logic synthesis, and resource utilization."
    ]
  },
  {
    "id": "digital-lab",
    "title": "Digital Systems Laboratory Assistant",
    "organization": "Institut Teknologi Bandung",
    "dates": "Sep 2025 - Jan 2026",
    "location": "Bandung, Indonesia \u00b7 Remote",
    "employmentType": "Part-time",
    "summary": "Led hands-on laboratory sessions for 40+ students, connecting discrete logic with FPGA implementation in Intel Quartus Prime and the Terasic DE10-Lite platform.",
    "bullets": [
      "Selected as the youngest and only third-year assistant on a 15-member team.",
      "Guided frequency-divider, finite-state-machine, and UART designs while resolving live hardware and code issues and teaching practical debugging."
    ]
  },
  {
    "id": "ieee-chipathon",
    "title": "Chipathon 2025 Tapeout Contributor",
    "organization": "IEEE Solid-State Circuits Society Central Illinois Section Chapter",
    "dates": "Jul 2025 - Dec 2025",
    "employmentType": "International program",
    "summary": "Contributed digital signal-processing control and digital-track integration for a three-qubit Quantum Fourier Transform chip in an international tapeout program."
  },
  {
    "id": "tiny-tapeout",
    "title": "RTL Functional Verification Engineer",
    "organization": "Tiny Tapeout",
    "dates": "Oct 2026",
    "location": "Remote",
    "employmentType": "Freelance",
    "summary": "Completed a focused APB-controlled SPI Master verification engagement using SystemVerilog, SVA, functional coverage, and Python regressions.",
    "bullets": [
      "Built stimulus, monitors, an independent reference model, and a self-checking scoreboard, documented regression results, coverage observations, issues, and remaining gaps."
    ]
  }
]

export const recognitions: Recognition[] = [
  { title: '3rd Place, KSTI 2026 Hackathon Award', issuer: 'Kemdiktisaintek (ITS Surabaya)', year: 'November 2026', detail: 'Team Isee Design, GARDA: ultra-low-power semiconductor chip designed to support inspection drone reliability through applied artificial intelligence (AI).' },
  { title: '2nd Place, PERURI Chip Hackathon 2026', issuer: 'PERURI', year: 'October 2026', detail: 'Team iSeeDesignITB, IGOR: Indonesian Gated Onboard Robotics. Chip design, AI acceleration, and robotics integration.' },
  { title: '1st Place, PERURI Chip Hackathon Minigames 2026', issuer: 'PERURI', year: 'October 2026', detail: 'Minigames award, separate from the main hackathon runner-up result.' },
  { title: 'Most Outstanding Electrical and Electronics Engineering Student 2026', issuer: 'Institut Teknologi Bandung', year: '2026' },
  { title: 'Ganesha Awardee', issuer: 'Institut Teknologi Bandung', year: '2024 & 2025', detail: 'Two-time recipient.' },
  { title: 'Winner, IEEE Chipathon 2025', issuer: 'IEEE', year: '2025', detail: 'Agentic AI and chip design.' },
  { title: '3rd Place, Team Category, USU International Chess Championship', issuer: 'USU', year: '2024' },
  { title: 'Gold Medal, KTO Mathematics', issuer: 'KTO', year: 'June 2023' },
  { title: 'Silver Medal, KTO Mathematics', issuer: 'KTO', year: 'January 2025' },
]

export const skillGroups = {
  hardware: ['Verilog', 'VHDL', 'SystemVerilog', 'RTL design', 'Testbenches', 'Quartus', 'ModelSim', 'Cadence Virtuoso', 'LibreLane', 'OpenROAD', 'GF180MCU', 'STA', 'DRC', 'LVS', 'Antenna closure', 'SRAM macros'],
  embedded: ['ESP32', 'Raspberry Pi', 'Arduino', 'Python', 'C', 'C++', 'MQTT', 'TensorFlow', 'YAMNet'],
  software: ['JavaScript', 'SQL', 'FastAPI', 'Pandas', 'PyTorch', 'LangChain', 'ChromaDB', 'MATLAB', 'InfluxDB', 'Grafana', 'Power Apps', 'Power Automate'],
  dsp: ['FFT', 'CORDIC', 'Waveform analysis', 'Fixed-point datapaths'],
} as const
export const organizationGroups = [
  {
    name: 'Keluarga Mahasiswa Buddhis Dhammanano ITB', category: 'Teaching & community',
    roles: [
      { title: 'Spiritual Division Officer', dates: 'Jul 2024 – Apr 2025', context: 'Contract, Bandung, On-site' },
      { title: 'Physics Tutor', dates: 'Jan 2025', context: 'Remote', detail: 'Physics tutoring and teaching.' },
      { title: 'Staff of Teaching Method Division', dates: 'Jul 2024 – Nov 2024', context: 'Student organization' },
      { title: 'Physics Tutor', dates: 'Oct 2024', context: 'Student organization', detail: 'Physics tutoring.' },
    ],
  },
  {
    name: 'Himpunan Mahasiswa Elektroteknik (HME) ITB', category: 'Development',
    roles: [{ title: 'Web Developer', dates: 'Nov 2024 – Feb 2025', context: 'Freelance, On-site', detail: 'Developed a mobile-friendly private voting website for the HME President 2025 to 2026 election using the MEAN framework.' }],
  },
  {
    name: 'Persatuan Catur Mahasiswa ITB', category: 'Leadership & events',
    roles: [
      { title: 'Staff of Inventory Division', dates: 'May 2024 – Jan 2025', context: 'Contract, Bandung, Hybrid', detail: 'Inventory responsibilities within the student chess organization.' },
      { title: 'Event Organizer', dates: 'Aug 2024 – Sep 2024', context: 'Freelance, Jatinangor, On-site' },
    ],
  },
  {
    name: 'UKMR ITB', category: 'Leadership & events',
    roles: [{ title: 'Medkom', dates: 'Mar 2024 – Jan 2025', context: 'Apprenticeship, West Java' }],
  },
  {
    name: 'OSKM ITB 2024', category: 'Development',
    roles: [{ title: 'Front-End Developer', dates: 'Jul 2024 – Sep 2024', context: 'Freelance, ITB, Hybrid' }],
  },
  {
    name: 'Perhimpunan Pelajar Sains Nasional', category: 'Teaching & community',
    roles: [
      { title: 'Teaching Officer', dates: 'Jul 2024 – Aug 2024', context: 'Contract, Hybrid', detail: 'Teaching, mathematics, and communication.' },
      { title: 'Local Coordinator', dates: 'Oct 2023 – Jan 2024', context: 'Contract, Bandung, Hybrid', detail: 'Bandung–Jatinangor coordination for PPSN Mengajar.' },
      { title: 'Graphic Designer', dates: 'Oct 2023 – Nov 2023', context: 'Contract, Indonesia, Remote' },
    ],
  },
  {
    name: 'Google Developer Student Clubs', category: 'Development',
    roles: [{ title: 'Student Member', dates: 'Oct 2023 – Jul 2024', context: 'Remote', detail: 'Python and machine-learning learning activities.' }],
  },
  {
    name: 'STEI ITB', category: 'Academic foundation',
    roles: [{ title: 'Engineering TPB Student', dates: 'Aug 2023 – Jun 2024', context: 'Full-time study, Jatinangor, On-site', detail: 'First-year engineering studies, including mathematics, engineering physics, and computing.' }],
  },
  {
    name: 'ITB JTR 2024', category: 'Leadership & events',
    roles: [{ title: 'Admissions Representative', dates: 'Jan 2024 – Feb 2024', context: 'Contract, Batam, On-site', detail: 'Campus promotion and team coordination.' }],
  },
  {
    name: 'Investment Festival', category: 'Leadership & events',
    roles: [{ title: 'Student Ambassador', dates: 'Jun 2023 – Oct 2023', context: 'Contract, Indonesia, Hybrid', evidence: 'https://drive.google.com/file/d/1u5WlwLGdKXAfdiNvvLEMBUW_K4c1jQLW/view?usp=sharing' }],
  },
  {
    name: 'PMVBB', category: 'Teaching & community',
    roles: [{ title: 'Volunteer Teacher', dates: 'Oct 2018 – Oct 2023', context: 'Social services', detail: 'Taught elementary through high-school students through storytelling, discussion, and group activities, supported weekly Buddhist rituals and social-service events.' }],
  },
  {
    name: 'Sekber PMVBI Provinsi Kepulauan Riau', category: 'Teaching & community',
    roles: [{ title: 'Personal Assistant', dates: 'Jan 2022 – Feb 2022', context: 'Social services', detail: 'Supported scheduling, meetings, documents, and coordination for community activities.' }],
  },
] satisfies Array<{ name: string, category: string, roles: Array<{title: string, dates: string, context: string, detail?: string, evidence?: string}> }>
