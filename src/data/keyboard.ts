export type KeyboardDeckId = 'ai' | 'hardware' | 'software'
export type KeyboardRgbMode = 'cyber' | 'rainbow' | 'orange' | 'pulse'

export type KeyboardSkill = {
  id: string
  legend: string
  name: string
  icon: string
  color: string
  shortcut: string
  capability: string
  detail: string
}

export type KeyboardDeck = {
  id: KeyboardDeckId
  label: string
  caseColor: string
  plateColor: string
  glowColor: string
  skills: KeyboardSkill[]
}

export const keyboardDecks: Record<KeyboardDeckId, KeyboardDeck> = {
  ai: {
    id: 'ai',
    label: 'AI and Agents',
    caseColor: '#121927',
    plateColor: '#ff6b35',
    glowColor: '#66d9d2',
    skills: [
      { id: 'claude', legend: 'Claude', name: 'Claude', icon: '/icons/lobe-claude-color.svg', color: '#d97757', shortcut: 'q', capability: 'edge-ai', detail: 'Long context reasoning, architecture planning, and verification review.' },
      { id: 'claudecode', legend: 'ClaudeCode', name: 'Claude Code', icon: '/icons/lobe-claudecode-color.svg', color: '#d97757', shortcut: 'w', capability: 'software', detail: 'Terminal native agentic coding for RTL scripting and full stack builds.' },
      { id: 'chatgpt', legend: 'ChatGPT', name: 'ChatGPT', icon: '/icons/lobe-openai.svg', color: '#10a37f', shortcut: 'e', capability: 'software', detail: 'Rapid prototyping, technical specification synthesis, and debugging.' },
      { id: 'codex', legend: 'Codex', name: 'Codex', icon: '/icons/lobe-codex-color.svg', color: '#3b82f6', shortcut: 'r', capability: 'software', detail: 'Automated code generation, refactoring, and test automation loops.' },
      { id: 'antigravity', legend: 'Antigravity', name: 'Antigravity', icon: '/icons/lobe-antigravity-color.svg', color: '#3186ff', shortcut: 't', capability: 'software', detail: 'Multi step agentic workspace for web, hardware documentation, and QA.' },
      { id: 'gemini', legend: 'Gemini', name: 'Gemini', icon: '/icons/lobe-gemini-color.svg', color: '#4285f4', shortcut: 'a', capability: 'edge-ai', detail: 'Multimodal model workflows spanning vision, audio, and code analysis.' },
      { id: 'deepseek', legend: 'DeepSeek', name: 'DeepSeek', icon: '/icons/lobe-deepseek-color.svg', color: '#4d6bfe', shortcut: 's', capability: 'edge-ai', detail: 'Open weight reasoning and math verification for algorithm exploration.' },
      { id: 'baidu', legend: 'Baidu', name: 'Baidu AI', icon: '/icons/lobe-baidu-color.svg', color: '#2932e1', shortcut: 'd', capability: 'edge-ai', detail: 'Chinese AI ecosystem exploration alongside Wenxin foundation models.' },
      { id: 'wenxin', legend: 'Wenxin', name: 'Wenxin ERNIE', icon: '/icons/lobe-wenxin-color.svg', color: '#2468f2', shortcut: 'f', capability: 'edge-ai', detail: 'Multilingual LLM benchmarking and bilingual technical research.' },
      { id: 'qwen', legend: 'Qwen', name: 'Qwen', icon: '/icons/lobe-qwen-color.svg', color: '#615ced', shortcut: 'g', capability: 'edge-ai', detail: 'Compact open models for local coding and edge inference experiments.' },
      { id: 'kimi', legend: 'Kimi', name: 'Kimi', icon: '/icons/lobe-kimi-color.svg', color: '#0ea5e9', shortcut: 'z', capability: 'edge-ai', detail: 'Long paper digestion across IEEE, VLSI, and semiconductor specs.' },
      { id: 'copilot', legend: 'Copilot', name: 'GitHub Copilot', icon: '/icons/lobe-githubcopilot.svg', color: '#6e40c9', shortcut: 'x', capability: 'software', detail: 'Credly verified Proficient tier AI assisted IDE and CLI workflows.' },
      { id: 'cursor', legend: 'Cursor', name: 'Cursor', icon: '/icons/lobe-cursor.svg', color: '#0f172a', shortcut: 'c', capability: 'software', detail: 'AI native editor for fast iteration across TypeScript and Python.' },
      { id: 'huggingface', legend: 'HF', name: 'HuggingFace', icon: '/icons/lobe-huggingface-color.svg', color: '#f59e0b', shortcut: 'v', capability: 'edge-ai', detail: 'Model hub, datasets, and quantization experiments for edge AI.' },
      { id: 'langchain', legend: 'LangChain', name: 'LangChain', icon: '/icons/lobe-langchain-color.svg', color: '#1c3c3c', shortcut: 'b', capability: 'software', detail: 'Prompt to GDSII retrieval and agentic tool pipelines for chip design.' },
    ],
  },
  hardware: {
    id: 'hardware',
    label: 'Hardware and Silicon',
    caseColor: '#16253b',
    plateColor: '#66d9d2',
    glowColor: '#ff6b35',
    skills: [
      { id: 'systemverilog', legend: 'SV', name: 'SystemVerilog', icon: '/icons/hw-rtl.svg', color: '#ff6b35', shortcut: 'q', capability: 'fpga', detail: 'Synthesizable RTL, assertions, functional coverage, and scoreboards.' },
      { id: 'fpga', legend: 'FPGA', name: 'FPGA ZCU104', icon: '/icons/hw-fpga.svg', color: '#087d82', shortcut: 'w', capability: 'fpga', detail: 'Xilinx ZCU104, Cyclone V, and PYNQ hardware bring up and timing.' },
      { id: 'asic', legend: 'ASIC', name: 'GF180MCU ASIC', icon: '/icons/hw-asic.svg', color: '#4f46e5', shortcut: 'e', capability: 'asic', detail: 'RTL to GDSII with LibreLane, OpenROAD, STA, DRC, and LVS closure.' },
      { id: 'dsp', legend: 'DSP', name: 'Audio DSP', icon: '/icons/hw-dsp.svg', color: '#0d9488', shortcut: 'r', capability: 'dsp', detail: 'Shared echo and reverb arithmetic cutting FPGA DSP blocks by 77%.' },
      { id: 'sva', legend: 'SVA', name: 'Design Verification', icon: '/icons/hw-sva.svg', color: '#0284c7', shortcut: 't', capability: 'fpga', detail: 'Specification led APB SPI testbenches, reference models, and regressions.' },
      { id: 'amd', legend: 'AMD', name: 'AMD ROCm', icon: '/icons/si-amd.svg', color: '#ed1c24', shortcut: 'a', capability: 'edge-ai', detail: 'AMD ROCm Certified Associate for GPU compute, HIP, and AI profiling.' },
      { id: 'radeon', legend: 'GPU', name: 'AMD Instinct', icon: '/icons/lobe-amdradeoncloud-color.svg', color: '#dc2626', shortcut: 's', capability: 'edge-ai', detail: 'GPU architecture, PyTorch on ROCm, and performance profiling.' },
      { id: 'riscv', legend: 'RISCV', name: 'RISC V', icon: '/icons/si-riscv.svg', color: '#283272', shortcut: 'd', capability: 'asic', detail: 'Five stage pipelined processor with forwarding and hazard control.' },
      { id: 'esp32', legend: 'ESP32', name: 'ESP32 S3', icon: '/icons/si-espressif.svg', color: '#e7352c', shortcut: 'f', capability: 'edge-ai', detail: 'I2S microphone capture, USB CDC, and outdoor acoustic telemetry.' },
      { id: 'rpi', legend: 'RPi', name: 'Raspberry Pi', icon: '/icons/si-raspberrypi.svg', color: '#a22846', shortcut: 'g', capability: 'edge-ai', detail: 'Edge audio inference, MQTT gateways, and field calibration nodes.' },
      { id: 'arduino', legend: 'MCU', name: 'Arduino', icon: '/icons/si-arduino.svg', color: '#00878f', shortcut: 'z', capability: 'edge-ai', detail: 'Rapid sensor interfacing and hardware bench prototyping.' },
      { id: 'c', legend: 'C', name: 'C', icon: '/icons/si-c.svg', color: '#4f69aa', shortcut: 'x', capability: 'edge-ai', detail: 'Low level firmware, register drivers, and embedded control loops.' },
      { id: 'cpp', legend: 'C++', name: 'C++', icon: '/icons/si-cplusplus.svg', color: '#00599c', shortcut: 'c', capability: 'edge-ai', detail: 'Embedded systems programming and hardware companion tooling.' },
      { id: 'mqtt', legend: 'MQTT', name: 'MQTT', icon: '/icons/si-mqtt.svg', color: '#660066', shortcut: 'v', capability: 'edge-ai', detail: 'Lightweight sensor telemetry transport to time series databases.' },
      { id: 'linux', legend: 'Linux', name: 'Linux', icon: '/icons/si-linux.svg', color: '#ca8a04', shortcut: 'b', capability: 'software', detail: 'EDA toolchains, shell regressions, and embedded board bring up.' },
    ],
  },
  software: {
    id: 'software',
    label: 'Software and Data',
    caseColor: '#13212e',
    plateColor: '#ffb47e',
    glowColor: '#66d9d2',
    skills: [
      { id: 'python', legend: 'Python', name: 'Python', icon: '/icons/si-python.svg', color: '#3776ab', shortcut: 'q', capability: 'software', detail: 'Golden reference models, RTL regression runners, and data pipelines.' },
      { id: 'rust', legend: 'Rust', name: 'Rust', icon: '/icons/si-rust.svg', color: '#ce422b', shortcut: 'w', capability: 'software', detail: 'Memory safe systems programming and high performance engineering tools.' },
      { id: 'cpp-sw', legend: 'C++', name: 'C++', icon: '/icons/si-cplusplus.svg', color: '#00599c', shortcut: 'e', capability: 'software', detail: 'Systems programming, performance critical tooling, and hardware interfaces.' },
      { id: 'c-sw', legend: 'C', name: 'C', icon: '/icons/si-c.svg', color: '#4f69aa', shortcut: 'r', capability: 'software', detail: 'Low level software, memory layout control, and bare metal drivers.' },
      { id: 'assembly', legend: 'ASM', name: 'Assembly', icon: '/icons/hw-asm.svg', color: '#ff6b35', shortcut: 't', capability: 'asic', detail: 'Instruction level architecture, registers, and low level hardware bring up.' },
      { id: 'pytorch', legend: 'PyTorch', name: 'PyTorch', icon: '/icons/si-pytorch.svg', color: '#ee4c2c', shortcut: 'a', capability: 'edge-ai', detail: 'Quantized INT8 neural models connecting training to hardware.' },
      { id: 'tensorflow', legend: 'TF', name: 'TensorFlow', icon: '/icons/si-tensorflow.svg', color: '#ff6f00', shortcut: 's', capability: 'edge-ai', detail: 'YAMNet audio classification and embedded model evaluation.' },
      { id: 'fastapi', legend: 'FastAPI', name: 'FastAPI', icon: '/icons/si-fastapi.svg', color: '#009688', shortcut: 'd', capability: 'software', detail: 'Typed API services driving agentic EDA and telemetry backends.' },
      { id: 'github', legend: 'GitHub', name: 'GitHub', icon: '/icons/lobe-github.svg', color: '#0f172a', shortcut: 'f', capability: 'software', detail: 'Open source hardware repos, CI workflows, and collaborative delivery.' },
      { id: 'git', legend: 'Git', name: 'Git', icon: '/icons/si-git.svg', color: '#f05032', shortcut: 'g', capability: 'software', detail: 'Clean branching, release packaging, and versioned hardware flows.' },
      { id: 'typescript', legend: 'TS', name: 'TypeScript', icon: '/icons/si-typescript.svg', color: '#3178c6', shortcut: 'z', capability: 'software', detail: 'Interactive chip explorers, portfolios, and type safe web apps.' },
      { id: 'react', legend: 'React', name: 'React', icon: '/icons/si-react.svg', color: '#0284c7', shortcut: 'x', capability: 'software', detail: '3D Three.js interactive showcases and visual verification dashboards.' },
      { id: 'mongodb', legend: 'MongoDB', name: 'MongoDB', icon: '/icons/si-mongodb.svg', color: '#47a248', shortcut: 'c', capability: 'software', detail: 'Credly certified document modeling and Atlas Vector Search retrieval.' },
      { id: 'postgres', legend: 'SQL', name: 'PostgreSQL', icon: '/icons/si-postgresql.svg', color: '#4169e1', shortcut: 'v', capability: 'software', detail: 'Structured relational queries and production analytics datasets.' },
      { id: 'docker', legend: 'Docker', name: 'Docker', icon: '/icons/si-docker.svg', color: '#2496ed', shortcut: 'b', capability: 'software', detail: 'Reproducible open source ASIC EDA and simulation containers.' },
    ],
  },
}

export const extraDeckEcosystem: Partial<Record<KeyboardDeckId, ReadonlyArray<{ name: string; icon: string }>>> = {
  ai: [
    { name: 'Ollama', icon: '/icons/lobe-ollama.svg' },
    { name: 'Perplexity', icon: '/icons/lobe-perplexity-color.svg' },
    { name: 'Grok', icon: '/icons/lobe-grok.svg' },
    { name: 'Mistral', icon: '/icons/lobe-mistral-color.svg' },
    { name: 'MCP', icon: '/icons/lobe-mcp.svg' },
    { name: 'Gemini CLI', icon: '/icons/lobe-geminicli-color.svg' },
    { name: 'NotebookLM', icon: '/icons/lobe-notebooklm.svg' },
  ],
  software: [
    { name: 'JavaScript', icon: '/icons/si-javascript.svg' },
    { name: 'InfluxDB', icon: '/icons/si-influxdb.svg' },
    { name: 'Grafana', icon: '/icons/si-grafana.svg' },
    { name: 'Vercel', icon: '/icons/lobe-vercel.svg' },
  ],
}

export const keyboardSkills = keyboardDecks.hardware.skills
