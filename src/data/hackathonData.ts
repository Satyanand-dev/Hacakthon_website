import type { HackerApplication } from '../types/auth';

export interface Track {
  id: string;
  title: string;
  tag: string;
  description: string;
  prize: string;
  accent: string;
}

export interface ScheduleItem {
  time: string;
  title: string;
  location: string;
  type: 'ceremony' | 'workshop' | 'hacking' | 'food';
}

export interface ScheduleDay {
  day: string;
  date: string;
  items: ScheduleItem[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const EVENT_INFO = {
  name: 'HackSphere 2026',
  tagline: 'Build the Future in 48 Hours',
  dates: 'October 16 – 18, 2026',
  location: 'Innovation Hub & Virtual',
  prizePool: '$50,000',
  targetDateIso: '2026-10-16T18:00:00',
};

export const STATS = [
  { label: 'Prize Pool', value: '$50K+' },
  { label: 'Hackers', value: '600+' },
  { label: 'Hours of Building', value: '48' },
  { label: 'Mentors & Judges', value: '40+' },
];

export const TRACKS: Track[] = [
  {
    id: 'ai-agents',
    title: 'AI & Autonomous Agents',
    tag: 'Track 01',
    description:
      'Design intelligent copilots, multimodal tools, or multi-agent workflows that solve real-world bottlenecks.',
    prize: '$12,000',
    accent: 'from-cyan-400 to-blue-500',
  },
  {
    id: 'climate-tech',
    title: 'Climate & Sustainability',
    tag: 'Track 02',
    description:
      'Build hardware or software systems for clean energy, grid resilience, carbon tracking, and sustainable cities.',
    prize: '$10,000',
    accent: 'from-emerald-400 to-teal-500',
  },
  {
    id: 'fintech-web3',
    title: 'Open Finance & Security',
    tag: 'Track 03',
    description:
      'Create transparent payment rails, fraud-detection tooling, privacy-preserving identity, or developer security.',
    prize: '$10,000',
    accent: 'from-violet-400 to-fuchsia-500',
  },
  {
    id: 'social-impact',
    title: 'Health & Accessibility',
    tag: 'Track 04',
    description:
      'Empower underserved communities with assistive interfaces, diagnostic aids, or accessible education tools.',
    prize: '$10,000',
    accent: 'from-amber-400 to-orange-500',
  },
];

export const SCHEDULE: ScheduleDay[] = [
  {
    day: 'Day 1',
    date: 'Fri, Oct 16',
    items: [
      { time: '5:00 PM', title: 'Check-in & Swag Pickup', location: 'Main Atrium', type: 'ceremony' },
      { time: '6:30 PM', title: 'Opening Ceremony & Keynote', location: 'Auditorium A', type: 'ceremony' },
      { time: '7:30 PM', title: 'Team Formation Mixer & Dinner', location: 'Commons Hall', type: 'food' },
      { time: '8:30 PM', title: 'Hacking Officially Begins', location: 'All Floors', type: 'hacking' },
    ],
  },
  {
    day: 'Day 2',
    date: 'Sat, Oct 17',
    items: [
      { time: '9:00 AM', title: 'Breakfast & Mentor Office Hours', location: 'Commons Hall', type: 'food' },
      { time: '11:00 AM', title: 'Workshop: Rapid AI Prototyping', location: 'Room 204', type: 'workshop' },
      { time: '2:00 PM', title: 'Workshop: Pitching Your MVP', location: 'Room 204', type: 'workshop' },
      { time: '11:59 PM', title: 'Midnight Snacks & Hardware Lab', location: 'Maker Space', type: 'food' },
    ],
  },
  {
    day: 'Day 3',
    date: 'Sun, Oct 18',
    items: [
      { time: '9:00 AM', title: 'Project Submissions Due', location: 'Devpost Portal', type: 'hacking' },
      { time: '10:30 AM', title: 'Expo & Live Judging', location: 'Main Expo Floor', type: 'ceremony' },
      { time: '2:00 PM', title: 'Top 8 Finalist Demos', location: 'Auditorium A', type: 'ceremony' },
      { time: '4:00 PM', title: 'Awards & Closing Ceremony', location: 'Auditorium A', type: 'ceremony' },
    ],
  },
];

export const FAQS: FaqItem[] = [
  {
    question: 'Who can participate in HackSphere 2026?',
    answer:
      'Any university student, recent graduate, designer, or developer aged 18+ can join—whether you are attending your first hackathon or your tenth.',
  },
  {
    question: 'How big can teams be, and what if I do not have one?',
    answer:
      'Teams can have 1 to 4 members. Do not worry if you apply solo—we host a dedicated team-matching mixer on Friday night and on Discord before kickoff.',
  },
  {
    question: 'Does it cost anything to attend?',
    answer:
      'Admission is completely free for accepted hackers, including meals, workspace access, API credits, and event swag.',
  },
  {
    question: 'Can we start building before the event?',
    answer:
      'All project code and designs must be created during the 48-hour hacking window. You are welcome to brainstorm ideas and review public APIs beforehand.',
  },
];

export const INITIAL_APPLICATIONS: HackerApplication[] = [
  {
    id: 'app-101',
    name: 'Maya Lin',
    email: 'maya.lin@stanford.edu',
    trackId: 'ai-agents',
    status: 'approved',
    submittedAt: 'Oct 1, 2026',
  },
  {
    id: 'app-102',
    name: 'Jordan Patel',
    email: 'jpatel@mit.edu',
    trackId: 'climate-tech',
    status: 'pending',
    submittedAt: 'Oct 2, 2026',
  },
  {
    id: 'app-103',
    name: 'Elena Gomez',
    email: 'elena.g@berkeley.edu',
    trackId: 'fintech-web3',
    status: 'waitlisted',
    submittedAt: 'Oct 3, 2026',
  },
];

