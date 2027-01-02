export const SITE_META = {
  monogram: 'KD',
  nameFirst: 'Keerthana',
  nameLast: 'Devan',
  statusBadge: 'Seeking a software development internship or entry-level role',
  eyebrow: 'B.TECH CSE — COLLEGE OF ENGINEERING CHERTHALA — 2027',
  heroLead: 'I turn ideas into thoughtfully engineered digital experiences.',
  heroSub:
    "I like understanding how things work, then breaking the hard parts down until they're solved.",
  marqueeItems: [
    'DESIGNING',
    'BUILDING',
    'DEBUGGING',
    'TESTING',
    'ITERATING',
    'DEPLOYING',
    'LEARNING',
  ],
};

export const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#work' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export const ABOUT_TABS = [
  {
    id: 'story',
    label: 'Story',
    eyebrow: 'MY STORY',
    heading: 'Who I Am',
    subtitle: '',
    body: "I'm a final-year B.Tech Computer Science and Engineering student at the College of Engineering Cherthala. What I enjoy most about computer science is the process of figuring things out — understanding how a system works, breaking down complex problems, and exploring different ways to approach them.\nThrough my projects, I've been able to take ideas beyond the planning stage, work through technical challenges, and turn concepts into functional applications. I find the most satisfaction in seeing something I once imagined become something tangible and useful.",
  },
  {
    id: 'education',
    label: 'Education',
    eyebrow: 'EDUCATION',
    timeline: [
      {
        id: 'btech',
        title: 'B.Tech – Computer Science and Engineering',
        institution: 'College of Engineering Cherthala',
        period: '2023–2027 (Expected)',
        isPrimary: true,
      },
      {
        id: 'higher-secondary',
        title: 'Class 12 (Higher Secondary)',
        institution: 'NSS HSS Panavally',
        period: '2023',
        isPrimary: false,
      },
      {
        id: 'secondary',
        title: 'Class 10 (SSLC)',
        institution: 'NSS HSS Panavally',
        period: '2021',
        isPrimary: false,
      },
    ],
  },
  {
    id: 'leadership',
    label: 'Leadership',
    eyebrow: 'LEADERSHIP',
    heading: 'Vice Chair',
    subtitle: 'IEEE Student Branch, College of Engineering Cherthala \u00A0(IEEE SB CECTL)',
    period: '2026–2027',
    body: 'Coordinate IEEE events, organize student activities, and work with the team to bring initiatives to life.',
  },
];

export const PROJECTS = [
  {
    id: 'exply',
    number: '01',
    title: 'Exply',
    eyebrowLeft: 'PROJECT 01',
    eyebrowRight: 'VS Code Extension',
    description:
      'A VS Code extension that helps Python beginners understand code, debug with progressive hints and practise concepts.',
    tags: ['VS Code Extension', 'Python Learning', 'AI Tutoring'],
    stack: 'TypeScript, React, FastAPI, Supabase',
    highlights: [
      'Interactive Code Explanations',
      'Progressive Debugging Hints',
      'Guided Concept Practice',
    ],
    previewImage: '/previews/exply.webp',
    previewVideo: '/previews/exply.mp4',
    previewWidth: 1280,
    previewHeight: 586,
    liveUrl: 'https://github.com/Keerthana205/Exply/releases/latest',
    liveLabel: 'Download',
    repoUrl: 'https://github.com/Keerthana205/Exply',
  },
  {
    id: 'unix',
    number: '02',
    title: 'UniX',
    eyebrowLeft: 'PROJECT 02',
    eyebrowRight: 'E-Campus Platform',
    description:
      'A centralized campus platform connecting students through academic services, peer learning, and campus communities.',
    tags: ['Web Development', 'Campus Management', 'Peer-to-Peer Services'],
    stack: 'HTML, CSS, JavaScript, Firebase',
    highlights: ['Student Marketplace', 'Peer-to-Peer Tutoring', 'Campus Lost & Found'],
    previewImage: '/previews/unix.webp',
    previewWidth: 1200,
    previewHeight: 512,
    liveUrl: 'https://keerthana205.github.io/UniX/',
    repoUrl: 'https://github.com/Keerthana205/UniX',
  },
  {
    id: 'skysense',
    number: '03',
    title: 'SkySense',
    eyebrowLeft: 'PROJECT 03',
    eyebrowRight: 'Weather Dashboard',
    description:
      'A weather dashboard that displays real-time weather conditions through a simple, interactive interface.',
    tags: ['Weather Forecasting', 'API Integration', 'Real-Time Weather Data'],
    stack: 'HTML, CSS, JavaScript, FastAPI',
    highlights: [
      'Outdoor Activity Score',
      'Air Quality Index',
      "Today's Weather-Based Essentials",
    ],
    previewImage: '/previews/skysense.webp',
    previewVideo: '/previews/skysense.mp4',
    previewWidth: 1280,
    previewHeight: 720,
    liveUrl: 'https://keerthana205.github.io/SkySense/',
    repoUrl: 'https://github.com/Keerthana205/SkySense',
  },
  {
    id: 'signbridge',
    number: '04',
    title: 'SignBridge',
    eyebrowLeft: 'PROJECT 04',
    eyebrowRight: 'Accessibility & Inclusion',
    description:
      'An AI-powered interview platform designed to make interviews more accessible for deaf and hard-of-hearing individuals through sign language translation and real-time captions.',
    tags: ['AI & Machine Learning', 'Sign Language Recognition', 'Speech-to-Text'],
    specLabel: 'STATUS',
    stack: 'Under Development',
    highlights: ['ISL Recognition', 'Sign-to-Speech Translation', 'Real-Time Captions'],
    previewImage: '/previews/signbridge.webp',
    previewWidth: 1200,
    previewHeight: 670,
    liveUrl: '',
    repoUrl: 'https://github.com/Akashvg2005/signbridge',
  },
];

export const SKILL_CATEGORIES = [
  'All',
  'Programming Languages',
  'Frontend Development',
  'Database & Backend',
  'Tools & Platforms',
];

export const SKILLS = [
  { name: 'C', category: 'Programming Languages' },
  { name: 'Java', category: 'Programming Languages' },
  { name: 'Python', category: 'Programming Languages' },
  { name: 'HTML', category: 'Frontend Development' },
  { name: 'CSS', category: 'Frontend Development' },
  { name: 'JavaScript', category: 'Frontend Development' },
  { name: 'SQL', category: 'Database & Backend' },
  { name: 'MySQL', category: 'Database & Backend' },
  { name: 'Firebase', category: 'Database & Backend' },
  { name: 'Git', category: 'Tools & Platforms' },
  { name: 'GitHub', category: 'Tools & Platforms' },
];

export const CONTACT_DETAILS = [
  {
    id: 'email',
    label: 'EMAIL',
    value: 'keerthanadevan15@gmail.com',
    href: 'mailto:keerthanadevan15@gmail.com',
    copyable: true,
  },
  {
    id: 'linkedin',
    label: 'LINKEDIN',
    value: 'linkedin.com/in/keerthana-devan-ba523a293',
    copyValue: 'https://linkedin.com/in/keerthana-devan-ba523a293',
    href: 'https://linkedin.com/in/keerthana-devan-ba523a293',
    copyable: true,
  },
  {
    id: 'github',
    label: 'GITHUB',
    value: 'github.com/Keerthana205',
    copyValue: 'https://github.com/Keerthana205',
    href: 'https://github.com/Keerthana205',
    copyable: true,
  },
];
