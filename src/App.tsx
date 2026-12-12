import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthModal, type AuthModalMode } from './components/AuthModal';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { PrizesAndFaq } from './components/PrizesAndFaq';
import { ProtectedAdminRoute } from './components/ProtectedAdminRoute';
import { RoleDashboard } from './components/RoleDashboard';
import { Tracks } from './components/Tracks';
import ScrollTimeline, { type Milestone } from './components/ui/scroll-timeline';
import { ToastProvider } from './components/ui/toast';
import { type ManualMemberPayload } from './components/dashboard/UserTeamSection';
import { UserDashboard } from './components/UserDashboard';
import { findMemberConflict, findTeamForParticipant } from './utils/teamAccess';
import { AdminAuthProvider, useAdminAuth } from './contexts/AdminAuthContext';
import { ThemeProvider as AdminThemeProvider } from './contexts/ThemeContext';
import { TimerProvider } from './contexts/TimerContext';
import { AdminLayout } from './layouts/AdminLayout';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AttendanceScanPage } from './pages/admin/AttendanceScanPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { EmailsPage } from './pages/admin/EmailsPage';
import { EvaluationPage } from './pages/admin/EvaluationPage';
import { ProblemsPage } from './pages/admin/ProblemsPage';
import { SettingsPage } from './pages/admin/SettingsPage';
import { SubmissionsPage } from './pages/admin/SubmissionsPage';
import { TeamsPage } from './pages/admin/TeamsPage';
import { TimerPage } from './pages/admin/TimerPage';
import { WinnersPage } from './pages/admin/WinnersPage';
import {
  EVENT_INFO,
  INITIAL_APPLICATIONS,
  INITIAL_TEAMS,
  MAX_TEAM_SIZE,
  MIN_TEAM_SIZE,
} from './data/hackathonData';
import type {
  ApplicationStatus,
  AuthSession,
  HackerApplication,
  RegistrationPayload,
  TeamDetails,
  TeamMember,
} from './types/auth';

const SESSION_STORAGE_KEY = 'hacksphere_auth_session';
const APPLICATIONS_STORAGE_KEY = 'hacksphere_applications';
const TEAMS_STORAGE_KEY = 'hacksphere_teams_v3';
const DASHBOARD_HASH = '#/dashboard';

const EVENT_MILESTONES: Milestone[] = [
  {
    id: 'day1-checkin',
    date: 'DAY 1 · 5:00 PM',
    title: 'Check-in & Opening Keynote',
    description:
      'Pick up your swag kit at the Main Atrium and join the opening keynote at Auditorium A.',
    color: '#4285F4',
  },
  {
    id: 'day1-mixer',
    date: 'DAY 1 · 7:30 PM',
    title: 'Team Mixer & Challenge Kickoff',
    description:
      'Meet fellow builders over dinner, lock in your team of 4–5, and explore the track problem statements.',
    color: '#EA4335',
  },
  {
    id: 'day1-hacking',
    date: 'DAY 1 · 8:30 PM',
    title: 'Hacking Officially Begins',
    description:
      '48 hours on the clock — start prototyping with Gemini APIs, Cloud credits, and mentor guidance.',
    color: '#FBBC05',
  },
  {
    id: 'day2-workshops',
    date: 'DAY 2 · 2:00 PM',
    title: 'AI Workshops & Mentor Hours',
    description:
      'Hands-on sessions on Rapid AI Prototyping and Pitching Your MVP with Google Developer Experts.',
    color: '#34A853',
  },
  {
    id: 'day2-midnight',
    date: 'DAY 2 · 11:59 PM',
    title: 'Midnight Checkpoint & Fuel',
    description:
      'Late-night snacks, hardware lab access, and architecture reviews as teams polish their builds.',
    color: '#4285F4',
  },
  {
    id: 'day3-expo',
    date: 'DAY 3 · 9:00 AM',
    title: 'Submissions & Live Expo Judging',
    description:
      'Submit your final project, demo live at the Main Expo Floor, and present to the judging panel.',
    color: '#EA4335',
  },
  {
    id: 'day3-finals',
    date: 'DAY 3 · 2:00 PM',
    title: 'Finalist Demos & Awards Ceremony',
    description:
      'Top finalist teams pitch on the Auditorium A stage, followed by prize announcements and closing.',
    color: '#34A853',
  },
];

type AppPage = 'home' | 'dashboard';

function loadSavedSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      typeof parsed.name === 'string' &&
      typeof parsed.email === 'string' &&
      (parsed.role === 'user' || parsed.role === 'admin')
    ) {
      return { name: parsed.name, email: parsed.email, role: parsed.role };
    }
    return null;
  } catch {
    return null;
  }
}

function loadJsonArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function loadApplications(): HackerApplication[] {
  const saved = loadJsonArray(APPLICATIONS_STORAGE_KEY, INITIAL_APPLICATIONS);
  const savedEmails = new Set(saved.map((app) => app.email.toLowerCase()));
  const missingDefaults = INITIAL_APPLICATIONS.filter(
    (app) => !savedEmails.has(app.email.toLowerCase()),
  );
  return missingDefaults.length > 0 ? [...saved, ...missingDefaults] : saved;
}

function buildMemberFromApp(app: HackerApplication, role: string): TeamMember {
  const branchSection = [app.branch, app.section ? `Sec ${app.section}` : '']
    .filter(Boolean)
    .join(' - ');
  return {
    id: `mem-${app.id}`,
    name: app.name,
    email: app.email,
    rollNo: app.rollNo || 'N/A',
    branchSection: branchSection || 'N/A',
    role,
  };
}

function PublicApp() {
  const navigate = useNavigate();
  const { signIn: signInAdmin } = useAdminAuth();
  const [teams, setTeams] = useState<TeamDetails[]>(() =>
    loadJsonArray(TEAMS_STORAGE_KEY, INITIAL_TEAMS),
  );
  const [session, setSession] = useState<AuthSession | null>(() => {
    const saved = loadSavedSession();
    if (saved && saved.role === 'user' && findMemberConflict(loadJsonArray(TEAMS_STORAGE_KEY, INITIAL_TEAMS), saved.email)) {
      return null;
    }
    return saved;
  });
  const [page, setPage] = useState<AppPage>(() =>
    window.location.hash === DASHBOARD_HASH && loadSavedSession() ? 'dashboard' : 'home',
  );
  const [applications, setApplications] = useState<HackerApplication[]>(() => loadApplications());
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode | null>(null);

  useEffect(() => {
    setApplications((prev) => {
      const existingEmails = new Set(prev.map((app) => app.email.toLowerCase()));
      const missing = INITIAL_APPLICATIONS.filter(
        (app) => !existingEmails.has(app.email.toLowerCase()),
      );
      return missing.length > 0 ? [...prev, ...missing] : prev;
    });
  }, []);

  useEffect(() => {
    try {
      if (session) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage failures in restricted browsing contexts
    }
  }, [session]);

  useEffect(() => {
    setApplications((prev) => {
      const existingEmails = new Set(prev.map((app) => app.email.toLowerCase()));
      const missing = INITIAL_APPLICATIONS.filter(
        (app) => !existingEmails.has(app.email.toLowerCase()),
      );
      return missing.length > 0 ? [...prev, ...missing] : prev;
    });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(applications));
    } catch {
      // Ignore storage failures
    }
  }, [applications]);

  useEffect(() => {
    setApplications((prev) => {
      const existingEmails = new Set(prev.map((app) => app.email.toLowerCase()));
      const missing = INITIAL_APPLICATIONS.filter(
        (app) => !existingEmails.has(app.email.toLowerCase()),
      );
      return missing.length > 0 ? [...prev, ...missing] : prev;
    });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(TEAMS_STORAGE_KEY, JSON.stringify(teams));
    } catch {
      // Ignore storage failures
    }
  }, [teams]);

  useEffect(() => {
    if (session?.role === 'user' && findMemberConflict(teams, session.email)) {
      setSession(null);
      setPage('home');
    }
  }, [session, teams]);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === DASHBOARD_HASH && session) {
        setPage('dashboard');
      } else {
        setPage('home');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [session]);

  const navigateTo = (nextPage: AppPage) => {
    setPage(nextPage);
    if (nextPage === 'dashboard') {
      if (window.location.hash !== DASHBOARD_HASH) {
        window.location.hash = DASHBOARD_HASH;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (window.location.hash === DASHBOARD_HASH) {
        window.history.pushState(null, '', window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    setSession(null);
    navigateTo('home');
  };

  const handleUpdateApplicationStatus = (id: string, status: ApplicationStatus) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status } : app)),
    );
  };

  const ensureLeaderApplication = (nextSession: AuthSession) => {
    setApplications((prev) => {
      const exists = prev.some(
        (app) => app.email.toLowerCase() === nextSession.email.toLowerCase(),
      );
      if (exists) return prev;
      const newApp: HackerApplication = {
        id: `app-${Date.now()}`,
        name: nextSession.name,
        email: nextSession.email,
        status: 'approved',
        submittedAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      };
      return [newApp, ...prev];
    });
  };

  const handleSaveRegistration = (data: RegistrationPayload, redirectToUserDashboard = false) => {
    const newApp: HackerApplication = {
      id: `app-${Date.now()}`,
      ...data,
      status: 'pending',
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    setApplications((prev) => {
      const existingIndex = prev.findIndex(
        (app) => app.email.toLowerCase() === data.email.toLowerCase(),
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          ...newApp,
          id: updated[existingIndex].id,
          gender: updated[existingIndex].gender ?? newApp.gender,
          avatarId: updated[existingIndex].avatarId ?? newApp.avatarId,
        };
        return updated;
      }
      return [newApp, ...prev];
    });

    if (redirectToUserDashboard) {
      if (findMemberConflict(teams, data.email, data.rollNo)) {
        return;
      }
      setSession({
        name: data.name,
        email: data.email,
        role: 'user',
      });
      navigateTo('dashboard');
    }
  };

  const currentUserApplication = session
    ? applications.find((app) => app.email.toLowerCase() === session.email.toLowerCase())
    : undefined;

  const handleCreateTeam = (teamName: string) => {
    if (!currentUserApplication) return;
    const teamCode = `HS-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTeam: TeamDetails = {
      teamName,
      teamCode,
      leadEmail: currentUserApplication.email,
      isFormed: false,
      members: [buildMemberFromApp(currentUserApplication, 'Team Lead')],
    };
    setTeams((prev) => [newTeam, ...prev]);
  };

  const handleAddTeamMember = (teamCode: string, member: ManualMemberPayload): string | null => {
    const targetTeam = teams.find((t) => t.teamCode === teamCode);
    if (!targetTeam) return 'Team not found.';
    if (targetTeam.members.length >= MAX_TEAM_SIZE) {
      return `Team has already reached ${MAX_TEAM_SIZE}/${MAX_TEAM_SIZE} members.`;
    }

    const conflictTeam = findTeamForParticipant(teams, member.email, member.rollNo);
    if (conflictTeam) {
      return conflictTeam.teamCode === teamCode
        ? `${member.name} (or this email/roll no) is already in your team.`
        : `${member.name} (or this email/roll no) is already part of ${conflictTeam.teamName}.`;
    }

    const branchSection = [member.branch, member.section ? `Sec ${member.section}` : '']
      .filter(Boolean)
      .join(' - ');

    const newMember: TeamMember = {
      id: `mem-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: member.name,
      email: member.email,
      rollNo: member.rollNo,
      branchSection: branchSection || 'N/A',
      role: member.role || 'Member',
    };

    setTeams((prev) =>
      prev.map((team) =>
        team.teamCode === teamCode ? { ...team, members: [...team.members, newMember] } : team,
      ),
    );
    return null;
  };

  const handleAddDemoMembers = (teamCode: string): number => {
    const targetTeam = teams.find((t) => t.teamCode === teamCode);
    if (!targetTeam || targetTeam.members.length >= MAX_TEAM_SIZE) return 0;

    const targetCount =
      targetTeam.members.length < MIN_TEAM_SIZE
        ? MIN_TEAM_SIZE
        : Math.min(MAX_TEAM_SIZE, targetTeam.members.length + 1);
    const needed = targetCount - targetTeam.members.length;
    if (needed <= 0) return 0;

    const demoRoles = ['Frontend', 'Backend', 'UI / UX', 'AI / ML'];
    const freeApplicants = applications.filter(
      (app) => !findTeamForParticipant(teams, app.email, app.rollNo),
    );

    const addedMembers: TeamMember[] = [];
    for (const app of freeApplicants) {
      if (addedMembers.length >= needed) break;
      const role = demoRoles[(targetTeam.members.length + addedMembers.length - 1) % demoRoles.length] ?? 'Member';
      addedMembers.push(buildMemberFromApp(app, role));
    }

    const fallbackPeers: TeamMember[] = [
      {
        id: `demo-mem-1-${Date.now()}`,
        name: 'Rohan Mehta',
        email: 'rohan.demo@college.edu',
        rollNo: '22CS301',
        branchSection: 'CSE - Sec A',
        role: 'Frontend',
      },
      {
        id: `demo-mem-2-${Date.now()}`,
        name: 'Diya Nair',
        email: 'diya.demo@college.edu',
        rollNo: '22CS302',
        branchSection: 'CSE - Sec B',
        role: 'Backend',
      },
      {
        id: `demo-mem-3-${Date.now()}`,
        name: 'Karthik Rao',
        email: 'karthik.demo@college.edu',
        rollNo: '22IT303',
        branchSection: 'IT - Sec A',
        role: 'UI / UX',
      },
      {
        id: `demo-mem-4-${Date.now()}`,
        name: 'Meera Iyer',
        email: 'meera.demo@college.edu',
        rollNo: '22EC304',
        branchSection: 'ECE - Sec B',
        role: 'AI / ML',
      },
    ];

    for (const peer of fallbackPeers) {
      if (addedMembers.length >= needed) break;
      const alreadyInTeams = Boolean(findTeamForParticipant(teams, peer.email, peer.rollNo));
      const alreadyQueued = addedMembers.some(
        (m) => m.email?.toLowerCase() === peer.email?.toLowerCase(),
      );
      if (!alreadyInTeams && !alreadyQueued) {
        addedMembers.push(peer);
      }
    }

    if (addedMembers.length === 0) return 0;

    setTeams((prev) =>
      prev.map((team) =>
        team.teamCode === teamCode
          ? { ...team, members: [...team.members, ...addedMembers] }
          : team,
      ),
    );
    return addedMembers.length;
  };

  const handleUpdateTeam = (nextTeam: TeamDetails) => {
    setTeams((prev) => prev.map((t) => (t.teamCode === nextTeam.teamCode ? nextTeam : t)));
  };

  const handleDisbandTeam = (teamCode: string) => {
    setTeams((prev) => prev.filter((team) => team.teamCode !== teamCode));
  };

  const isDashboardView = page === 'dashboard' && session !== null;

  const handleDirectAdminPanel = async () => {
    try {
      await signInAdmin('admin@pixelhacks.dev', 'admin1234');
      navigate('/admin/dashboard');
    } catch {
      navigate('/admin/login');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {isDashboardView ? (
        session.role === 'admin' ? (
          <RoleDashboard
            session={session}
            applications={applications}
            onUpdateStatus={handleUpdateApplicationStatus}
            onLogout={handleLogout}
          />
        ) : (
          <UserDashboard
            session={session}
            existingApplication={currentUserApplication}
            allApplications={applications}
            teams={teams}
            onSubmitRegistration={(payload) => {
              handleSaveRegistration(payload, true);
            }}
            onCreateTeam={handleCreateTeam}
            onAddTeamMember={handleAddTeamMember}
            onAddDemoMembers={handleAddDemoMembers}
            onUpdateTeam={handleUpdateTeam}
            onDisbandTeam={handleDisbandTeam}
            onLogout={handleLogout}
          />
        )
      ) : (
        <>
          <main>
            <Hero
              session={session}
              onOpenLogin={() => setAuthModalMode('login')}
              onAdminLogin={handleDirectAdminPanel}
              onLogout={handleLogout}
              onOpenRegister={() => setAuthModalMode('register')}
              onOpenDashboard={() => navigateTo('dashboard')}
            />
            <section
              id="timeline-flow"
              className="w-full border-t border-b border-white/10 bg-[#0d111a] py-20 text-white sm:py-28"
            >
              <div className="mx-auto mb-8 max-w-4xl px-4 text-center sm:mb-12">
                <p className="font-mono text-xs tracking-[0.24em] text-[#4285F4] uppercase">
                  {EVENT_INFO.dates} · 48 Hours
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
                  Event Timeline Flow
                </h2>
              </div>
              <ScrollTimeline milestones={EVENT_MILESTONES} />
            </section>
            <Tracks />
            <PrizesAndFaq />
          </main>
          <Footer />
        </>
      )}

      <AuthModal
        mode={authModalMode}
        teams={teams}
        onChangeMode={(nextMode) => setAuthModalMode(nextMode)}
        onClose={() => setAuthModalMode(null)}
        onLogin={(nextSession) => {
          if (nextSession.role === 'admin') {
            void handleDirectAdminPanel();
            return;
          }
          if (findMemberConflict(teams, nextSession.email)) {
            return;
          }
          ensureLeaderApplication(nextSession);
          setSession(nextSession);
          navigateTo('dashboard');
        }}
        onSubmitApplication={(payload) => handleSaveRegistration(payload, true)}
      />
    </div>
  );
}

export function App() {
  return (
    <AdminThemeProvider>
      <ToastProvider>
        <AdminAuthProvider>
          <TimerProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<PublicApp />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />

                <Route path="/admin" element={<ProtectedAdminRoute />}>
                  <Route element={<AdminLayout />}>
                    <Route index element={<Navigate to="/admin/dashboard" replace />} />
                    <Route path="dashboard" element={<DashboardPage />} />
                    <Route path="teams" element={<TeamsPage />} />
                    <Route path="teams/:teamId" element={<TeamsPage />} />
                    <Route path="attendance" element={<AttendanceScanPage />} />
                    <Route path="problems" element={<ProblemsPage />} />
                    <Route path="timer" element={<TimerPage />} />
                    <Route path="submissions" element={<SubmissionsPage />} />
                    <Route path="evaluation" element={<EvaluationPage />} />
                    <Route path="winners" element={<WinnersPage />} />
                    <Route path="emails" element={<EmailsPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                  </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </TimerProvider>
        </AdminAuthProvider>
      </ToastProvider>
    </AdminThemeProvider>
  );
}

export default App;
