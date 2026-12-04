export type ResumeTrackId = 'generalist' | 'dv' | 'swe'
export type ResumeFormatId = 'full' | 'two-page' | 'one-page' | 'cover-letter'

export type ResumeExperienceItem = {
  id: string
  title: string
  organization: string
  dates: string
  meta: string
  summary?: string
  bullets: string[]
  category: 'professional' | 'research-teaching' | 'freelance'
  tracks: ResumeTrackId[]
  includeInOnePage?: ResumeTrackId[]
  includeInTwoPage?: ResumeTrackId[]
}

export type ResumeProjectItem = {
  id: string
  title: string
  dates?: string
  href?: string
  description: string
  technologies: string
  tracks: ResumeTrackId[]
  includeInOnePage?: ResumeTrackId[]
  includeInTwoPage?: ResumeTrackId[]
}

export type ResumeSkillRow = {
  label: string
  items: string
  priorityByTrack: Record<ResumeTrackId, number>
}

export type ResumeCertItem = {
  title: string
  meta: string
  href?: string
  featured?: boolean
}

export type ResumeAwardItem = {
  title: string
  detail: string
  href?: string
  featured?: boolean
}

export type ResumeTrackMeta = {
  id: ResumeTrackId
  label: string
  shortLabel: string
  headline: string
  hrTagline: string
  hrStory: string
  hrProofPoints: Array<{ metric: string; label: string; context: string }>
  summary: string
  coverLetter: {
    date: string
    subject: string
    salutation: string
    paragraphs: string[]
    closing: string
  }
  pdfFiles: Record<ResumeFormatId, string>
}

export const KSTI_NEWS_URL =
  'https://kemdiktisaintek.go.id/news/article/networking-gala-dinner-ksti-2026-perluas-jejaring-inovasi-teknologi'
export const GARDA_URL = 'https://garda-chip-explorer.vercel.app/'
export const IGOR_URL = 'https://igor-rtl-explorer.vercel.app/'

export const candidateHeader = {
  name: 'William Anthony',
  location: 'Bandung, Indonesia',
  institution: 'Institut Teknologi Bandung',
  graduation: 'Expected Graduation: August 2027, Available Full-Time: September 2027',
  email: 'willomooi@gmail.com',
  phone: '+62 82285687771',
  linkedinUrl: 'https://www.linkedin.com/in/wlmoi/',
  githubUrl: 'https://github.com/wlmoi',
  portfolioUrl: 'https://wlmoi.vercel.app',
  paperUrl:
    '/1571326725_An%20Area-Optimized%208-bit%20Deep%20Learning%20Accelerator%20for%20GAN%20Image%20Generation%20on%20GF180MCU.pdf.pdf',
} as const

export const careerArc = [
  {
    year: '2023 - 2024',
    phase: 'Engineering Foundations and Rank 1',
    detail: 'Entered Electrical and Electronics Engineering at ITB, led community web development for HME ITB and OSKM ITB, and earned first Ganesha Award.',
  },
  {
    year: '2025',
    phase: 'Research, Teaching and Global Tapeout',
    detail: 'Built 8,192-point FFT Verilog hardware for partial-discharge research, became youngest third-year lab assistant, and won IEEE SSCS Chipathon 2025.',
  },
  {
    year: '2026',
    phase: 'Industry Impact and National Recognition',
    detail: 'Automated 40+ manufacturing sheets at Alcon, named ITB 2026 Most Outstanding Student, placed 2nd at PERURI Chip Hackathon (IGOR) and 3rd at KSTI 2026 (GARDA), and earned AMD ROCm Certified Associate.',
  },
  {
    year: '2026 - 2027',
    phase: 'Dual Engineering Roles and Leadership',
    detail: 'Serving concurrently as Junior Edge AI Engineer, RTL Design Engineer at ITB Microelectronics Center, and Electronics II Lab Coordinator for 111 students.',
  },
] as const

export const resumeTracks: Record<ResumeTrackId, ResumeTrackMeta> = {
  generalist: {
    id: 'generalist',
    label: 'Full Generalist Engineer',
    shortLabel: 'Generalist',
    headline: 'Junior Edge AI Engineer, RTL Design Engineer, Digital Design and Verification',
    hrTagline: 'Bridges hardware silicon, Edge AI pipelines, and production software end to end.',
    hrStory:
      'William combines top-ranked academic rigor at ITB with real-world shipping across silicon architecture, FPGA validation, Python Edge AI, and enterprise workflow automation. Ideal for multidisciplinary R&D, embedded AI, semiconductor systems, or rotational engineering teams.',
    hrProofPoints: [
      { metric: '#1 of 118', label: 'ITB Academic Rank', context: 'GPA 3.70 out of 4.00 and 2026 Most Outstanding Student' },
      { metric: '3rd Place', label: 'KSTI 2026 National Hackathon', context: 'GARDA ultra-low-power AI chip for inspection drones' },
      { metric: '2 Active Roles', label: 'Edge AI and RTL Design', context: 'Concurrent engineering delivery plus Alcon internship' },
      { metric: '5 Credly Badges', label: 'Verified Credentials', context: 'AMD ROCm, GitHub Copilot Pro, MongoDB, IBM Security' },
    ],
    summary:
      'Electrical and Electronics Engineering student at Institut Teknologi Bandung (ITB), ranked 1 of 118 students with a GPA of 3.70 out of 4.00 and named ITB 2026 Most Outstanding Student. Currently serving as Junior Edge AI Engineer and RTL Design Engineer at the ITB Microelectronics Center following a completed manufacturing automation internship at Alcon. Delivers synthesizable SystemVerilog hardware on FPGA and GF180MCU ASIC flows, Python audio and vision AI pipelines, and automated operational software. AMD ROCm Certified Associate and 3rd Place winner at KSTI 2026 for designing GARDA, an ultra-low-power AI semiconductor chip for inspection drones.',
    coverLetter: {
      date: 'December 4, 2026',
      subject: 'Application for Engineering Role - Hardware, Edge AI, and Systems Engineering',
      salutation: 'Dear Hiring Team,',
      paragraphs: [
        'I am writing to express my interest in joining your engineering team. I am a final-stage Electrical and Electronics Engineering student at Institut Teknologi Bandung (ITB), ranked first out of 118 students with a 3.70 out of 4.00 GPA and honored as ITB 2026 Most Outstanding Electrical and Electronics Engineering Student. My background spans the full engineering stack, connecting synthesizable RTL hardware and FPGA validation with embedded Edge AI and production software.',
        'Across industry, research, and national competitions, I focus on measurable, verifiable execution. At the Microelectronics Center of ITB, I reduced FPGA DSP block usage by 77% by sharing arithmetic hardware for echo and reverberation, verified bit-identical outputs across 24,000 test samples, and completed end-to-end validation on a ZCU104 FPGA board within two months. Concurrently, as a Junior Edge AI Engineer, I develop Python and embedded sensing pipelines combining ESP32-S3, Raspberry Pi, and TensorFlow YAMNet models with latency and memory profiling. During my internship at Alcon, I consolidated more than 40 fragmented production Excel sheets into a standardized dataset and automated operational notifications using Power Apps and Power Automate.',
        'In November 2026, my team Isee Design earned 3rd Place in the KSTI 2026 Hackathon Award hosted by Kemdiktisaintek at ITS Surabaya for GARDA, an ultra-low-power semiconductor chip designed to support inspection drone reliability through the application of artificial intelligence (AI) technology. Previously, I also achieved 2nd Place at PERURI Chip Hackathon 2026 with the IGOR FPGA neural accelerator, won IEEE SSCS Chipathon 2025, and had an RTL-to-GDSII INT8 GAN accelerator paper accepted at APSIPA ASC 2026. I have reinforced this foundation with verified Credly credentials including AMD ROCm Certified Associate, GitHub Copilot Pro Badge (Proficient), MongoDB Vector Search Fundamentals, MongoDB Overview, and IBM SkillsBuild Cybersecurity Fundamentals.',
        'Beyond individual engineering output, I coordinate the Electronics II laboratory for 111 students and train 12 teaching assistants at ITB. I welcome the opportunity to bring disciplined execution, cross-domain problem solving, and clear technical communication to your team. Thank you for your time and consideration.',
      ],
      closing: 'Sincerely,',
    },
    pdfFiles: {
      full: '/resume/William-Anthony-Resume-Full-Generalist.pdf',
      'two-page': '/resume/William-Anthony-Resume-2Page-Generalist.pdf',
      'one-page': '/resume/William-Anthony-Resume-1Page-Generalist.pdf',
      'cover-letter': '/resume/William-Anthony-Cover-Letter-Generalist.pdf',
    },
  },
  dv: {
    id: 'dv',
    label: 'Design Verification Engineer',
    shortLabel: 'Design Verification',
    headline: 'RTL Design and Verification Engineer, SystemVerilog, SVA, Functional Coverage, FPGA and ASIC',
    hrTagline: 'Specification-driven verification engineer with bit-exact RTL-to-GDSII and FPGA sign-off proof.',
    hrStory:
      'William treats verification as a first-class engineering discipline: modular SystemVerilog testbenches, assertions, independent reference models, self-checking scoreboards, and Python regression automation backed by real GF180MCU, IHP 130 nm, and ZCU104 hardware sign-off.',
    hrProofPoints: [
      { metric: '0 Mismatches', label: 'Bit-Exact Verification', context: '784-pixel post-route GAN and 256 IGOR reference vectors' },
      { metric: '0 Violations', label: 'Physical Sign-Off', context: 'Clean DRC, LVS, XOR, antenna closure across 9 STA corners' },
      { metric: 'SVA + Coverage', label: 'Tiny Tapeout Verification', context: 'APB-controlled SPI Master scoreboard and Python regressions' },
      { metric: 'ZCU104 + IHP', label: 'Silicon and FPGA Proof', context: 'End-to-end validation plus KSTI 2026 GARDA chip design' },
    ],
    summary:
      'Electrical and Electronics Engineering student at Institut Teknologi Bandung (ranked 1 of 118, GPA 3.70 out of 4.00) specializing in RTL Design and Functional Verification. Experienced in building specification-led SystemVerilog verification environments with assertions (SVA), functional coverage, independent reference models, self-checking scoreboards, and automated Python regressions. Proven track record across ZCU104 FPGA validation, bit-exact post-route GF180MCU verification (APSIPA ASC 2026 accepted paper), Tiny Tapeout SPI Master verification, and national semiconductor competitions including 3rd Place at KSTI 2026 (GARDA) and 2nd Place at PERURI Chip Hackathon 2026 (IGOR).',
    coverLetter: {
      date: 'December 4, 2026',
      subject: 'Application for Design Verification Engineer Role - SystemVerilog, SVA, and RTL Sign-Off',
      salutation: 'Dear Hiring Team,',
      paragraphs: [
        'I am writing to apply for the Design Verification Engineer position. As a top-ranked Electrical and Electronics Engineering student at Institut Teknologi Bandung (rank 1 of 118, GPA 3.70 out of 4.00) and current RTL Design Engineer at the ITB Microelectronics Center, I focus on catching subtle protocol, timing, and architectural bugs before tapeout or hardware deployment.',
        'In a recent freelance verification engagement for Tiny Tapeout, I architected a specification-driven SystemVerilog verification environment for an APB-controlled SPI Master with constrained stimulus generators, protocol monitors, SystemVerilog Assertions (SVA), functional coverage, an independent reference model, and a self-checking scoreboard backed by automated Python regressions. At the ITB Microelectronics Center, I also reduced FPGA DSP block usage by 77% by sharing arithmetic hardware for echo and reverberation, verified bit-identical outputs across 24,000 test samples, and completed end-to-end ZCU104 FPGA validation within two months.',
        'My verification discipline extends directly into full RTL-to-GDSII and FPGA hardware validation. For my accepted APSIPA ASC 2026 paper on a signed INT8 GAN accelerator on GF180MCU, I verified RTL and post-route gate behavior bit-for-bit across a complete 784-pixel image while closing 9 static timing corners with zero DRC, LVS, XOR, and antenna violations. For IGOR (2nd Place, PERURI Chip Hackathon 2026), our FPGA neural accelerator passed 256 reference vectors with zero mismatches and 98 of 98 physical Jetson-to-FPGA UART transfers. Most recently, I earned 3rd Place at the KSTI 2026 Hackathon Award for designing GARDA, an ultra-low-power semiconductor chip supporting inspection drone reliability through applied artificial intelligence (AI).',
        'I also hold formal verification and compute credentials including SoC Verification using SystemVerilog and AMD ROCm Certified Associate, and I have mentored more than 90 students in VHDL, ModelSim testbenches, waveform analysis, and timing debugging. I would be excited to contribute thorough verification methodology and clean regression engineering to your silicon team.',
      ],
      closing: 'Sincerely,',
    },
    pdfFiles: {
      full: '/resume/William-Anthony-Resume-Full-DV.pdf',
      'two-page': '/resume/William-Anthony-Resume-2Page-DV.pdf',
      'one-page': '/resume/William-Anthony-Resume-1Page-DV.pdf',
      'cover-letter': '/resume/William-Anthony-Cover-Letter-DV.pdf',
    },
  },
  swe: {
    id: 'swe',
    label: 'Software Engineer',
    shortLabel: 'Software Engineer',
    headline: 'Software Engineer, Edge AI Systems, Python, Backend APIs, Data and Automation',
    hrTagline: 'Systems-minded software engineer shipping AI pipelines, automation workflows, and full-stack tools.',
    hrStory:
      'William pairs strong computer science fundamentals with production delivery across Python, TensorFlow, FastAPI, MongoDB Vector Search, JavaScript, and enterprise automation. His hardware depth makes him unusually strong at latency optimization, debugging, and reliable system architecture.',
    hrProofPoints: [
      { metric: '40+ Sheets', label: 'Alcon Data Automation', context: 'Consolidated manufacturing data with automated alerts' },
      { metric: 'Edge AI Stack', label: 'Python and TensorFlow', context: 'End-to-end audio and vision inference with latency profiling' },
      { metric: 'MongoDB + AI', label: 'Modern Software Badges', context: 'AMD ROCm, GitHub Copilot Pro, Vector Search, Cybersecurity' },
      { metric: 'Full-Stack CLI', label: 'APIs, Web and Tooling', context: 'FastAPI, LangChain, ChromaDB, MEAN web app, Python test CLI' },
    ],
    summary:
      'Software and Edge AI engineer studying Electrical and Electronics Engineering at Institut Teknologi Bandung (ranked 1 of 118, GPA 3.70 out of 4.00, 2026 Most Outstanding Student). Experienced in building modular Python AI inference pipelines, FastAPI and LangChain agentic workflows, computer vision dashboards, web applications, and enterprise data automation at Alcon. Certified in AMD ROCm, GitHub Copilot Pro (Proficient), MongoDB Vector Search Fundamentals, MongoDB Overview, and IBM SkillsBuild Cybersecurity Fundamentals, with 3rd Place at KSTI 2026 for AI-enabled ultra-low-power drone inspection chip design.',
    coverLetter: {
      date: 'December 4, 2026',
      subject: 'Application for Software Engineer Role - Python, AI Systems, Backend, and Automation',
      salutation: 'Dear Hiring Team,',
      paragraphs: [
        'I am excited to apply for the Software Engineer role at your organization. I am an Electrical and Electronics Engineering student at Institut Teknologi Bandung (ranked first of 118 students, GPA 3.70 out of 4.00) who builds reliable, modular software spanning Edge AI inference, backend APIs, data pipelines, and developer tooling.',
        'In my current role as Junior Edge AI Engineer at ITB, I architect testable Python sensing pipelines integrating hardware data acquisition, preprocessing, TensorFlow and YAMNet inference, and performance evaluation across latency, memory usage, and model caching. During my internship at Alcon, I delivered production-data automation that unified more than 40 Excel workbooks into a single standardized operational dataset with real-time automated notifications built on Power Apps and Power Automate.',
        'Across engineering projects, I regularly connect AI models with practical software interfaces: I built an agentic RTL generation and retrieval pipeline with FastAPI, Pydantic, PyTorch, LangChain, and ChromaDB that won IEEE SSCS Chipathon 2025, developed a YOLO11n and ByteTrack vehicle monitoring dashboard in Python and Streamlit, created a private mobile-friendly election web application for HME ITB using the MEAN stack, and built a command-line Python regression framework for automated simulation reporting. In November 2026, my team also won 3rd Place at the KSTI 2026 Hackathon Award for GARDA, an ultra-low-power semiconductor chip designed to support inspection drone reliability through applied artificial intelligence (AI).',
        'To stay sharp across modern cloud, AI, and security practices, I recently earned verified Credly credentials in AMD ROCm Certified Associate, GitHub Copilot Pro Badge (Proficient), MongoDB Vector Search Fundamentals, MongoDB Overview, and IBM SkillsBuild Cybersecurity Fundamentals. I would love to bring pragmatic software engineering, strong debugging discipline, and fast execution to your team.',
      ],
      closing: 'Sincerely,',
    },
    pdfFiles: {
      full: '/resume/William-Anthony-Resume-Full-SWE.pdf',
      'two-page': '/resume/William-Anthony-Resume-2Page-SWE.pdf',
      'one-page': '/resume/William-Anthony-Resume-1Page-SWE.pdf',
      'cover-letter': '/resume/William-Anthony-Cover-Letter-SWE.pdf',
    },
  },
}

export const resumeExperiences: ResumeExperienceItem[] = [
  {
    id: 'edge-ai',
    title: 'Junior Edge AI Engineer, Computer Vision and Audio',
    organization: 'Institut Teknologi Bandung',
    dates: 'Sep 2026 - Present',
    meta: 'Part-time, Hybrid, Bandung, Indonesia',
    summary:
      'Build Python and embedded proof-of-concept systems for real-world audio and visual sensing, from acquisition and preprocessing to model deployment, evaluation, and result analysis.',
    bullets: [
      'Develop microphone-based sensing pipelines with INMP441, I2S, ESP32-S3, USB CDC, and Raspberry Pi.',
      'Integrate YAMNet and TensorFlow models for environmental sound classification and evaluate model behavior using recorded WAV datasets and synthetic signals.',
      'Design modular, testable components for acquisition, preprocessing, inference, and analysis, validating behavior across the end-to-end sensing pipeline.',
      'Evaluate deployment latency, memory use, model caching, and real-time performance on embedded platforms.',
    ],
    category: 'professional',
    tracks: ['generalist', 'swe', 'dv'],
    includeInOnePage: ['generalist', 'swe'],
    includeInTwoPage: ['generalist', 'swe', 'dv'],
  },
  {
    id: 'microelectronics',
    title: 'RTL Design Engineer',
    organization: 'Microelectronics Center of Institut Teknologi Bandung',
    dates: 'Sep 2026 - Present',
    meta: 'Full-time, On-site, Bandung, West Java, Indonesia',
    summary:
      'Engineer and verify synthesizable SystemVerilog hardware for embedded signal-processing applications with end-to-end implementation on the ZCU104 FPGA board.',
    bullets: [
      'Reduced FPGA DSP block usage by 77% by sharing arithmetic hardware for echo and reverberation, then verified bit-identical outputs across 24,000 test samples.',
      'Develop RTL microarchitecture, datapaths, and controllers for synchronous digital signal-processing systems.',
      'Build self-checking verification flows and analyze functional behavior and performance before FPGA validation.',
      'Completed end-to-end RTL implementation on the ZCU104 FPGA board with an I2S2 audio converter within two months, from microarchitecture and verification through FPGA validation.',
    ],
    category: 'professional',
    tracks: ['generalist', 'dv', 'swe'],
    includeInOnePage: ['generalist', 'dv'],
    includeInTwoPage: ['generalist', 'dv', 'swe'],
  },
  {
    id: 'tiny-tapeout',
    title: 'RTL Functional Verification Engineer',
    organization: 'Tiny Tapeout',
    dates: 'Oct 2026',
    meta: 'Freelance, Remote',
    summary:
      'Completed a specification-led APB-controlled SPI Master verification engagement using SystemVerilog, SVA, functional coverage, and Python regressions.',
    bullets: [
      'Architected a modular SystemVerilog testbench with constrained stimulus generation, protocol monitors, an independent reference model, and a self-checking scoreboard.',
      'Verified register access, CPOL and CPHA modes, bit ordering, resets, and back-to-back transfers with automated Python regressions and structured coverage gap reporting.',
    ],
    category: 'freelance',
    tracks: ['dv', 'generalist', 'swe'],
    includeInOnePage: ['dv'],
    includeInTwoPage: ['dv', 'generalist'],
  },
  {
    id: 'alcon',
    title: 'Product Consumables Intern',
    organization: 'Alcon',
    dates: 'Jul 2026 - Aug 2026',
    meta: 'Internship, On-site, Batam, Indonesia',
    summary:
      'Delivered production-data automation during a manufacturing internship, consolidating more than 40 Excel sheets into a standardized operational dataset.',
    bullets: [
      'Consolidated more than 40 production Excel sheets into a standardized dataset using Power Apps, Power Automate, and Excel.',
      'Developed dashboard data flows against user requirements to make production information easier to review and maintain.',
      'Implemented automated notification flows for production operations and presented the completed workflow at the final internship presentation.',
    ],
    category: 'professional',
    tracks: ['generalist', 'swe', 'dv'],
    includeInOnePage: ['generalist', 'swe'],
    includeInTwoPage: ['generalist', 'swe', 'dv'],
  },
  {
    id: 'electronics-coordinator',
    title: 'Electronics II Laboratory Coordinator',
    organization: 'Institut Teknologi Bandung',
    dates: 'Sep 2026 - Present',
    meta: 'Part-time, On-site, Bandung, Indonesia',
    bullets: [
      'Coordinate Electronics II laboratory delivery for 111 students and train and supervise 12 assistants, maintaining approximately one assistant per nine students.',
      'Translate learning outcomes into project requirements, circuit constraints, instrumentation, deliverables, troubleshooting procedures, and assessment criteria.',
      'Oversee more than 10 analog electronics areas including feedback, active filters, oscillators, converters, current mirrors, differential amplifiers, and cascode circuits.',
    ],
    category: 'research-teaching',
    tracks: ['generalist', 'dv', 'swe'],
    includeInTwoPage: ['generalist'],
  },
  {
    id: 'partial-discharge',
    title: 'Research Assistant in Partial-Discharge Detection',
    organization: 'Institut Teknologi Bandung',
    dates: 'Feb 2025 - Feb 2026',
    meta: 'Part-time, On-site, Bandung, Indonesia',
    bullets: [
      'Conducted MATLAB modeling and Verilog signal-processing research under Prof. Nana Sutisna.',
      'Built a 16-bit peak detector with CSV-to-MEM conversion for FPGA simulation and designed an 8,192-point decimation-in-time FFT for high-resolution frequency analysis.',
    ],
    category: 'research-teaching',
    tracks: ['dv', 'generalist', 'swe'],
    includeInOnePage: ['dv'],
    includeInTwoPage: ['dv', 'generalist'],
  },
  {
    id: 'digital-lecturer',
    title: 'Digital Systems Assistant Lecturer',
    organization: 'Institut Teknologi Bandung',
    dates: 'Sep 2025 - Jan 2026',
    meta: 'Part-time, On-site, Bandung, Indonesia',
    bullets: [
      'Instructed more than 50 students in VHDL, RTL methodology, finite-state machines, processes, and entity-architecture design, teaching ModelSim testbenches, waveform inspection, and timing and logic debugging.',
      'Supervised CORDIC and 64-point FFT projects including synthesis, pin assignment, timing and resource analysis, and Cyclone IV deployment in Intel Quartus Prime Standard 24.1.',
    ],
    category: 'research-teaching',
    tracks: ['dv', 'generalist', 'swe'],
    includeInTwoPage: ['dv'],
  },
  {
    id: 'programming-assistant',
    title: 'Programming Problem Solving Course Assistant',
    organization: 'Institut Teknologi Bandung',
    dates: 'Feb 2026 - Jun 2026',
    meta: 'Full-time, On-site, Bandung, Indonesia',
    bullets: [
      'Taught more than 40 students C programming and Arduino integration through lectures, case studies, practical exercises, and team projects.',
      'Guided problem decomposition, technical tradeoffs, testing, and debugging while supporting assignments and examinations with constructive feedback.',
    ],
    category: 'research-teaching',
    tracks: ['swe', 'generalist', 'dv'],
    includeInOnePage: ['swe'],
    includeInTwoPage: ['swe', 'generalist'],
  },
  {
    id: 'circuits-assistant',
    title: 'Electric Circuits Laboratory Assistant',
    organization: 'Institut Teknologi Bandung',
    dates: 'Sep 2025 - Present',
    meta: 'Part-time, On-site, Bandung, Indonesia',
    bullets: [
      'Mentor more than 60 students in circuit theory, LTspice simulation, oscilloscope operation, filters, operational amplifiers, and debugging to validate theoretical, simulated, and measured results.',
      'Selected as the youngest and only third-year assistant on a 17-member team and voted Favorite Assistant.',
    ],
    category: 'research-teaching',
    tracks: ['generalist', 'dv', 'swe'],
  },
  {
    id: 'digital-lab',
    title: 'Digital Systems Laboratory Assistant',
    organization: 'Institut Teknologi Bandung',
    dates: 'Sep 2025 - Jan 2026',
    meta: 'Part-time, Remote, Bandung, Indonesia',
    bullets: [
      'Led FPGA laboratory sessions for more than 40 students using Intel Quartus Prime and Terasic DE10-Lite, guiding frequency dividers, finite-state machines, UART interfaces, and live hardware and code debugging.',
      'Selected as the youngest and only third-year assistant on a 15-member team.',
    ],
    category: 'research-teaching',
    tracks: ['dv', 'generalist', 'swe'],
  },
  {
    id: 'ieee-chipathon-role',
    title: 'Chipathon 2025 Tapeout Contributor',
    organization: 'IEEE Solid-State Circuits Society Central Illinois Section Chapter',
    dates: 'Jul 2025 - Dec 2025',
    meta: 'International Program, Remote',
    bullets: [
      'Contributed digital signal-processing control and digital-track integration for a three-qubit Quantum Fourier Transform chip on GF180MCU through an international tapeout program.',
    ],
    category: 'research-teaching',
    tracks: ['dv', 'generalist', 'swe'],
  },
]

export const resumeProjects: ResumeProjectItem[] = [
  {
    id: 'garda',
    title: 'GARDA - Ultra-Low-Power AI Semiconductor Chip for Inspection Drones (3rd Place, KSTI 2026)',
    dates: 'Nov 2026',
    href: KSTI_NEWS_URL,
    description:
      'Designed an ultra-low-power semiconductor chip with Team Isee Design to support inspection drone reliability through the application of artificial intelligence (AI) technology. Earned 3rd Place in the Hackathon Award at KSTI 2026 hosted by Kemdiktisaintek at Institut Teknologi Sepuluh Nopember (ITS) Surabaya.',
    technologies: 'Semiconductor Architecture, Ultra-Low-Power Design, Edge AI, Drone Inspection Systems, RTL Design.',
    tracks: ['generalist', 'dv', 'swe'],
    includeInOnePage: ['generalist', 'dv', 'swe'],
    includeInTwoPage: ['generalist', 'dv', 'swe'],
  },
  {
    id: 'gan',
    title: 'Signed INT8 GAN Accelerator - RTL to GDSII (Accepted Paper, APSIPA ASC 2026)',
    dates: '2026',
    href: candidateHeader.paperUrl,
    description:
      'Implemented a structural 4-by-4 processing-element array with SRAM buffers and a serial host interface on GF180MCU. Verified RTL and post-route behavior bit-for-bit across a 784-pixel image, achieving 0.8 GOPS at 25 MHz with zero DRC, LVS, XOR, and antenna violations across 9 static timing corners. Accepted paper at APSIPA ASC 2026, Paper ID 1571326725.',
    technologies: 'SystemVerilog, GF180MCU, SRAM Macros, Physical Implementation, Static Timing Analysis.',
    tracks: ['generalist', 'dv'],
    includeInOnePage: ['generalist', 'dv'],
    includeInTwoPage: ['generalist', 'dv'],
  },
  {
    id: 'igor',
    title: 'IGOR - Indonesian Gated Onboard Robotics (2nd Place, PERURI Chip Hackathon 2026)',
    dates: 'Oct 2026',
    href: IGOR_URL,
    description:
      'Designed an eight-lane FPGA neural accelerator for mobile robotics achieving 138.32 microseconds inference at 50 MHz, 256 reference vectors with zero mismatches, and 98 of 98 successful Jetson-to-FPGA UART requests. Developed an IHP 130 nm ASIC input and output engine proof of concept alongside the FPGA neural core.',
    technologies: 'Verilog, Cyclone V, Fixed-Point Inference, Python, UART, IHP 130 nm.',
    tracks: ['generalist', 'dv', 'swe'],
    includeInOnePage: ['dv'],
    includeInTwoPage: ['generalist', 'dv'],
  },
  {
    id: 'qft',
    title: 'Three-Qubit Quantum Fourier Transform Agentic Tapeout (Winner, IEEE SSCS Chipathon 2025)',
    dates: 'Dec 2025',
    description:
      'Contributed DSP control, retrieval integration, and digital-track automation with Team D22 Chipster in IEEE SSCS Chipathon 2025. Built an agentic prompt-to-GDSII pipeline connecting reference retrieval, RTL generation, validation, and physical-design feedback for a completed GF180 tapeout.',
    technologies: 'FastAPI, Pydantic, PyTorch, LangChain, ChromaDB, OpenLane 2.',
    tracks: ['swe', 'generalist', 'dv'],
    includeInOnePage: ['swe'],
    includeInTwoPage: ['swe', 'generalist'],
  },
  {
    id: 'b200',
    title: 'B200 Computer Vision Traffic Monitoring Platform',
    dates: '2026',
    href: '/projects/b200/replay.html',
    description:
      'Built an end-to-end computer vision vehicle detection, tracking, and inspection platform using YOLO11n, ByteTrack, OpenCV, and Streamlit, linking bounding boxes, timestamps, and track IDs for interactive street video verification and photo inference.',
    technologies: 'Python, YOLO11n, ByteTrack, OpenCV, Streamlit.',
    tracks: ['swe', 'generalist'],
    includeInOnePage: ['swe'],
    includeInTwoPage: ['swe'],
  },
  {
    id: 'rtl-regression',
    title: 'Automated FPGA and RTL Regression CLI Framework',
    dates: '2026',
    description:
      'Engineered a Python command-line test automation tool for RTL simulations that handles test discovery, simulation execution, log parsing, pass and fail tracking, and consolidated verification reporting.',
    technologies: 'Python, CLI Automation, RTL Simulation, Verification Reporting.',
    tracks: ['swe', 'dv', 'generalist'],
    includeInTwoPage: ['swe', 'dv'],
  },
  {
    id: 'ucie',
    title: 'UCIe 3.0 Protocol Specification Verifier (In Progress)',
    dates: '2026 - Present',
    description:
      'Developing a specification verification plan and lightweight SystemVerilog environment targeting link-training deskew behavior, fault injection, and traceable recovery checking.',
    technologies: 'SystemVerilog, SVA, Protocol Monitors, Functional Coverage, Python.',
    tracks: ['dv'],
    includeInTwoPage: ['dv'],
  },
  {
    id: 'iot-noise',
    title: 'Outdoor IoT Acoustic Monitoring and Calibration Pipeline',
    dates: '2026',
    description:
      'Integrated embedded sensing, MQTT transport, Telegraf ingestion, InfluxDB time-series storage, and Grafana visualization calibrated against a reference sound-level meter.',
    technologies: 'ESP32-S3, Raspberry Pi 4, MQTT, Telegraf, InfluxDB, Grafana.',
    tracks: ['swe', 'generalist'],
  },
  {
    id: 'fpga-gan',
    title: 'FPGA-Based Programmable Wasserstein GAN',
    dates: '2026',
    description:
      'Implemented a programmable MLP-based Wasserstein GAN on PYNQ-Z1 FPGA coordinated with Python to generate MNIST handwritten digits and MIDI music sequences.',
    technologies: 'PYNQ-Z1, SystemVerilog, Python, WGAN, MLP.',
    tracks: ['generalist', 'dv'],
  },
  {
    id: 'hme-election',
    title: 'HME ITB Mobile-Friendly Private Election Web Platform',
    dates: 'Nov 2024 - Feb 2025',
    description:
      'Developed the front-end and mobile-responsive voting workflow for the HME ITB President 2025 to 2026 private election using the MEAN web stack.',
    technologies: 'JavaScript, MongoDB, Express, Angular, Node.js, Responsive Web UI.',
    tracks: ['swe', 'generalist'],
    includeInTwoPage: ['swe'],
  },
]

export const resumeSkills: ResumeSkillRow[] = [
  {
    label: 'Digital Design and Verification',
    items:
      'SystemVerilog, Verilog, VHDL, RTL Microarchitecture, Pipelining, Finite-State Machines, Self-Checking Testbenches, SVA, Functional Coverage, ModelSim, Intel Quartus Prime, FPGA Validation.',
    priorityByTrack: { generalist: 1, dv: 1, swe: 4 },
  },
  {
    label: 'IC Implementation and Semiconductor Systems',
    items:
      'LibreLane, OpenLane, OpenROAD, GF180MCU, IHP 130 nm, Static Timing Analysis, DRC, LVS, Antenna Closure, Cadence Virtuoso, Ultra-Low-Power Semiconductor Design.',
    priorityByTrack: { generalist: 2, dv: 2, swe: 5 },
  },
  {
    label: 'Software Engineering, APIs and Databases',
    items:
      'Python, C, C++, TypeScript, JavaScript, SQL, MongoDB, Atlas Vector Search, FastAPI, Pydantic, Streamlit, MEAN Stack, Git, GitHub Copilot, Cybersecurity Fundamentals.',
    priorityByTrack: { generalist: 4, dv: 4, swe: 1 },
  },
  {
    label: 'Edge AI, GPU Compute, Data and Automation',
    items:
      'AMD ROCm, TensorFlow, PyTorch, YAMNet, YOLO11n, OpenCV, LangChain, ChromaDB, Pandas, Power Apps, Power Automate, Excel, MQTT, InfluxDB, Grafana.',
    priorityByTrack: { generalist: 3, dv: 3, swe: 2 },
  },
  {
    label: 'Embedded Hardware and Digital Signal Processing',
    items: 'Raspberry Pi, ESP32-S3, Arduino, INMP441, I2S, USB CDC, UART, MATLAB, Fixed-Point Arithmetic, FFT, CORDIC.',
    priorityByTrack: { generalist: 5, dv: 5, swe: 3 },
  },
]

export const resumeCertifications: ResumeCertItem[] = [
  {
    title: 'AMD ROCm Certified Associate',
    meta: 'AMD AI Academy via Credly, Issued Dec 2026, Valid through Dec 2028, Credential ID 505fb2ed-c108-4b48-8ebe-afd698a66fcf',
    href: '/evidence/amd-rocm-certified-associate.pdf',
    featured: true,
  },
  {
    title: 'GitHub Copilot Pro Badge (Proficient)',
    meta: 'Microsoft and GitHub via Credly, 2026',
    featured: true,
  },
  {
    title: 'Vector Search Fundamentals',
    meta: 'MongoDB University via Credly, 2026',
    featured: true,
  },
  {
    title: 'MongoDB Overview',
    meta: 'MongoDB University via Credly, 2026',
    featured: true,
  },
  {
    title: 'Cybersecurity Fundamentals',
    meta: 'IBM SkillsBuild via Credly, 2026',
    featured: true,
  },
  {
    title: 'SoC Verification using SystemVerilog',
    meta: 'Udemy, Engineering Verification Credential',
  },
  {
    title: 'IEEE Self Sensing Processor Systems and IEEE Innovation at Work (PDH)',
    meta: 'IEEE Educational Activities, Feb and Apr 2026, IDs 175679272 and 180904172',
  },
  {
    title: 'Industrial Instrumentation Level I and Winter School in Advanced Electronics',
    meta: 'Toyota Indonesia (TMMIN) and 72-hour TUSUR and ITB Program (Mar 2025)',
  },
  {
    title: 'Software, Mathematics and Communication Credentials',
    meta: 'HackerRank JavaScript Intermediate, HackerRank Python Basic, Wolfram U Discrete Mathematics and Calculus, freeCodeCamp Responsive Web Design, SBM ITB Global Interconnected Communication (Highest Score 86.66, Grade A), EFSET English 81 out of 100 Proficient',
  },
]

export const resumeAwards: ResumeAwardItem[] = [
  {
    title: '3rd Place, KSTI 2026 Hackathon Award (Nov 2026)',
    detail:
      'Kemdiktisaintek, Institut Teknologi Sepuluh Nopember (ITS) Surabaya. Designed GARDA with Team Isee Design, an ultra-low-power semiconductor chip engineered to support inspection drone reliability through applied artificial intelligence (AI).',
    href: KSTI_NEWS_URL,
    featured: true,
  },
  {
    title: '2nd Place, PERURI Chip Hackathon 2026 (Oct 2026)',
    detail:
      'PERURI, Team iSeeDesignITB, IGOR FPGA neural accelerator for mobile robotics. Also awarded 1st Place in PERURI Chip Hackathon Minigames 2026.',
    featured: true,
  },
  {
    title: 'Most Outstanding Electrical and Electronics Engineering Student 2026',
    detail: 'Institut Teknologi Bandung, ranked 1 of 118 students.',
    featured: true,
  },
  {
    title: 'Winner, IEEE SSCS Chipathon 2025 (2025)',
    detail: 'IEEE Solid-State Circuits Society, agentic AI workflow and GF180 chip design contribution.',
    featured: true,
  },
  {
    title: 'Ganesha Awardee (2024 and 2025)',
    detail: 'Institut Teknologi Bandung, two-time recipient.',
    featured: true,
  },
  {
    title: 'Competitive Academics and Chess Honors',
    detail: '3rd Place Team Category USU International Chess Championship 2024, Gold Medal KTO Mathematics 2023, Silver Medal KTO Mathematics 2025, OPSI Gold Medals in Informatics, Mathematics, and English 2023.',
  },
]

export const leadershipEntries = [
  {
    organization: 'Himpunan Mahasiswa Elektroteknik (HME) ITB',
    role: 'Web Developer',
    dates: 'Nov 2024 - Feb 2025',
    detail: 'Built the mobile-friendly private voting website for the HME ITB President 2025 to 2026 election using the MEAN stack.',
  },
  {
    organization: 'OSKM ITB 2024',
    role: 'Front-End Developer',
    dates: 'Jul 2024 - Sep 2024',
    detail: 'Developed responsive front-end web interfaces for ITB campus orientation.',
  },
  {
    organization: 'Keluarga Mahasiswa Buddhis Dhammanano ITB',
    role: 'Spiritual Division Officer, Teaching Method Staff and Physics Tutor',
    dates: 'Jul 2024 - Apr 2025',
    detail: 'Led student community programming and delivered structured physics tutoring.',
  },
  {
    organization: 'Perhimpunan Pelajar Sains Nasional (PPSN)',
    role: 'Teaching Officer and Local Coordinator',
    dates: 'Oct 2023 - Aug 2024',
    detail: 'Coordinated Bandung and Jatinangor operations for PPSN Mengajar and taught mathematics.',
  },
  {
    organization: 'Persatuan Catur Mahasiswa ITB and Google Developer Student Clubs',
    role: 'Inventory Staff, Event Organizer and Student Member',
    dates: 'Oct 2023 - Jan 2025',
    detail: 'Supported chess organization operations and Python machine-learning community sessions.',
  },
] as const

export const languageList = [
  'Indonesian (native and bilingual)',
  'English (full professional)',
  'Chinese (professional working proficiency, Duolingo)',
] as const
