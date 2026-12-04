export type Capability = {
  id: string
  title: string
  summary: string
  tools: string[]
  methods: string[]
}

export type Project = {
  id: string
  title: string
  context: string
  role: string
  stack: string[]
  challenge: string
  outcome: string
  status?: 'ongoing' | 'selected'
  href?: string
  previewUrl?: string
  discipline?: 'Computer Vision' | 'Hardware & AI' | 'Software & automation' | 'Design verification' | 'DSP' | 'IoT & embedded' | 'Data analytics'
  metrics?: [string, string][]
  resources?: { title: string; href: string; format: string }[]
  images?: { src: string; alt: string; caption: string }[]
}

export type Experience = {
  id: string
  employmentType?: string
  title: string
  organization: string
  dates: string
  location?: string
  summary: string
  bullets?: string[]
}

export type Recognition = {
  title: string
  issuer?: string
  year?: string
  detail?: string
}

export type Credential = {
  href?: string
  title: string
  issuer: string
  date?: string
  credentialId?: string
  expiry?: string
  category?: 'Engineering' | 'Software & data' | 'Communication & leadership' | 'Competitions'
  badgeImage?: string
  platform?: 'Credly'
}

export type CredlyBadge = {
  id: string
  title: string
  issuer: string
  issuerGroup: 'AMD' | 'Microsoft & GitHub' | 'MongoDB' | 'IBM'
  category: 'AI & GPU Compute' | 'AI Developer Tools' | 'Data & Vector Search' | 'Security'
  badgeImage: string
  badgeAlt: string
  date?: string
  expiry?: string
  credentialId?: string
  platform: 'Credly'
  credlyReferenceUrl: string
  certificateHref?: string
  certificatePreview?: string
  summary: string
  howEarned: string
  skills: string[]
}
