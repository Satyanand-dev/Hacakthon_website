import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthModal, type AuthModalMode } from './components/AuthModal';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { PrizesAndFaq } from './components/PrizesAndFaq';
import { ProtectedAdminRoute } from './components/ProtectedAdminRoute';
import { RoleDashboard } from './components/RoleDashboard';
import { Schedule } from './components/Schedule';
import { Tracks } from './components/Tracks';
import { ToastProvider } from './components/ui/toast';
import { UserDashboard } from './components/UserDashboard';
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
  TeamInviteRequest,
  TeamJoinRequest,
  TeamMember,
} from './types/auth';

const SESSION_STORAGE_KEY = 'hacksphere_auth_session';
const APPLICATIONS_STORAGE_KEY = 'hacksphere_applications';
const TEAMS_STORAGE_KEY = 'hacksphere_teams_v2';
const JOIN_REQUESTS_STORAGE_KEY = 'hacksphere_join_requests';
const TEAM_INVITES_STORAGE_KEY = 'hacksphere_team_invites';
const DASHBOARD_HASH = '#/dashboard';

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
  const [session, setSession] = useState<AuthSession | null>(() => loadSavedSession());
  const [page, setPage] = useState<AppPage>(() =>
    window.location.hash === DASHBOARD_HASH && loadSavedSession() ? 'dashboard' : 'home',
  );
  const [applications, setApplications] = useState<HackerApplication[]>(() => loadApplications());
  const [teams, setTeams] = useState<TeamDetails[]>(() =>
    loadJsonArray(TEAMS_STORAGE_KEY, INITIAL_TEAMS),
  );
  const [joinRequests, setJoinRequests] = useState<TeamJoinRequest[]>(() =>
    loadJsonArray(JOIN_REQUESTS_STORAGE_KEY, []),
  );
  const [teamInvites, setTeamInvites] = useState<TeamInviteRequest[]>(() =>
    loadJsonArray(TEAM_INVITES_STORAGE_KEY, []),
  );
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode | null>(null);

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
    try {
      window.localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(applications));
    } catch {
      // Ignore storage failures
    }
  }, [applications]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TEAMS_STORAGE_KEY, JSON.stringify(teams));
    } catch {
      // Ignore storage failures
    }
  }, [teams]);

  useEffect(() => {
    try {
      window.localStorage.setItem(JOIN_REQUESTS_STORAGE_KEY, JSON.stringify(joinRequests));
    } catch {
      // Ignore storage failures
    }
  }, [joinRequests]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TEAM_INVITES_STORAGE_KEY, JSON.stringify(teamInvites));
    } catch {
      // Ignore storage failures
    }
  }, [teamInvites]);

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

  const handleCreateDemoTeam = () => {
    if (!currentUserApplication) return;
    const alreadyInTeam = teams.some((t) =>
      t.members.some(
        (m) => m.email?.toLowerCase() === currentUserApplication.email.toLowerCase(),
      ),
    );
    if (alreadyInTeam) return;

    const assignedEmails = new Set(
      teams.flatMap((t) =>
        t.members.map((m) => m.email?.toLowerCase()).filter((e): e is string => Boolean(e)),
      ),
    );
    assignedEmails.add(currentUserApplication.email.toLowerCase());

    const freeParticipants = applications.filter(
      (app) => !assignedEmails.has(app.email.toLowerCase()),
    );

    const demoMembers: TeamMember[] = [
      buildMemberFromApp(currentUserApplication, 'Team Lead'),
      ...freeParticipants
        .slice(0, MIN_TEAM_SIZE - 1)
        .map((app) => buildMemberFromApp(app, 'Member')),
    ];

    const fallbackPeers: TeamMember[] = [
      {
        id: `demo-mem-1-${Date.now()}`,
        name: 'Rohan Mehta',
        email: 'rohan.demo@college.edu',
        rollNo: '22CS301',
        branchSection: 'CSE - Sec A',
        role: 'Member',
      },
      {
        id: `demo-mem-2-${Date.now()}`,
        name: 'Diya Nair',
        email: 'diya.demo@college.edu',
        rollNo: '22CS302',
        branchSection: 'CSE - Sec B',
        role: 'Member',
      },
      {
        id: `demo-mem-3-${Date.now()}`,
        name: 'Karthik Rao',
        email: 'karthik.demo@college.edu',
        rollNo: '22IT303',
        branchSection: 'IT - Sec A',
        role: 'Member',
      },
    ];

    while (demoMembers.length < MIN_TEAM_SIZE && fallbackPeers.length > 0) {
      const next = fallbackPeers.shift();
      if (next) demoMembers.push(next);
    }

    const teamCode = `HS-${Math.floor(1000 + Math.random() * 9000)}`;
    const demoTeam: TeamDetails = {
      teamName: 'Demo Squad',
      teamCode,
      leadEmail: currentUserApplication.email,
      isFormed: true,
      members: demoMembers,
    };
    setTeams((prev) => [demoTeam, ...prev]);
  };

  const handleSendJoinRequest = (teamCode: string): string | null => {
    if (!currentUserApplication) return 'Complete registration first.';
    const target = teams.find((t) => t.teamCode.toLowerCase() === teamCode.toLowerCase());
    if (!target) return 'Selected team was not found.';
    if (target.members.length >= MAX_TEAM_SIZE) {
      return `${target.teamName} already has ${MAX_TEAM_SIZE}/${MAX_TEAM_SIZE} members.`;
    }

    const alreadyPending = joinRequests.some(
      (req) =>
        req.teamCode === target.teamCode &&
        req.applicantEmail.toLowerCase() === currentUserApplication.email.toLowerCase() &&
        req.status === 'pending',
    );
    if (alreadyPending) {
      return `You already have a pending join request for ${target.teamName}.`;
    }

    const branchSection = [
      currentUserApplication.branch,
      currentUserApplication.section ? `Sec ${currentUserApplication.section}` : '',
    ]
      .filter(Boolean)
      .join(' - ');

    const request: TeamJoinRequest = {
      id: `jr-${Date.now()}`,
      teamCode: target.teamCode,
      teamName: target.teamName,
      applicantName: currentUserApplication.name,
      applicantEmail: currentUserApplication.email,
      applicantRollNo: currentUserApplication.rollNo || 'N/A',
      applicantBranchSection: branchSection || 'N/A',
      status: 'pending',
      createdAt: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };

    setJoinRequests((prev) => [
      request,
      ...prev.filter(
        (req) =>
          !(
            req.teamCode === target.teamCode &&
            req.applicantEmail.toLowerCase() === currentUserApplication.email.toLowerCase()
          ),
      ),
    ]);
    return null;
  };

  const handleCancelJoinRequest = (requestId: string) => {
    setJoinRequests((prev) => prev.filter((req) => req.id !== requestId));
  };

  const handleRespondJoinRequest = (requestId: string, accept: boolean) => {
    const req = joinRequests.find((item) => item.id === requestId);
    if (!req) return;

    if (!accept) {
      setJoinRequests((prev) =>
        prev.map((item) => (item.id === requestId ? { ...item, status: 'declined' } : item)),
      );
      return;
    }

    setTeams((prev) =>
      prev.map((team) => {
        if (team.teamCode !== req.teamCode || team.members.length >= MAX_TEAM_SIZE) return team;
        const alreadyMember = team.members.some(
          (m) => m.email?.toLowerCase() === req.applicantEmail.toLowerCase(),
        );
        if (alreadyMember) return team;
        const nextMembers = [
          ...team.members,
          {
            id: `mem-${Date.now()}`,
            name: req.applicantName,
            email: req.applicantEmail,
            rollNo: req.applicantRollNo,
            branchSection: req.applicantBranchSection,
            role: 'Member',
          },
        ];
        return {
          ...team,
          isFormed: team.isFormed || nextMembers.length >= MIN_TEAM_SIZE,
          members: nextMembers,
        };
      }),
    );

    setJoinRequests((prev) =>
      prev.map((item) => (item.id === requestId ? { ...item, status: 'accepted' } : item)),
    );
  };

  const handleSendTeamInvite = (
    teamCode: string,
    target: { name: string; email: string; rollNo: string },
  ): string | null => {
    if (!currentUserApplication) return 'Complete registration first.';
    const team = teams.find((t) => t.teamCode === teamCode);
    if (!team) return 'Team not found.';
    const pendingInvitesForTeam = teamInvites.filter(
      (inv) => inv.teamCode === teamCode && inv.status === 'pending',
    ).length;
    if (team.members.length + pendingInvitesForTeam >= MAX_TEAM_SIZE) {
      return `Team has already reached ${MAX_TEAM_SIZE}/${MAX_TEAM_SIZE} members/invites.`;
    }

    const alreadyMember = team.members.some(
      (m) =>
        (target.email && m.email?.toLowerCase() === target.email.toLowerCase()) ||
        (target.rollNo && m.rollNo.toLowerCase() === target.rollNo.toLowerCase()),
    );
    if (alreadyMember) return `${target.name} is already a member of this team.`;

    const alreadyInvited = teamInvites.some(
      (inv) =>
        inv.teamCode === teamCode &&
        inv.status === 'pending' &&
        ((target.email && inv.targetEmail.toLowerCase() === target.email.toLowerCase()) ||
          inv.targetName.toLowerCase() === target.name.toLowerCase()),
    );
    if (alreadyInvited) return `An invitation is already pending for ${target.name}.`;

    const invite: TeamInviteRequest = {
      id: `inv-${Date.now()}`,
      teamCode: team.teamCode,
      teamName: team.teamName,
      invitedByName: currentUserApplication.name,
      targetName: target.name,
      targetEmail: target.email,
      targetRollNo: target.rollNo,
      status: 'pending',
      createdAt: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };

    setTeamInvites((prev) => [
      invite,
      ...prev.filter(
        (inv) =>
          !(
            inv.teamCode === teamCode &&
            inv.targetEmail.toLowerCase() === target.email.toLowerCase()
          ),
      ),
    ]);
    return null;
  };

  const handleCancelTeamInvite = (inviteId: string) => {
    setTeamInvites((prev) => prev.filter((inv) => inv.id !== inviteId));
  };

  const handleRespondTeamInvite = (inviteId: string, accept: boolean) => {
    const invite = teamInvites.find((item) => item.id === inviteId);
    if (!invite || !currentUserApplication) return;

    if (!accept) {
      setTeamInvites((prev) =>
        prev.map((item) => (item.id === inviteId ? { ...item, status: 'declined' } : item)),
      );
      return;
    }

    setTeams((prev) =>
      prev.map((team) => {
        if (team.teamCode !== invite.teamCode || team.members.length >= MAX_TEAM_SIZE) return team;
        const alreadyMember = team.members.some(
          (m) => m.email?.toLowerCase() === currentUserApplication.email.toLowerCase(),
        );
        if (alreadyMember) {
          return { ...team, isFormed: team.isFormed || team.members.length >= MIN_TEAM_SIZE };
        }
        const nextMembers = [...team.members, buildMemberFromApp(currentUserApplication, 'Member')];
        return {
          ...team,
          isFormed: team.isFormed || nextMembers.length >= MIN_TEAM_SIZE,
          members: nextMembers,
        };
      }),
    );

    setTeamInvites((prev) =>
      prev.map((item) => (item.id === inviteId ? { ...item, status: 'accepted' } : item)),
    );
  };

  const handleUpdateTeam = (nextTeam: TeamDetails) => {
    const activeEmails = new Set(
      nextTeam.members.map((m) => m.email?.toLowerCase()).filter(Boolean) as string[],
    );
    setTeams((prev) => prev.map((t) => (t.teamCode === nextTeam.teamCode ? nextTeam : t)));
    setJoinRequests((prev) =>
      prev.filter(
        (req) =>
          !(
            req.teamCode === nextTeam.teamCode &&
            req.status === 'accepted' &&
            !activeEmails.has(req.applicantEmail.toLowerCase())
          ),
      ),
    );
    setTeamInvites((prev) =>
      prev.filter(
        (inv) =>
          !(
            inv.teamCode === nextTeam.teamCode &&
            inv.status === 'accepted' &&
            !activeEmails.has(inv.targetEmail.toLowerCase())
          ),
      ),
    );
  };

  const handleLeaveTeam = (teamCode: string) => {
    if (!currentUserApplication) return;
    const myEmail = currentUserApplication.email.toLowerCase();
    const currentTeam = teams.find((t) => t.teamCode === teamCode);
    const willBeEmpty =
      currentTeam?.members.filter((m) => m.email?.toLowerCase() !== myEmail).length === 0;

    setTeams((prev) =>
      prev
        .map((team) => {
          if (team.teamCode !== teamCode) return team;
          const remaining = team.members.filter((m) => m.email?.toLowerCase() !== myEmail);
          if (remaining.length === 0) return null;
          const nextLeadEmail =
            team.leadEmail.toLowerCase() === myEmail
              ? remaining[0].email || team.leadEmail
              : team.leadEmail;
          return {
            ...team,
            leadEmail: nextLeadEmail,
            members: remaining.map((m, idx) =>
              idx === 0 && team.leadEmail.toLowerCase() === myEmail
                ? { ...m, role: 'Team Lead' }
                : m,
            ),
          };
        })
        .filter((t): t is TeamDetails => t !== null),
    );

    setJoinRequests((prev) =>
      prev.filter((req) =>
        willBeEmpty
          ? req.teamCode !== teamCode
          : !(req.teamCode === teamCode && req.applicantEmail.toLowerCase() === myEmail),
      ),
    );
    setTeamInvites((prev) =>
      prev.filter((inv) =>
        willBeEmpty
          ? inv.teamCode !== teamCode
          : !(inv.teamCode === teamCode && inv.targetEmail.toLowerCase() === myEmail),
      ),
    );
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
            joinRequests={joinRequests}
            teamInvites={teamInvites}
            onSubmitRegistration={(payload) => {
              handleSaveRegistration(payload, true);
            }}
            onCreateTeam={handleCreateTeam}
            onCreateDemoTeam={handleCreateDemoTeam}
            onSendJoinRequest={handleSendJoinRequest}
            onCancelJoinRequest={handleCancelJoinRequest}
            onRespondJoinRequest={handleRespondJoinRequest}
            onSendTeamInvite={handleSendTeamInvite}
            onCancelTeamInvite={handleCancelTeamInvite}
            onRespondTeamInvite={handleRespondTeamInvite}
            onUpdateTeam={handleUpdateTeam}
            onLeaveTeam={handleLeaveTeam}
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
            <Tracks />
            <Schedule />
            <PrizesAndFaq />
          </main>
          <Footer />
        </>
      )}

      <AuthModal
        mode={authModalMode}
        onChangeMode={(nextMode) => setAuthModalMode(nextMode)}
        onClose={() => setAuthModalMode(null)}
        onLogin={(nextSession) => {
          if (nextSession.role === 'admin') {
            void handleDirectAdminPanel();
            return;
          }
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
