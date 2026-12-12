import type {
  ActivityFeedItem,
  AttendanceRecord,
  EmailTemplate,
  Evaluation,
  HackathonSettings,
  HackathonTimerState,
  Judge,
  Participant,
  ProblemStatement,
  Submission,
  Team,
  TeamMember,
  WinnersState,
} from '../types/admin';

const STORAGE_KEY = 'pixelhacks_admin_store_v1';

function svgPreview(title: string, accent: string, bg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="960" height="540" fill="url(#g)"/>
    <rect x="48" y="48" width="864" height="444" rx="20" fill="#1e293b" stroke="${accent}" stroke-opacity="0.4" stroke-width="2"/>
    <circle cx="88" cy="88" r="8" fill="#f43f5e"/>
    <circle cx="114" cy="88" r="8" fill="#f59e0b"/>
    <circle cx="140" cy="88" r="8" fill="#10b981"/>
    <rect x="80" y="130" width="260" height="160" rx="12" fill="#0f172a" stroke="#334155"/>
    <rect x="364" y="130" width="516" height="72" rx="12" fill="#0f172a" stroke="#334155"/>
    <rect x="364" y="218" width="250" height="72" rx="12" fill="#0f172a" stroke="#334155"/>
    <rect x="630" y="218" width="250" height="72" rx="12" fill="#0f172a" stroke="#334155"/>
    <rect x="80" y="314" width="800" height="140" rx="12" fill="#0f172a" stroke="${accent}" stroke-opacity="0.5"/>
    <text x="480" y="392" font-family="Inter, system-ui, sans-serif" font-size="34" font-weight="700" fill="#f8fafc" text-anchor="middle">${title}</text>
    <text x="480" y="426" font-family="Inter, system-ui, sans-serif" font-size="16" fill="${accent}" text-anchor="middle">PixelHacks 2026 • Project Demo Snapshot</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export interface MockDatabase {
  participants: Participant[];
  teams: Team[];
  team_members: TeamMember[];
  problem_statements: ProblemStatement[];
  attendance: AttendanceRecord[];
  hackathon_timer: HackathonTimerState;
  submissions: Submission[];
  judges: Judge[];
  evaluations: Evaluation[];
  email_templates: EmailTemplate[];
  settings: HackathonSettings;
  winners: WinnersState;
  activities: ActivityFeedItem[];
}

function minutesAgo(mins: number): string {
  return new Date(Date.now() - mins * 60_000).toISOString();
}

export function createInitialMockDatabase(): MockDatabase {
  const participants: Participant[] = [
    { id: 'p-1', name: 'Aarav Sharma', email: 'aarav.sharma@rvce.edu', college: 'RV College of Engineering', roll_no: '1RV23CS001', phone: '+91 98450 11001', qr_code: 'PX-QR-0001', id_card_status: 'generated', created_at: minutesAgo(420) },
    { id: 'p-2', name: 'Diya Nair', email: 'diya.nair@rvce.edu', college: 'RV College of Engineering', roll_no: '1RV23CS019', phone: '+91 98450 11002', qr_code: 'PX-QR-0002', id_card_status: 'generated', created_at: minutesAgo(410) },
    { id: 'p-3', name: 'Rohan Kulkarni', email: 'rohan.k@bmsce.ac.in', college: 'BMS College of Engineering', roll_no: '1BM23AI042', phone: '+91 98450 11003', qr_code: 'PX-QR-0003', id_card_status: 'generated', created_at: minutesAgo(395) },
    { id: 'p-4', name: 'Sneha Iyer', email: 'sneha.iyer@bmsce.ac.in', college: 'BMS College of Engineering', roll_no: '1BM23CS055', phone: '+91 98450 11004', qr_code: 'PX-QR-0004', id_card_status: 'generated', created_at: minutesAgo(390) },
    { id: 'p-5', name: 'Kabir Verma', email: 'kabir.v@pes.edu', college: 'PES University', roll_no: 'PES1UG23CS112', phone: '+91 98450 11005', qr_code: 'PX-QR-0005', id_card_status: 'generated', created_at: minutesAgo(375) },

    { id: 'p-6', name: 'Meera Krishnan', email: 'meera.k@msrit.edu', college: 'MS Ramaiah Institute', roll_no: '1MS23IS031', phone: '+91 98450 11006', qr_code: 'PX-QR-0006', id_card_status: 'generated', created_at: minutesAgo(360) },
    { id: 'p-7', name: 'Aditya Joshi', email: 'aditya.j@msrit.edu', college: 'MS Ramaiah Institute', roll_no: '1MS23CS008', phone: '+91 98450 11007', qr_code: 'PX-QR-0007', id_card_status: 'generated', created_at: minutesAgo(355) },
    { id: 'p-8', name: 'Tanvi Deshmukh', email: 'tanvi.d@pes.edu', college: 'PES University', roll_no: 'PES1UG23EC044', phone: '+91 98450 11008', qr_code: 'PX-QR-0008', id_card_status: 'generated', created_at: minutesAgo(340) },
    { id: 'p-9', name: 'Siddharth Rao', email: 'siddharth.r@iiitb.ac.in', college: 'IIIT Bangalore', roll_no: 'IMT2023015', phone: '+91 98450 11009', qr_code: 'PX-QR-0009', id_card_status: 'generated', created_at: minutesAgo(330) },

    { id: 'p-10', name: 'Ananya Menon', email: 'ananya.m@nitk.edu.in', college: 'NITK Surathkal', roll_no: '231CS104', phone: '+91 98450 11010', qr_code: 'PX-QR-0010', id_card_status: 'generated', created_at: minutesAgo(310) },
    { id: 'p-11', name: 'Vikramaditya Sen', email: 'vikram.s@nitk.edu.in', college: 'NITK Surathkal', roll_no: '231IT088', phone: '+91 98450 11011', qr_code: 'PX-QR-0011', id_card_status: 'generated', created_at: minutesAgo(305) },
    { id: 'p-12', name: 'Priya Subramanian', email: 'priya.s@vit.ac.in', college: 'VIT Vellore', roll_no: '23BCE0412', phone: '+91 98450 11012', qr_code: 'PX-QR-0012', id_card_status: 'generated', created_at: minutesAgo(290) },
    { id: 'p-13', name: 'Arjun Malhotra', email: 'arjun.m@vit.ac.in', college: 'VIT Vellore', roll_no: '23BCE0499', phone: '+91 98450 11013', qr_code: 'PX-QR-0013', id_card_status: 'generated', created_at: minutesAgo(280) },
    { id: 'p-14', name: 'Neha Choudhary', email: 'neha.c@christuniversity.in', college: 'Christ University', roll_no: '2341120', phone: '+91 98450 11014', qr_code: 'PX-QR-0014', id_card_status: 'generated', created_at: minutesAgo(275) },
    { id: 'p-15', name: 'Devansh Patel', email: 'devansh.p@christuniversity.in', college: 'Christ University', roll_no: '2341189', phone: '+91 98450 11015', qr_code: 'PX-QR-0015', id_card_status: 'generated', created_at: minutesAgo(265) },

    { id: 'p-16', name: 'Ishaan Gupta', email: 'ishaan.g@dsce.edu.in', college: 'Dayananda Sagar College', roll_no: '1DS23CS077', phone: '+91 98450 11016', qr_code: 'PX-QR-0016', id_card_status: 'generated', created_at: minutesAgo(240) },
    { id: 'p-17', name: 'Riya Kapoor', email: 'riya.k@dsce.edu.in', college: 'Dayananda Sagar College', roll_no: '1DS23CS091', phone: '+91 98450 11017', qr_code: 'PX-QR-0017', id_card_status: 'generated', created_at: minutesAgo(230) },
    { id: 'p-18', name: 'Karan Hegde', email: 'karan.h@dsce.edu.in', college: 'Dayananda Sagar College', roll_no: '1DS23IS012', phone: '+91 98450 11018', qr_code: 'PX-QR-0018', id_card_status: 'pending', created_at: minutesAgo(220) },

    { id: 'p-19', name: 'Nandini Bhat', email: 'nandini.b@rvce.edu', college: 'RV College of Engineering', roll_no: '1RV23EC063', phone: '+91 98450 11019', qr_code: 'PX-QR-0019', id_card_status: 'generated', created_at: minutesAgo(200) },
    { id: 'p-20', name: 'Pranav Menon', email: 'pranav.m@rvce.edu', college: 'RV College of Engineering', roll_no: '1RV23AI027', phone: '+91 98450 11020', qr_code: 'PX-QR-0020', id_card_status: 'generated', created_at: minutesAgo(190) },
    { id: 'p-21', name: 'Shreya Hegde', email: 'shreya.h@bmsce.ac.in', college: 'BMS College of Engineering', roll_no: '1BM23CS110', phone: '+91 98450 11021', qr_code: 'PX-QR-0021', id_card_status: 'generated', created_at: minutesAgo(175) },
    { id: 'p-22', name: 'Varun Nambiar', email: 'varun.n@pes.edu', college: 'PES University', roll_no: 'PES1UG23CS201', phone: '+91 98450 11022', qr_code: 'PX-QR-0022', id_card_status: 'generated', created_at: minutesAgo(160) },

    { id: 'p-23', name: 'Zoya Khan', email: 'zoya.k@msrit.edu', college: 'MS Ramaiah Institute', roll_no: '1MS23CS144', phone: '+91 98450 11023', qr_code: 'PX-QR-0023', id_card_status: 'generated', created_at: minutesAgo(140) },
    { id: 'p-24', name: 'Harshvardhan S', email: 'harsh.s@msrit.edu', college: 'MS Ramaiah Institute', roll_no: '1MS23CS145', phone: '+91 98450 11024', qr_code: 'PX-QR-0024', id_card_status: 'generated', created_at: minutesAgo(130) },
    { id: 'p-25', name: 'Kavya Shetty', email: 'kavya.s@iiitb.ac.in', college: 'IIIT Bangalore', roll_no: 'IMT2023078', phone: '+91 98450 11025', qr_code: 'PX-QR-0025', id_card_status: 'generated', created_at: minutesAgo(115) },
    { id: 'p-26', name: 'Nikhil Thomas', email: 'nikhil.t@iiitb.ac.in', college: 'IIIT Bangalore', roll_no: 'IMT2023092', phone: '+91 98450 11026', qr_code: 'PX-QR-0026', id_card_status: 'generated', created_at: minutesAgo(105) },
    { id: 'p-27', name: 'Pooja Reddy', email: 'pooja.r@nitk.edu.in', college: 'NITK Surathkal', roll_no: '231CS210', phone: '+91 98450 11027', qr_code: 'PX-QR-0027', id_card_status: 'generated', created_at: minutesAgo(90) },
    { id: 'p-28', name: 'Raghavendra K', email: 'raghav.k@nitk.edu.in', college: 'NITK Surathkal', roll_no: '231CS211', phone: '+91 98450 11028', qr_code: 'PX-QR-0028', id_card_status: 'generated', created_at: minutesAgo(80) },
    { id: 'p-29', name: 'Tara Mathew', email: 'tara.m@vit.ac.in', college: 'VIT Vellore', roll_no: '23BCE0711', phone: '+91 98450 11029', qr_code: 'PX-QR-0029', id_card_status: 'pending', created_at: minutesAgo(60) },
    { id: 'p-30', name: 'Omkar Naik', email: 'omkar.n@rvce.edu', college: 'RV College of Engineering', roll_no: '1RV23CS188', phone: '+91 98450 11030', qr_code: 'PX-QR-0030', id_card_status: 'generated', created_at: minutesAgo(35) },
  ];

  const problem_statements: ProblemStatement[] = [
    {
      id: 'ps-1',
      code: 'PS-01',
      title: 'Autonomous Campus Energy Optimizer',
      description:
        'Build an AI-assisted telemetry dashboard that forecasts classroom HVAC & lighting consumption and recommends automated load-shedding schedules.',
      domain: 'Sustainability & GreenTech',
      max_teams: 4,
      is_published: true,
      created_at: minutesAgo(600),
    },
    {
      id: 'ps-2',
      code: 'PS-02',
      title: 'UPI Fraud & Anomaly Shield',
      description:
        'Design a real-time micro-transaction risk scoring engine that flags suspicious peer-to-peer payment patterns with explainable alerts.',
      domain: 'FinTech & Security',
      max_teams: 4,
      is_published: true,
      created_at: minutesAgo(590),
    },
    {
      id: 'ps-3',
      code: 'PS-03',
      title: 'Multilingual Triage Assistant for Rural Clinics',
      description:
        'Create a low-bandwidth voice-first symptom intake tool supporting regional languages and structured handoff summaries for doctors.',
      domain: 'HealthTech',
      max_teams: 3,
      is_published: true,
      created_at: minutesAgo(580),
    },
    {
      id: 'ps-4',
      code: 'PS-04',
      title: 'Zero-Trust Campus Wi-Fi & Device Auditor',
      description:
        'Develop a lightweight local network scanner and policy verifier for student hostels and lab subnets.',
      domain: 'Cybersecurity',
      max_teams: 3,
      is_published: true,
      created_at: minutesAgo(570),
    },
    {
      id: 'ps-5',
      code: 'PS-05',
      title: 'Adaptive Lab Peer-Review Copilot',
      description:
        'Hidden mystery prompt for final sprint: an interactive rubric grader and code walkthrough generator for lab evaluations.',
      domain: 'EdTech & AI',
      max_teams: 3,
      is_published: false,
      created_at: minutesAgo(560),
    },
  ];

  const teams: Team[] = [
    { id: 't-1', name: 'NeuralForge', code: 'PX-4091', leader_id: 'p-1', problem_statement_id: 'ps-1', created_at: minutesAgo(360) },
    { id: 't-2', name: 'GridPulse', code: 'PX-7824', leader_id: 'p-6', problem_statement_id: 'ps-2', created_at: minutesAgo(310) },
    { id: 't-3', name: 'CivicLens', code: 'PX-3158', leader_id: 'p-10', problem_statement_id: 'ps-3', created_at: minutesAgo(260) },
    { id: 't-4', name: 'ByteCraft', code: 'PX-6642', leader_id: 'p-16', problem_statement_id: 'ps-1', created_at: minutesAgo(210) },
    { id: 't-5', name: 'VoltGuard', code: 'PX-9105', leader_id: 'p-19', problem_statement_id: 'ps-4', created_at: minutesAgo(170) },
    { id: 't-6', name: 'OverflowX', code: 'PX-5510', leader_id: 'p-23', problem_statement_id: 'ps-2', created_at: minutesAgo(100) },
  ];

  const team_members: TeamMember[] = [
    // Team 1 (5 members - valid)
    { id: 'tm-1', team_id: 't-1', participant_id: 'p-1', role: 'leader', joined_at: minutesAgo(360) },
    { id: 'tm-2', team_id: 't-1', participant_id: 'p-2', role: 'member', joined_at: minutesAgo(355) },
    { id: 'tm-3', team_id: 't-1', participant_id: 'p-3', role: 'member', joined_at: minutesAgo(350) },
    { id: 'tm-4', team_id: 't-1', participant_id: 'p-4', role: 'member', joined_at: minutesAgo(345) },
    { id: 'tm-5', team_id: 't-1', participant_id: 'p-5', role: 'member', joined_at: minutesAgo(340) },

    // Team 2 (4 members - valid)
    { id: 'tm-6', team_id: 't-2', participant_id: 'p-6', role: 'leader', joined_at: minutesAgo(310) },
    { id: 'tm-7', team_id: 't-2', participant_id: 'p-7', role: 'member', joined_at: minutesAgo(305) },
    { id: 'tm-8', team_id: 't-2', participant_id: 'p-8', role: 'member', joined_at: minutesAgo(300) },
    { id: 'tm-9', team_id: 't-2', participant_id: 'p-9', role: 'member', joined_at: minutesAgo(295) },

    // Team 3 (6 members - valid max)
    { id: 'tm-10', team_id: 't-3', participant_id: 'p-10', role: 'leader', joined_at: minutesAgo(260) },
    { id: 'tm-11', team_id: 't-3', participant_id: 'p-11', role: 'member', joined_at: minutesAgo(255) },
    { id: 'tm-12', team_id: 't-3', participant_id: 'p-12', role: 'member', joined_at: minutesAgo(250) },
    { id: 'tm-13', team_id: 't-3', participant_id: 'p-13', role: 'member', joined_at: minutesAgo(245) },
    { id: 'tm-14', team_id: 't-3', participant_id: 'p-14', role: 'member', joined_at: minutesAgo(240) },
    { id: 'tm-15', team_id: 't-3', participant_id: 'p-15', role: 'member', joined_at: minutesAgo(235) },

    // Team 4 (3 members - flagged < 4)
    { id: 'tm-16', team_id: 't-4', participant_id: 'p-16', role: 'leader', joined_at: minutesAgo(210) },
    { id: 'tm-17', team_id: 't-4', participant_id: 'p-17', role: 'member', joined_at: minutesAgo(205) },
    { id: 'tm-18', team_id: 't-4', participant_id: 'p-18', role: 'member', joined_at: minutesAgo(200) },

    // Team 5 (4 members - valid)
    { id: 'tm-19', team_id: 't-5', participant_id: 'p-19', role: 'leader', joined_at: minutesAgo(170) },
    { id: 'tm-20', team_id: 't-5', participant_id: 'p-20', role: 'member', joined_at: minutesAgo(165) },
    { id: 'tm-21', team_id: 't-5', participant_id: 'p-21', role: 'member', joined_at: minutesAgo(160) },
    { id: 'tm-22', team_id: 't-5', participant_id: 'p-22', role: 'member', joined_at: minutesAgo(155) },

    // Team 6 (7 members - flagged > 6)
    { id: 'tm-23', team_id: 't-6', participant_id: 'p-23', role: 'leader', joined_at: minutesAgo(100) },
    { id: 'tm-24', team_id: 't-6', participant_id: 'p-24', role: 'member', joined_at: minutesAgo(95) },
    { id: 'tm-25', team_id: 't-6', participant_id: 'p-25', role: 'member', joined_at: minutesAgo(90) },
    { id: 'tm-26', team_id: 't-6', participant_id: 'p-26', role: 'member', joined_at: minutesAgo(85) },
    { id: 'tm-27', team_id: 't-6', participant_id: 'p-27', role: 'member', joined_at: minutesAgo(80) },
    { id: 'tm-28', team_id: 't-6', participant_id: 'p-28', role: 'member', joined_at: minutesAgo(75) },
    { id: 'tm-29', team_id: 't-6', participant_id: 'p-29', role: 'member', joined_at: minutesAgo(70) },
    // p-30 is unassigned (solo registered)
  ];

  // 22 checked in out of 30
  const presentIds = [
    'p-1', 'p-2', 'p-3', 'p-4', 'p-5',
    'p-6', 'p-7', 'p-8', 'p-9',
    'p-10', 'p-11', 'p-12', 'p-13', 'p-14',
    'p-16', 'p-17',
    'p-19', 'p-20', 'p-21',
    'p-23', 'p-24', 'p-25',
  ];

  const attendance: AttendanceRecord[] = presentIds.map((pid, idx) => ({
    id: `att-${idx + 1}`,
    participant_id: pid,
    marked_at: minutesAgo(180 - idx * 6),
    method: idx % 5 === 0 ? 'manual' : 'qr',
    marked_by: 'admin@pixelhacks.dev',
  }));

  const hackathon_timer: HackathonTimerState = {
    id: 'timer-main',
    status: 'running',
    start_time: new Date(Date.now() - 2 * 3600_000 - 18 * 60_000).toISOString(), // started 2h18m ago -> ~3h42m left of 6h
    duration_seconds: 6 * 3600,
    remaining_seconds_at_pause: null,
    checkpoint_interval_minutes: 30,
    announcement: 'Checkpoint #5 coming up! Make sure your GitHub repo has a clean README before final submission.',
    announcement_updated_at: minutesAgo(14),
    updated_at: minutesAgo(14),
  };

  const submissions: Submission[] = [
    {
      id: 'sub-1',
      team_id: 't-1',
      problem_statement_id: 'ps-1',
      project_title: 'EcoWatt GridAI',
      tagline: 'Predictive HVAC & lighting load balancer for smart campuses',
      github_url: 'https://github.com/neuralforge-px/ecowatt-gridai',
      screenshot_url: svgPreview('EcoWatt GridAI', '#34d399', '#064e3b'),
      video_url: 'https://drive.google.com/file/d/1EcoWattDemoVideo/view',
      submitted_at: minutesAgo(42),
      is_late: false,
    },
    {
      id: 'sub-2',
      team_id: 't-2',
      problem_statement_id: 'ps-2',
      project_title: 'PaySentinel Live',
      tagline: 'Sub-50ms graph anomaly detection for UPI merchant flows',
      github_url: 'https://github.com/gridpulse-dev/paysentinel-live',
      screenshot_url: svgPreview('PaySentinel Live', '#818cf8', '#1e1b4b'),
      video_url: 'https://drive.google.com/file/d/1PaySentinelDemo/view',
      submitted_at: minutesAgo(31),
      is_late: false,
    },
    {
      id: 'sub-3',
      team_id: 't-3',
      problem_statement_id: 'ps-3',
      project_title: 'SwasthyaVoice',
      tagline: 'Offline-first Kannada & Hindi triage assistant for PHCs',
      github_url: 'https://github.com/civiclens-team/swasthyavoice',
      screenshot_url: svgPreview('SwasthyaVoice', '#22d3ee', '#083344'),
      video_url: 'https://drive.google.com/file/d/1SwasthyaVoiceDemo/view',
      submitted_at: minutesAgo(12),
      is_late: true,
    },
    {
      id: 'sub-4',
      team_id: 't-5',
      problem_statement_id: 'ps-4',
      project_title: 'NetSentry Zero',
      tagline: 'Automated rogue AP & TLS downgrade auditor for campus Wi-Fi',
      github_url: 'https://github.com/voltguard-sec/netsentry-zero',
      screenshot_url: svgPreview('NetSentry Zero', '#f59e0b', '#451a03'),
      video_url: 'https://drive.google.com/file/d/1NetSentryDemo/view',
      submitted_at: minutesAgo(19),
      is_late: false,
    },
  ];

  const judges: Judge[] = [
    { id: 'j-1', name: 'Dr. Ananya Rao', email: 'ananya.rao@pixelhacks.dev', expertise: 'AI & Systems', avatar_color: 'bg-indigo-500' },
    { id: 'j-2', name: 'Vikram Mehta', email: 'vikram.mehta@pixelhacks.dev', expertise: 'FinTech & Security', avatar_color: 'bg-emerald-500' },
    { id: 'j-3', name: 'Sarah Chen', email: 'sarah.chen@pixelhacks.dev', expertise: 'Product & UX', avatar_color: 'bg-cyan-500' },
  ];

  const evaluations: Evaluation[] = [
    {
      id: 'ev-1',
      team_id: 't-1',
      judge_id: 'j-1',
      scores: { c1: 9, c2: 9, c3: 8, c4: 9, c5: 10 },
      total_score: 45,
      comments: 'Strong forecasting model and crisp live telemetry visualizations.',
      evaluated_at: minutesAgo(25),
    },
    {
      id: 'ev-2',
      team_id: 't-1',
      judge_id: 'j-3',
      scores: { c1: 9, c2: 8, c3: 9, c4: 9, c5: 9 },
      total_score: 44,
      comments: 'Very polished UI and clear campus deployment story.',
      evaluated_at: minutesAgo(20),
    },
    {
      id: 'ev-3',
      team_id: 't-2',
      judge_id: 'j-2',
      scores: { c1: 8, c2: 9, c3: 8, c4: 8, c5: 9 },
      total_score: 42,
      comments: 'Solid fraud heuristics and low false-positive simulation.',
      evaluated_at: minutesAgo(18),
    },
    {
      id: 'ev-4',
      team_id: 't-2',
      judge_id: 'j-1',
      scores: { c1: 8, c2: 9, c3: 7, c4: 8, c5: 9 },
      total_score: 41,
      comments: 'Impressive streaming throughput benchmark.',
      evaluated_at: minutesAgo(15),
    },
    {
      id: 'ev-5',
      team_id: 't-3',
      judge_id: 'j-3',
      scores: { c1: 9, c2: 8, c3: 9, c4: 8, c5: 10 },
      total_score: 44,
      comments: 'High social impact; regional voice fallback works smoothly.',
      evaluated_at: minutesAgo(9),
    },
    {
      id: 'ev-6',
      team_id: 't-5',
      judge_id: 'j-2',
      scores: { c1: 8, c2: 8, c3: 7, c4: 8, c5: 8 },
      total_score: 39,
      comments: 'Practical security audit workflow.',
      evaluated_at: minutesAgo(6),
    },
  ];

  const email_templates: EmailTemplate[] = [
    {
      id: 'et-1',
      key: 'registration_confirmation',
      name: 'Registration Confirmation',
      subject: 'Welcome to PixelHacks 2026, {{name}}! Your QR Pass is Ready',
      body: `Hi {{name}},\n\nYour registration for PixelHacks 2026 (6-Hour Campus Hackathon) is confirmed!\n\nRoll No: {{roll_no}}\nCollege: {{college}}\n\nNext steps:\n1. Create or join a team (4–6 members) using your portal.\n2. Download your QR ID card for venue check-in.\n\nSee you at {{venue}}!\n— PixelHacks Organizing Team`,
      placeholders: ['{{name}}', '{{roll_no}}', '{{college}}', '{{venue}}'],
      updated_at: minutesAgo(500),
    },
    {
      id: 'et-2',
      key: 'team_formation',
      name: 'Team Formation Confirmation',
      subject: 'Team {{team_name}} ({{team_code}}) is Locked In!',
      body: `Hey {{name}},\n\nAwesome news — you are now part of team {{team_name}} (Code: {{team_code}}).\n\nTeam Leader: {{leader_name}}\nCurrent Size: {{member_count}} members\n\nRemember to stay between 4 and 6 members before problem selection opens.\n\nHappy hacking!\n— PixelHacks Team`,
      placeholders: ['{{name}}', '{{team_name}}', '{{team_code}}', '{{leader_name}}', '{{member_count}}'],
      updated_at: minutesAgo(450),
    },
    {
      id: 'et-3',
      key: 'problem_announcement',
      name: 'Problem Statement Announcement',
      subject: 'Problem Statements Are Now LIVE for PixelHacks!',
      body: `Hello {{team_name}},\n\nProblem statements are officially unlocked on your PixelHacks dashboard! Head over now to pick your track before slots fill up.\n\nTeam Code: {{team_code}}\nSelected Track Slots: Limited per problem statement.\n\nMay the best build win!\n— PixelHacks Team`,
      placeholders: ['{{team_name}}', '{{team_code}}'],
      updated_at: minutesAgo(300),
    },
    {
      id: 'et-4',
      key: 'reminder',
      name: 'Checkpoint & Submission Reminder',
      subject: '[Action Required] {{time_remaining}} left — Submit {{team_name}} Project',
      body: `Hi {{name}} & Team {{team_name}},\n\nOnly {{time_remaining}} remain on the PixelHacks 6-hour clock!\n\nPlease make sure your submission includes:\n- Public GitHub repository URL\n- High-resolution project screenshot\n- Google Drive demo video link\n\nLate submissions are flagged automatically once the timer hits 00:00:00.\n— PixelHacks Team`,
      placeholders: ['{{name}}', '{{team_name}}', '{{time_remaining}}'],
      updated_at: minutesAgo(120),
    },
    {
      id: 'et-5',
      key: 'results',
      name: 'Winners & Results Announcement',
      subject: 'PixelHacks 2026 Results Are Out! 🎉',
      body: `Congratulations {{name}} and Team {{team_name}}!\n\nThank you for shipping incredible projects in just 6 hours at {{venue}}.\n\nThe official winners and track awards are now live on the PixelHacks portal.\n\nKeep building,\n— PixelHacks Organizing Committee`,
      placeholders: ['{{name}}', '{{team_name}}', '{{venue}}'],
      updated_at: minutesAgo(60),
    },
  ];

  const settings: HackathonSettings = {
    id: 'settings-main',
    hackathon_name: 'PixelHacks 2026',
    event_date: '2026-12-12',
    venue: 'Main Innovation Auditorium, Block C',
    min_team_size: 4,
    max_team_size: 5,
    registration_open: true,
    attendance_optional: false,
    results_published: false,
    evaluation_criteria: [
      { id: 'c1', name: 'Innovation', description: 'Originality of idea and creative problem-solving approach', max_score: 10, weight: 1 },
      { id: 'c2', name: 'Technical Complexity', description: 'Architecture depth, engineering rigor, and working demo', max_score: 10, weight: 1 },
      { id: 'c3', name: 'UI/UX', description: 'Usability, visual clarity, and polish of the interface', max_score: 10, weight: 1 },
      { id: 'c4', name: 'Presentation', description: 'Clarity of pitch, demo video, and documentation', max_score: 10, weight: 1 },
      { id: 'c5', name: 'Relevance', description: 'Alignment with the chosen problem statement and real-world impact', max_score: 10, weight: 1 },
    ],
    admin_accounts: [
      { id: 'adm-1', name: 'Saranya K', email: 'admin@pixelhacks.dev', role: 'super_admin', added_at: minutesAgo(1440) },
      { id: 'adm-2', name: 'Rohan Desai', email: 'rohan.ops@pixelhacks.dev', role: 'organizer', added_at: minutesAgo(720) },
      { id: 'adm-3', name: 'Maya Lin', email: 'maya.checkin@pixelhacks.dev', role: 'volunteer', added_at: minutesAgo(360) },
    ],
    updated_at: minutesAgo(30),
  };

  const winners: WinnersState = {
    overall: {
      first_team_id: 't-1',
      second_team_id: 't-3',
      third_team_id: 't-2',
    },
    track_winners: {
      'Sustainability & GreenTech': 't-1',
      'FinTech & Security': 't-2',
      'HealthTech': 't-3',
      'Cybersecurity': 't-5',
    },
    published: false,
    published_at: null,
  };

  const activities: ActivityFeedItem[] = [
    { id: 'act-1', type: 'evaluation', title: 'Judge score submitted', description: 'Vikram Mehta evaluated VoltGuard (39/50)', timestamp: minutesAgo(6) },
    { id: 'act-2', type: 'submission', title: 'Late submission received', description: 'CivicLens submitted SwasthyaVoice (PS-03)', timestamp: minutesAgo(12) },
    { id: 'act-3', type: 'submission', title: 'Project submitted', description: 'VoltGuard submitted NetSentry Zero (PS-04)', timestamp: minutesAgo(19) },
    { id: 'act-4', type: 'submission', title: 'Project submitted', description: 'GridPulse submitted PaySentinel Live (PS-02)', timestamp: minutesAgo(31) },
    { id: 'act-5', type: 'registration', title: 'New participant registered', description: 'Omkar Naik (RV College of Engineering) joined', timestamp: minutesAgo(35) },
    { id: 'act-6', type: 'submission', title: 'Project submitted', description: 'NeuralForge submitted EcoWatt GridAI (PS-01)', timestamp: minutesAgo(42) },
    { id: 'act-7', type: 'team_created', title: 'New team created', description: 'OverflowX (PX-5510) created by Zoya Khan', timestamp: minutesAgo(100) },
  ];

  return {
    participants,
    teams,
    team_members,
    problem_statements,
    attendance,
    hackathon_timer,
    submissions,
    judges,
    evaluations,
    email_templates,
    settings,
    winners,
    activities,
  };
}

type Listener = () => void;
const listeners = new Set<Listener>();

function loadFromStorage(): MockDatabase {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialMockDatabase();
    const parsed = JSON.parse(raw) as MockDatabase;
    if (!parsed || !Array.isArray(parsed.participants) || !parsed.hackathon_timer) {
      return createInitialMockDatabase();
    }
    return parsed;
  } catch {
    return createInitialMockDatabase();
  }
}

let dbCache: MockDatabase = loadFromStorage();

export function getMockDb(): MockDatabase {
  return dbCache;
}

export function updateMockDb(updater: (draft: MockDatabase) => void): MockDatabase {
  const clone = structuredClone(dbCache);
  updater(clone);
  dbCache = clone;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dbCache));
  } catch {
    // ignore storage quota errors
  }
  listeners.forEach((fn) => fn());
  return dbCache;
}

export function resetMockDb(): MockDatabase {
  dbCache = createInitialMockDatabase();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dbCache));
  } catch {
    // ignore
  }
  listeners.forEach((fn) => fn());
  return dbCache;
}

export function subscribeMockDb(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function pushActivity(
  draft: MockDatabase,
  item: Omit<ActivityFeedItem, 'id' | 'timestamp'>,
): void {
  draft.activities.unshift({
    ...item,
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  });
  draft.activities = draft.activities.slice(0, 30);
}
