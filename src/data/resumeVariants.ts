export type ResumeTrackId = 'generalist' | 'dv' | 'swe'
export type ResumeFormatId = 'full' | 'two-page' | 'one-page' | 'cover-letter'

export type ImpactBullet = {
  lead: string
  detail: string
}

export type ResumeExperienceItem = {
  id: string
  title: string
  organization: string
  dates: string
  meta: string
  bullets: ImpactBullet[]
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
  impactLead: string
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
  keyImpactStrip: ImpactBullet[]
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
    detail: 'Entered Electrical and Electronics Engineering at ITB, built campus election and orientation web apps, and earned first Ganesha Award.',
  },
  {
    year: '2025',
    phase: 'Research, Teaching and Global Tapeout',
    detail: 'Built 8,192-point FFT Verilog hardware for partial-discharge research, became youngest third-year lab assistant, and won IEEE SSCS Chipathon 2025.',
  },
  {
    year: '2026',
    phase: 'Industry Delivery and National Awards',
    detail: 'Automated 40+ sheets at Alcon, named ITB 2026 Most Outstanding Student, won 2nd at PERURI (IGOR) and 3rd at KSTI 2026 (GARDA), and earned AMD ROCm Certified Associate.',
  },
  {
    year: '2026 - 2027',
    phase: 'Dual Engineering Roles and Leadership',
    detail: 'Serving concurrently as Junior Edge AI Engineer, RTL Design Engineer (77% DSP block reduction on ZCU104), and Electronics II Lab Coordinator for 111 students.',
  },
] as const

export const resumeTracks: Record<ResumeTrackId, ResumeTrackMeta> = {
  generalist: {
    id: 'generalist',
    label: 'Full Generalist Engineer',
    shortLabel: 'Generalist',
    headline: 'Junior Edge AI Engineer, RTL Design Engineer, Digital Design and Verification',
    hrTagline: 'Ships end-to-end engineering from silicon RTL and FPGA hardware to Edge AI and automation software.',
    hrStory:
      'William combines #1-ranked academic rigor at ITB with verified execution across RTL hardware, FPGA bring-up, Python Edge AI, and manufacturing automation. Ready for multidisciplinary R&D, semiconductor systems, embedded AI, or rotational engineering teams.',
    hrProofPoints: [
      { metric: '77% Less DSP', label: 'ZCU104 Hardware Impact', context: 'Shared echo and reverb math, verified across 24,000 samples' },
      { metric: '#1 of 118', label: 'ITB Academic Rank', context: 'GPA 3.70 out of 4.00 and 2026 Most Outstanding Student' },
      { metric: '3rd Place', label: 'KSTI 2026 Hackathon', context: 'GARDA ultra-low-power AI chip for inspection drones' },
      { metric: '40+ Sheets', label: 'Alcon Data Automation', context: 'Standardized dataset and real-time manufacturing alerts' },
    ],
    summary:
      'Electrical and Electronics Engineering student at Institut Teknologi Bandung (Rank 1 of 118, GPA 3.70 out of 4.00, ITB 2026 Most Outstanding Student) serving concurrently as Junior Edge AI Engineer and RTL Design Engineer after completing a manufacturing automation internship at Alcon. Proven end-to-end builder across synthesizable SystemVerilog, FPGA and GF180MCU ASIC verification, Python Edge AI sensing, and operational automation. AMD ROCm Certified Associate and 3rd Place winner at KSTI 2026 (GARDA).',
    keyImpactStrip: [
      {
        lead: 'Hardware Efficiency Proof:',
        detail: 'Reduced FPGA DSP block usage by 77% on ZCU104 with bit-identical outputs across 24,000 test samples, and cut GF180MCU GAN buffer area by 77% with 0 sign-off violations (APSIPA ASC 2026 accepted paper).',
      },
      {
        lead: 'National Silicon and AI Recognition:',
        detail: 'Won 3rd Place at KSTI 2026 Hackathon (GARDA ultra-low-power AI chip for inspection drones), 2nd Place at PERURI Chip Hackathon 2026 (IGOR), and Winner of IEEE SSCS Chipathon 2025.',
      },
      {
        lead: 'Industry Delivery and Leadership:',
        detail: 'Automated 40+ manufacturing Excel sheets at Alcon and direct Electronics II laboratory execution for 111 students and 12 assistants at ITB.',
      },
    ],
    coverLetter: {
      date: 'December 6, 2026',
      subject: 'Application for Engineering Role - Hardware, Edge AI, and Systems Engineering',
      salutation: 'Dear Hiring Team,',
      paragraphs: [
        'I am writing to express my interest in joining your engineering team upon graduating in August 2027 (available full-time starting September 2027). I am a final-stage Electrical and Electronics Engineering student at Institut Teknologi Bandung (ITB), ranked first of 118 students with a 3.70 out of 4.00 GPA and honored as ITB 2026 Most Outstanding Electrical and Electronics Engineering Student.',
        'Across hardware, Edge AI, and industry internships, I focus on verifiable impact. At the Microelectronics Center of ITB, I reduced FPGA DSP block usage by 77% by sharing arithmetic hardware for echo and reverberation, verified bit-identical outputs across 24,000 test samples, and completed end-to-end ZCU104 FPGA bring-up within two months. Concurrently, as a Junior Edge AI Engineer, I architect modular Python sensing pipelines combining ESP32-S3, Raspberry Pi, and TensorFlow YAMNet models with latency and memory profiling. During my internship at Alcon, I consolidated more than 40 fragmented production Excel sheets into one standardized dataset with automated operational alerts using Power Apps and Power Automate.',
        'In November 2026, my team Isee Design earned 3rd Place in the KSTI 2026 Hackathon Award hosted by Kemdiktisaintek at ITS Surabaya for GARDA, an ultra-low-power semiconductor chip designed to support inspection drone reliability through the application of artificial intelligence (AI) technology. I also won 2nd Place at PERURI Chip Hackathon 2026 with the IGOR FPGA neural accelerator (138.32 microseconds inference, 256 vectors with zero mismatches), won IEEE SSCS Chipathon 2025, and had my RTL-to-GDSII INT8 GAN accelerator paper accepted at APSIPA ASC 2026. I reinforced this engineering foundation with verified Credly credentials including AMD ROCm Certified Associate, GitHub Copilot Pro Badge (Proficient), MongoDB Vector Search Fundamentals, MongoDB Overview, and IBM SkillsBuild Cybersecurity Fundamentals.',
        'Beyond individual technical output, I coordinate the Electronics II laboratory for 111 students and supervise 12 assistants at ITB. I welcome the opportunity to bring disciplined execution, measurable engineering impact, and cross-domain problem solving to your team. Thank you for your time and consideration.',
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
      'William treats verification as a first-class engineering craft: modular SystemVerilog testbenches, SVA, functional coverage, independent reference models, self-checking scoreboards, and Python regressions backed by ZCU104, GF180MCU, and IHP 130 nm hardware proof.',
    hrProofPoints: [
      { metric: '24,000 Samples', label: 'Bit-Identical FPGA Proof', context: '77% DSP block reduction verified bit-for-bit on ZCU104' },
      { metric: '0 Violations', label: 'GF180MCU Physical Sign-Off', context: '784-pixel bit-exact post-route GAN across 9 STA corners' },
      { metric: 'SVA + Coverage', label: 'Tiny Tapeout Verification', context: 'APB-SPI self-checking scoreboard and Python regressions' },
      { metric: '0 Mismatches', label: 'IGOR Hardware Validation', context: '256 reference vectors and 98 of 98 physical UART transfers' },
    ],
    summary:
      'Electrical and Electronics Engineering student at Institut Teknologi Bandung (Rank 1 of 118, GPA 3.70 out of 4.00) specializing in SystemVerilog RTL Design and Functional Verification. Builds specification-led verification environments with SVA, functional coverage, reference models, self-checking scoreboards, and Python regressions. Proven across 77% FPGA DSP optimization verified over 24,000 samples on ZCU104, bit-exact GF180MCU post-route verification (APSIPA ASC 2026), Tiny Tapeout SPI verification, and 3rd Place at KSTI 2026 (GARDA).',
    keyImpactStrip: [
      {
        lead: 'Bit-Exact Hardware Verification:',
        detail: 'Verified 77% DSP-reduced ZCU104 audio RTL across 24,000 bit-identical samples and closed GF180MCU GAN RTL-to-post-route equivalence across 784 pixels with 0 DRC, LVS, XOR, and antenna violations.',
      },
      {
        lead: 'Protocol Verification Methodology:',
        detail: 'Built modular APB-controlled SPI Master SystemVerilog testbench (SVA, functional coverage, independent reference model, scoreboard, Python regressions) for Tiny Tapeout.',
      },
      {
        lead: 'Silicon Competition Results:',
        detail: 'Earned 3rd Place at KSTI 2026 (GARDA ultra-low-power AI chip), 2nd Place at PERURI Chip Hackathon 2026 (IGOR 256 vectors with 0 mismatches), and Winner of IEEE SSCS Chipathon 2025.',
      },
    ],
    coverLetter: {
      date: 'December 6, 2026',
      subject: 'Application for Design Verification Engineer Role - SystemVerilog, SVA, and RTL Sign-Off',
      salutation: 'Dear Hiring Team,',
      paragraphs: [
        'I am writing to apply for the Design Verification Engineer role (graduating August 2027, available full-time September 2027). As a top-ranked Electrical and Electronics Engineering student at Institut Teknologi Bandung (rank 1 of 118, GPA 3.70 out of 4.00) and RTL Design Engineer at the ITB Microelectronics Center, I specialize in catching subtle protocol, timing, and architectural bugs before silicon tapeout or FPGA deployment.',
        'At the ITB Microelectronics Center, I reduced FPGA DSP block usage by 77% by sharing arithmetic hardware for echo and reverberation, verified bit-identical outputs across 24,000 test samples, and completed end-to-end ZCU104 FPGA bring-up within two months. In a freelance verification engagement for Tiny Tapeout, I architected a specification-driven SystemVerilog testbench for an APB-controlled SPI Master featuring constrained stimulus, protocol monitors, SystemVerilog Assertions (SVA), functional coverage, an independent reference model, and a self-checking scoreboard driven by automated Python regressions.',
        'My verification discipline carries through full physical sign-off. For my accepted APSIPA ASC 2026 paper on a signed INT8 GAN accelerator on GF180MCU, I cut result-buffer area by 77% and verified RTL and post-route gate behavior bit-for-bit across a 784-pixel image across 9 static timing corners with zero DRC, LVS, XOR, and antenna violations. For IGOR (2nd Place, PERURI Chip Hackathon 2026), our FPGA neural accelerator passed 256 reference vectors with zero mismatches and 98 of 98 physical Jetson-to-FPGA UART transfers. Most recently, I won 3rd Place at the KSTI 2026 Hackathon Award for designing GARDA, an ultra-low-power semiconductor chip designed to support inspection drone reliability through the application of artificial intelligence (AI) technology.',
        'Backed by verified Credly credentials including AMD ROCm Certified Associate, GitHub Copilot Pro Badge (Proficient), MongoDB Vector Search Fundamentals, MongoDB Overview, IBM SkillsBuild Cybersecurity Fundamentals, and SoC Verification using SystemVerilog, plus mentoring 90+ students in VHDL and ModelSim debugging, I am ready to contribute rigorous verification execution to your silicon team.',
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
      'William pairs strong software architecture fundamentals with measurable production impact across Python, TensorFlow, FastAPI, MongoDB Vector Search, JavaScript, and enterprise automation. Hardware depth makes him unusually effective at latency, memory, and reliability engineering.',
    hrProofPoints: [
      { metric: '40+ Sheets', label: 'Alcon Automation Impact', context: 'Unified operational data with real-time alert workflows' },
      { metric: 'End-to-End AI', label: 'Python Sensing Pipelines', context: 'TensorFlow YAMNet, YOLO11n, FastAPI, LangChain, ChromaDB' },
      { metric: '5 Credly Badges', label: 'Modern Software Stack', context: 'AMD ROCm, GitHub Copilot Pro, MongoDB Vector Search, IBM Security' },
      { metric: '#1 of 118', label: 'ITB Rank and Leadership', context: 'GPA 3.70 out of 4.00 and taught C programming to 40+ students' },
    ],
    summary:
      'Software and Edge AI engineer studying Electrical and Electronics Engineering at Institut Teknologi Bandung (Rank 1 of 118, GPA 3.70 out of 4.00, 2026 Most Outstanding Student). Builds modular Python AI inference pipelines, FastAPI and LangChain agentic services, computer vision dashboards, web applications, and enterprise data automation at Alcon. Certified in AMD ROCm, GitHub Copilot Pro (Proficient), MongoDB Vector Search Fundamentals, MongoDB Overview, and IBM SkillsBuild Cybersecurity Fundamentals, plus 3rd Place at KSTI 2026 (GARDA).',
    keyImpactStrip: [
      {
        lead: 'Enterprise Automation Impact:',
        detail: 'Consolidated 40+ fragmented production Excel sheets at Alcon into one standardized operational dataset with automated notification flows using Power Apps and Power Automate.',
      },
      {
        lead: 'Production AI and Backend Systems:',
        detail: 'Engineered modular Python Edge AI audio pipelines (TensorFlow, YAMNet), won IEEE Chipathon 2025 with a FastAPI, LangChain, and ChromaDB agentic backend, and shipped YOLO11n Streamlit tracking.',
      },
      {
        lead: 'Verified Modern Software Credentials:',
        detail: 'Earned AMD ROCm Certified Associate, GitHub Copilot Pro Badge (Proficient), MongoDB Vector Search Fundamentals, MongoDB Overview, and IBM SkillsBuild Cybersecurity Fundamentals via Credly.',
      },
    ],
    coverLetter: {
      date: 'December 6, 2026',
      subject: 'Application for Software Engineer Role - Python, AI Systems, Backend, and Automation',
      salutation: 'Dear Hiring Team,',
      paragraphs: [
        'I am excited to apply for the Software Engineer role (graduating August 2027, available full-time September 2027). I am an Electrical and Electronics Engineering student at Institut Teknologi Bandung (ranked first of 118 students, GPA 3.70 out of 4.00) who ships reliable, modular software across Edge AI inference, backend APIs, data pipelines, and developer automation.',
        'At ITB as a Junior Edge AI Engineer, I architect testable Python sensing pipelines integrating hardware acquisition, preprocessing, TensorFlow and YAMNet classification, and real-time latency, memory, and model-caching benchmarks. During my manufacturing internship at Alcon, I eliminated fragmented manual tracking across 40+ Excel workbooks by delivering a standardized operational dataset and automated notification workflows built on Power Apps and Power Automate.',
        'Across engineering projects, I connect AI models with practical software interfaces: I built an agentic retrieval and RTL generation backend using FastAPI, Pydantic, PyTorch, LangChain, and ChromaDB that won IEEE SSCS Chipathon 2025, shipped a YOLO11n and ByteTrack vehicle inspection dashboard in Python and Streamlit, developed a private mobile-friendly election platform for HME ITB with the MEAN stack, and built a Python CLI regression framework for automated test reporting. In November 2026, my team also earned 3rd Place at the KSTI 2026 Hackathon Award for GARDA, an ultra-low-power semiconductor chip designed to support inspection drone reliability through the application of artificial intelligence (AI) technology.',
        'I continuously sharpen my software craft with verified Credly credentials in AMD ROCm Certified Associate, GitHub Copilot Pro Badge (Proficient), MongoDB Vector Search Fundamentals, MongoDB Overview, and IBM SkillsBuild Cybersecurity Fundamentals. I would love to bring pragmatic engineering, clean architecture, and measurable execution to your team.',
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
    bullets: [
      {
        lead: 'Built real-time embedded audio sensing pipelines',
        detail: 'by integrating INMP441 I2S microphones, ESP32-S3, USB CDC streaming, and Raspberry Pi into repeatable Python proof-of-concept deployments.',
      },
      {
        lead: 'Deployed environmental sound classification models',
        detail: 'by integrating TensorFlow and YAMNet inference and benchmarking accuracy across recorded WAV datasets and synthetic test signals.',
      },
      {
        lead: 'Improved pipeline reliability and maintainability',
        detail: 'by refactoring acquisition, preprocessing, inference, and analysis into modular, independently testable Python components.',
      },
      {
        lead: 'Optimized on-device edge runtime budgets',
        detail: 'by profiling end-to-end inference latency, RAM consumption, and model caching behavior under real-time embedded constraints.',
      },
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
    bullets: [
      {
        lead: 'Reduced FPGA DSP block usage by 77%',
        detail: 'by sharing arithmetic hardware for echo and reverberation, then verified bit-identical outputs across 24,000 test samples.',
      },
      {
        lead: 'Delivered end-to-end ZCU104 FPGA audio hardware in 2 months',
        detail: 'by driving synthesizable SystemVerilog microarchitecture, self-checking simulation, and on-board I2S2 converter validation.',
      },
      {
        lead: 'Architected synchronous DSP datapaths and FSM controllers',
        detail: 'in SystemVerilog to sustain deterministic streaming throughput under strict FPGA resource and timing targets.',
      },
      {
        lead: 'Caught functional defects prior to hardware bring-up',
        detail: 'by building automated self-checking verification flows that compare RTL output streams against golden software references.',
      },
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
    bullets: [
      {
        lead: 'Eliminated protocol blind spots on an APB-controlled SPI Master',
        detail: 'by architecting a modular SystemVerilog testbench with stimulus generation, protocol monitors, an independent reference model, and a self-checking scoreboard.',
      },
      {
        lead: 'Automated regression tracking and sign-off reporting',
        detail: 'by building Python regression runners covering register access, CPOL and CPHA modes, bit ordering, resets, and back-to-back transfers with traceable coverage gap documentation.',
      },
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
    bullets: [
      {
        lead: 'Consolidated 40+ fragmented production Excel sheets',
        detail: 'into one standardized operational dataset using Power Apps, Power Automate, and Excel, removing manual cross-sheet reconciliation.',
      },
      {
        lead: 'Accelerated operational visibility for manufacturing teams',
        detail: 'by designing requirement-driven dashboard data flows and automated real-time alert notifications presented to site stakeholders.',
      },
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
      {
        lead: 'Directed end-to-end analog lab operations for 111 students and 12 assistants',
        detail: 'by setting a structured 1-to-9 mentorship ratio and standardizing grading rubrics, instrumentation procedures, and fault-diagnosis training.',
      },
      {
        lead: 'Oversaw 10+ analog circuit design domains',
        detail: 'covering feedback, active filters, oscillators, buck and boost converters, current mirrors, differential amplifiers, and cascode stages from LTspice simulation to bench measurement.',
      },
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
      {
        lead: 'Implemented an 8,192-point decimation-in-time FFT in Verilog',
        detail: 'translated from MATLAB research models under Prof. Nana Sutisna to enable high-resolution frequency-domain discharge detection on FPGA.',
      },
      {
        lead: 'Validated a 16-bit Verilog peak-detection hardware path',
        detail: 'by building a CSV-to-MEM test-vector pipeline for reproducible FPGA simulation and waveform verification.',
      },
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
      {
        lead: 'Trained 50+ engineering students in VHDL RTL and ModelSim verification',
        detail: 'by leading practical testbench authoring, waveform analysis, FSM design, and timing and logic debugging sessions.',
      },
      {
        lead: 'Guided CORDIC and 64-point FFT deployments to Cyclone IV FPGAs',
        detail: 'by supervising synthesis, pin assignment, timing closure, and resource utilization analysis in Intel Quartus Prime Standard 24.1.',
      },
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
      {
        lead: 'Taught C programming and Arduino embedded integration to 40+ students',
        detail: 'by leading lectures, engineering case studies, live debugging clinics, and team hardware-software projects.',
      },
      {
        lead: 'Improved student software engineering rigor',
        detail: 'by mentoring systematic problem decomposition, tradeoff evaluation, unit testing, and code reviews across exams and assignments.',
      },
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
      {
        lead: 'Voted Favorite Assistant while mentoring 60+ students',
        detail: 'in LTspice simulation, oscilloscope diagnostics, filter analysis, and operational amplifier hardware debugging as the youngest third-year assistant on a 17-member team.',
      },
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
      {
        lead: 'Led hands-on Terasic DE10-Lite FPGA labs for 40+ students',
        detail: 'guiding frequency dividers, FSMs, UART controllers, and live Quartus hardware debugging as the youngest assistant on a 15-member team.',
      },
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
      {
        lead: 'Contributed to a completed GF180MCU international tapeout',
        detail: 'by implementing DSP control and digital-track integration for a three-qubit Quantum Fourier Transform chip.',
      },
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
    impactLead: 'Won 3rd Place at KSTI 2026 National Hackathon (Kemdiktisaintek, ITS Surabaya)',
    description:
      'by designing GARDA with Team Isee Design, an ultra-low-power semiconductor chip engineered to support inspection drone reliability through the application of artificial intelligence (AI) technology.',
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
    impactLead: 'Cut result-buffer area by 77%, die area by 24%, and power by 18% with 0 sign-off violations',
    description:
      'by designing a structural 4-by-4 signed INT8 processing-element array on GF180MCU (SRAM macros reduced from 11 to 9), achieving 0.8 GOPS at 25 MHz and bit-exact post-route equivalence across 784 pixels and 9 STA corners (Paper ID 1571326725).',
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
    impactLead: 'Achieved 138.32 microsecond FPGA neural inference at 50 MHz with 0 mismatches',
    description:
      'by building an 8-lane Verilog neural accelerator across 74 sensor inputs, passing 256 reference vectors and 98 of 98 physical Jetson-to-FPGA UART requests, plus an IHP 130 nm ASIC input and output engine proof of concept.',
    technologies: 'Verilog, Cyclone V, Fixed-Point Inference, Python, UART, IHP 130 nm.',
    tracks: ['generalist', 'dv', 'swe'],
    includeInOnePage: [],
    includeInTwoPage: ['generalist', 'dv'],
  },
  {
    id: 'qft',
    title: 'Three-Qubit Quantum Fourier Transform Agentic Tapeout (Winner, IEEE SSCS Chipathon 2025)',
    dates: 'Dec 2025',
    impactLead: 'Won IEEE SSCS Chipathon 2025 with a completed GF180 prompt-to-GDSII tapeout',
    description:
      'by integrating DSP control and an agentic software pipeline (FastAPI, Pydantic, PyTorch, LangChain, ChromaDB, OpenLane 2) linking reference retrieval, RTL generation, verification, and physical-design feedback.',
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
    impactLead: 'Delivered traceable frame-by-frame vehicle detection and tracking review',
    description:
      'by integrating YOLO11n, ByteTrack, OpenCV, and a Streamlit inspection dashboard linking bounding boxes, timestamps, and track IDs across street footage and uploaded photos.',
    technologies: 'Python, YOLO11n, ByteTrack, OpenCV, Streamlit.',
    tracks: ['swe', 'generalist'],
    includeInOnePage: ['swe'],
    includeInTwoPage: ['swe'],
  },
  {
    id: 'rtl-regression',
    title: 'Automated FPGA and RTL Regression CLI Framework',
    dates: '2026',
    impactLead: 'Standardized multi-test RTL simulation regressions and failure triage',
    description:
      'by developing a Python CLI harness automating test discovery, simulator invocation, log parsing, and consolidated pass and fail verification reports.',
    technologies: 'Python, CLI Automation, RTL Simulation, Verification Reporting.',
    tracks: ['swe', 'dv', 'generalist'],
    includeInTwoPage: ['swe', 'dv'],
  },
  {
    id: 'ucie',
    title: 'UCIe 3.0 Protocol Specification Verifier (In Progress)',
    dates: '2026 - Present',
    impactLead: 'Targeting automated link-training deskew and fault-recovery verification',
    description:
      'by building a specification verification plan and lightweight SystemVerilog environment with SVA protocol monitors, fault injection, and functional coverage.',
    technologies: 'SystemVerilog, SVA, Protocol Monitors, Functional Coverage, Python.',
    tracks: ['dv'],
  },
  {
    id: 'iot-noise',
    title: 'Outdoor IoT Acoustic Monitoring and Calibration Pipeline',
    dates: '2026',
    impactLead: 'Delivered a reference-calibrated field acoustic telemetry stack',
    description:
      'by connecting ESP32-S3 and Raspberry Pi 4 sensing nodes over MQTT, Telegraf, InfluxDB time-series storage, and Grafana dashboards validated against a reference sound-level meter.',
    technologies: 'ESP32-S3, Raspberry Pi 4, MQTT, Telegraf, InfluxDB, Grafana.',
    tracks: ['swe', 'generalist'],
  },
  {
    id: 'fpga-gan',
    title: 'FPGA-Based Programmable Wasserstein GAN',
    dates: '2026',
    impactLead: 'Executed generative image and MIDI synthesis on reconfigurable hardware',
    description:
      'by mapping a programmable MLP Wasserstein GAN onto a PYNQ-Z1 FPGA orchestrated with Python for MNIST digits and music generation.',
    technologies: 'PYNQ-Z1, SystemVerilog, Python, WGAN, MLP.',
    tracks: ['generalist', 'dv'],
  },
  {
    id: 'hme-election',
    title: 'HME ITB Mobile-Friendly Private Election Web Platform',
    dates: 'Nov 2024 - Feb 2025',
    impactLead: 'Shipped a private mobile-responsive student election voting web app',
    description:
      'by building the front-end and voting workflow for the HME ITB President 2025 to 2026 election using the MEAN web stack.',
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
    label: 'Embedded Hardware and DSP',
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
