import {
  Award,
  CalendarCheck,
  CheckCircle2,
  FileText,
  Home,
  LogOut,
  Mail,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Phone,
  UploadCloud,
  User,
  Users,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { AvatarPickerModal } from '@/components/ui/AvatarPickerModal';
import { DotMatrixBackground } from '@/components/ui/modern-login-signup';
import { ProfileAvatar } from '@/components/ui/ProfileAvatar';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useAvatar } from '@/context/AvatarContext';
import { getAvatarsByGender } from '@/data/avatars';
import { EVENT_INFO, PROBLEM_STATEMENTS } from '../data/hackathonData';
import type {
  ApplicationStatus,
  AttendanceCheckpoint,
  AuthSession,
  HackerApplication,
  ProjectSubmission,
  RegistrationPayload,
  TeamDetails,
  TeamInviteRequest,
  TeamJoinRequest,
  UserDashboardSection,
  UserGender,
} from '../types/auth';
import { CountdownTimer, PopoutTimerHost } from './dashboard/CountdownTimer';
import { UserAttendanceSection } from './dashboard/UserAttendanceSection';
import { UserCertificateSection } from './dashboard/UserCertificateSection';
import { UserIdCard } from './dashboard/UserIdCard';
import { UserProblemStatementSection } from './dashboard/UserProblemStatementSection';
import { UserSubmissionSection } from './dashboard/UserSubmissionSection';
import { UserTeamSection } from './dashboard/UserTeamSection';

interface UserDashboardProps {
  session: AuthSession;
  existingApplication?: HackerApplication;
  allApplications: HackerApplication[];
  teams: TeamDetails[];
  joinRequests: TeamJoinRequest[];
  teamInvites: TeamInviteRequest[];
  onSubmitRegistration: (payload: RegistrationPayload) => void;
  onCreateTeam: (teamName: string) => void;
  onCreateDemoTeam: () => void;
  onSendJoinRequest: (teamCode: string) => string | null;
  onCancelJoinRequest: (requestId: string) => void;
  onRespondJoinRequest: (requestId: string, accept: boolean) => void;
  onSendTeamInvite: (
    teamCode: string,
    target: { name: string; email: string; rollNo: string },
  ) => string | null;
  onCancelTeamInvite: (inviteId: string) => void;
  onRespondTeamInvite: (inviteId: string, accept: boolean) => void;
  onUpdateTeam: (nextTeam: TeamDetails) => void;
  onLeaveTeam: (teamCode: string) => void;
  onLogout: () => void;
}

interface UserWorkspaceState {
  attendance: AttendanceCheckpoint[];
  submission: ProjectSubmission | null;
  problemStatementId?: string | null;
}

const STATUS_BADGE: Record<ApplicationStatus, string> = {
  approved: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  pending: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  waitlisted: 'border-[#333] bg-black text-[#aaa]',
};

const SIDEBAR_ITEMS: {
  id: UserDashboardSection;
  label: string;
  icon: typeof Home;
}[] = [
  { id: 'overview', label: 'Home', icon: Home },
  { id: 'team', label: 'Team Details', icon: Users },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'problems', label: 'Problem Statements', icon: FileText },
  { id: 'submission', label: 'Submission', icon: UploadCloud },
  { id: 'certificate', label: 'Certificate', icon: Award },
];

function buildDefaultWorkspace(): UserWorkspaceState {
  return {
    attendance: [
      {
        id: 'att-morning',
        label: 'Check-in Morning',
        schedule: 'Morning Session · 9:00 AM',
        checkedIn: false,
      },
      {
        id: 'att-afternoon',
        label: 'Check-in Afternoon',
        schedule: 'Afternoon Session · 2:00 PM',
        checkedIn: false,
      },
    ],
    submission: null,
    problemStatementId: null,
  };
}

function getWorkspaceStorageKey(email: string): string {
  return `hacksphere_workspace_${email.toLowerCase()}`;
}

function loadWorkspace(email: string): UserWorkspaceState {
  const defaults = buildDefaultWorkspace();
  try {
    const raw = window.localStorage.getItem(getWorkspaceStorageKey(email));
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<UserWorkspaceState>;
    const hasTwoSectionFormat =
      Array.isArray(parsed.attendance) &&
      parsed.attendance.length === 2 &&
      parsed.attendance.some((a) => a.id === 'att-morning') &&
      parsed.attendance.some((a) => a.id === 'att-afternoon');
    return {
      attendance: hasTwoSectionFormat ? (parsed.attendance as AttendanceCheckpoint[]) : defaults.attendance,
      submission: parsed.submission ?? null,
      problemStatementId: parsed.problemStatementId ?? null,
    };
  } catch {
    return defaults;
  }
}

export function UserDashboard({
  session,
  existingApplication,
  allApplications,
  teams,
  joinRequests,
  teamInvites,
  onSubmitRegistration,
  onCreateTeam,
  onCreateDemoTeam,
  onSendJoinRequest,
  onCancelJoinRequest,
  onRespondJoinRequest,
  onSendTeamInvite,
  onCancelTeamInvite,
  onRespondTeamInvite,
  onUpdateTeam,
  onLeaveTeam,
  onLogout,
}: UserDashboardProps) {
  const { getUserAvatarId, setUserAvatar } = useAvatar();
  const [activeSection, setActiveSection] = useState<UserDashboardSection>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isAvatarPopupOpen, setIsAvatarPopupOpen] = useState(false);
  const [isTimerPopoutOpen, setIsTimerPopoutOpen] = useState(false);
  const [popoutTimerWindow, setPopoutTimerWindow] = useState<Window | null>(null);
  const [isEditing, setIsEditing] = useState(!existingApplication);
  const [name, setName] = useState(existingApplication?.name ?? session.name);
  const [gender, setGender] = useState<UserGender>(existingApplication?.gender ?? 'male');
  const [branch, setBranch] = useState(existingApplication?.branch ?? '');
  const [section, setSection] = useState(existingApplication?.section ?? '');
  const [rollNo, setRollNo] = useState(existingApplication?.rollNo ?? '');
  const [mobileNumber, setMobileNumber] = useState(existingApplication?.mobileNumber ?? '');
  const [email, setEmail] = useState(existingApplication?.email ?? session.email);
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>(() =>
    existingApplication?.avatarId ??
    getUserAvatarId(session.email, session.name, existingApplication?.gender ?? 'male'),
  );
  const [workspace, setWorkspace] = useState<UserWorkspaceState | null>(() =>
    existingApplication ? loadWorkspace(existingApplication.email) : null,
  );

  useEffect(() => {
    const nextGender = existingApplication?.gender ?? 'male';
    setName(existingApplication?.name ?? session.name);
    setGender(nextGender);
    setBranch(existingApplication?.branch ?? '');
    setSection(existingApplication?.section ?? '');
    setRollNo(existingApplication?.rollNo ?? '');
    setMobileNumber(existingApplication?.mobileNumber ?? '');
    setEmail(existingApplication?.email ?? session.email);
    setSelectedAvatarId(
      existingApplication?.avatarId ??
        getUserAvatarId(existingApplication?.email ?? session.email, session.name, nextGender),
    );
    setIsEditing(!existingApplication);
    setWorkspace(existingApplication ? loadWorkspace(existingApplication.email) : null);
  }, [existingApplication, session.email, session.name]);

  useEffect(() => {
    if (!existingApplication || !workspace) return;
    try {
      window.localStorage.setItem(
        getWorkspaceStorageKey(existingApplication.email),
        JSON.stringify(workspace),
      );
    } catch {
      // Ignore storage errors
    }
  }, [existingApplication, workspace]);

  useEffect(() => {
    return () => {
      if (popoutTimerWindow && !popoutTimerWindow.closed) {
        popoutTimerWindow.close();
      }
    };
  }, [popoutTimerWindow]);

  const handleCloseTimerPopout = () => {
    if (popoutTimerWindow && !popoutTimerWindow.closed) {
      popoutTimerWindow.close();
    }
    setPopoutTimerWindow(null);
    setIsTimerPopoutOpen(false);
  };

  const handleToggleTimerPopOut = async () => {
    if (isTimerPopoutOpen) {
      handleCloseTimerPopout();
      return;
    }

    const pip = (
      window as Window & {
        documentPictureInPicture?: {
          requestWindow: (opts?: { width?: number; height?: number }) => Promise<Window>;
        };
      }
    ).documentPictureInPicture;

    if (pip) {
      try {
        const pipWin = await pip.requestWindow({ width: 340, height: 190 });
        setPopoutTimerWindow(pipWin);
        setIsTimerPopoutOpen(true);
        return;
      } catch {
        // Fall back to window.open or in-app floating window
      }
    }

    const popup = window.open(
      '',
      'hacksphere-timer',
      'width=360,height=210,resizable=yes,scrollbars=no,status=no',
    );
    if (popup) {
      setPopoutTimerWindow(popup);
      setIsTimerPopoutOpen(true);
      return;
    }

    setPopoutTimerWindow(null);
    setIsTimerPopoutOpen(true);
  };

  const handleGenderChange = (nextGender: UserGender) => {
    setGender(nextGender);
    const matchingPool = getAvatarsByGender(nextGender);
    if (!matchingPool.some((p) => p.id === selectedAvatarId)) {
      setSelectedAvatarId(matchingPool[0].id);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !name.trim() ||
      !branch.trim() ||
      !section.trim() ||
      !rollNo.trim() ||
      !mobileNumber.trim() ||
      !email.trim()
    ) {
      return;
    }

    const trimmedEmail = email.trim();
    const lockedGender = existingApplication?.gender ?? gender;
    const lockedAvatarId = existingApplication?.avatarId ?? selectedAvatarId;

    if (!existingApplication) {
      setUserAvatar(trimmedEmail, lockedAvatarId);
    }

    onSubmitRegistration({
      name: name.trim(),
      gender: lockedGender,
      branch: branch.trim(),
      section: section.trim(),
      rollNo: rollNo.trim(),
      mobileNumber: mobileNumber.trim(),
      email: trimmedEmail,
      avatarId: lockedAvatarId,
    });
    setIsEditing(false);
    setActiveSection('overview');
  };

  if (existingApplication && !isEditing && workspace) {
    const myEmail = existingApplication.email.toLowerCase();
    const myTeam =
      teams.find((t) =>
        t.members.some(
          (m) =>
            m.email?.toLowerCase() === myEmail ||
            (existingApplication.rollNo &&
              m.rollNo.toLowerCase() === existingApplication.rollNo.toLowerCase()),
        ),
      ) ?? null;

    const myJoinRequests = joinRequests.filter(
      (req) => req.applicantEmail.toLowerCase() === myEmail,
    );

    const incomingJoinRequests = myTeam
      ? joinRequests.filter((req) => req.teamCode === myTeam.teamCode)
      : [];

    const myIncomingInvites = teamInvites.filter(
      (inv) =>
        inv.targetEmail.toLowerCase() === myEmail ||
        inv.targetName.toLowerCase() === existingApplication.name.toLowerCase(),
    );

    const sentTeamInvites = myTeam
      ? teamInvites.filter((inv) => inv.teamCode === myTeam.teamCode)
      : [];

    const pendingTeamInvites = myIncomingInvites.filter((inv) => inv.status === 'pending');
    const pendingLeadJoinReqs =
      myTeam && myTeam.leadEmail.toLowerCase() === myEmail
        ? incomingJoinRequests.filter((req) => req.status === 'pending')
        : [];
    const teamNotificationCount = pendingTeamInvites.length + pendingLeadJoinReqs.length;
    const selectedProblemId = myTeam?.problemStatementId ?? null;
    const selectedProblem =
      PROBLEM_STATEMENTS.find((ps) => ps.id === selectedProblemId) ?? null;

    const handleSelectProblem = (problemId: string) => {
      if (
        !myTeam ||
        myTeam.leadEmail.toLowerCase() !== myEmail ||
        myTeam.problemStatementId
      ) {
        return;
      }
      onUpdateTeam({ ...myTeam, problemStatementId: problemId });
      setWorkspace((prev) => (prev ? { ...prev, problemStatementId: problemId } : prev));
    };

    return (
      <div
        id="portal"
        className="flex min-h-screen w-full flex-col bg-[#121212] text-white md:h-screen md:flex-row md:overflow-hidden"
        aria-label="User dashboard"
      >
        {/* Left Sidebar */}
        <aside
          aria-label="User dashboard navigation"
          className={`sticky top-0 z-30 border-b border-[#222] bg-[#0a0a0a] p-4 transition-all duration-200 md:static md:h-screen md:shrink-0 md:overflow-y-auto md:border-b-0 md:border-r ${
            isSidebarCollapsed ? 'md:w-20 md:px-3 md:py-5' : 'md:w-72 md:p-6'
          }`}
        >
          <div
            className={`mb-5 flex items-center ${
              isSidebarCollapsed ? 'justify-between md:flex-col md:gap-3' : 'justify-between px-2'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <ProfileAvatar
                email={existingApplication.email}
                name={existingApplication.name}
                size="sm"
              />
              {!isSidebarCollapsed && (
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#888]">
                    User Dashboard
                  </p>
                  <p className="truncate text-sm font-bold text-white">
                    {existingApplication.name}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <ThemeToggle compact />
              <button
                type="button"
                onClick={() => setIsSidebarCollapsed((prev) => !prev)}
                aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#333] bg-[#121212] text-[#aaa] transition hover:border-[#666] hover:text-white md:inline-flex cursor-pointer"
              >
                {isSidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {!isSidebarCollapsed && (
            <div className="mb-5 px-2">
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${STATUS_BADGE[existingApplication.status]}`}
              >
                {existingApplication.status}
              </span>
            </div>
          )}

          <nav className="flex gap-1.5 overflow-x-auto md:flex-col">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  title={isSidebarCollapsed ? item.label : undefined}
                  className={`relative flex shrink-0 items-center rounded-md py-2.5 text-left text-sm font-medium transition cursor-pointer ${
                    isSidebarCollapsed
                      ? 'justify-center px-3 md:px-0'
                      : 'gap-2.5 px-3.5'
                  } ${
                    active
                      ? 'bg-[#ededed] font-semibold text-black'
                      : 'text-[#aaa] hover:bg-[#1a1a1a] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!isSidebarCollapsed && <span className="flex-1">{item.label}</span>}
                  {item.id === 'team' && teamNotificationCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        isSidebarCollapsed ? 'md:absolute md:right-1.5 md:top-1.5' : ''
                      } ${active ? 'bg-black text-white' : 'bg-[#ededed] text-black'}`}
                    >
                      {teamNotificationCount}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onLogout}
              title={isSidebarCollapsed ? 'Log Out' : undefined}
              className={`flex shrink-0 items-center rounded-md py-2.5 text-left text-sm font-medium text-[#888] transition hover:bg-[#1a1a1a] hover:text-white md:mt-4 md:border-t md:border-[#222] md:pt-4 cursor-pointer ${
                isSidebarCollapsed ? 'justify-center px-3 md:px-0' : 'gap-2.5 px-3.5'
              }`}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!isSidebarCollapsed && <span>Log Out</span>}
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 md:h-screen md:overflow-y-auto">
          {activeSection === 'overview' && (
            <div className="space-y-4">
              <div className="flex flex-col justify-between gap-3 border-b border-[#222] pb-3.5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-xl font-bold text-white">Dashboard Home</h3>
                  <p className="text-xs text-[#888]">
                    Registered for {EVENT_INFO.name} on {existingApplication.submittedAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-2 self-start rounded-md border border-[#333] bg-black px-3.5 py-2 text-xs font-semibold text-[#ccc] transition hover:border-[#666] hover:text-white sm:self-auto cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Details
                </button>
              </div>

              <CountdownTimer
                isPoppedOut={isTimerPopoutOpen}
                onTogglePopOut={handleToggleTimerPopOut}
              />

              {!myTeam && pendingTeamInvites.length > 0 && (
                <div className="space-y-3 rounded-xl border border-[#333] bg-black p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#ededed]">
                    Pending Team Invitation{pendingTeamInvites.length > 1 ? 's' : ''} (
                    {pendingTeamInvites.length})
                  </p>
                  <div className="space-y-2">
                    {pendingTeamInvites.map((inv) => (
                      <div
                        key={inv.id}
                        className="flex flex-col justify-between gap-3 rounded-lg border border-[#222] bg-[#121212] p-3.5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {inv.teamName}{' '}
                            <span className="ml-1.5 rounded border border-[#333] bg-black px-2 py-0.5 font-mono text-[11px] text-[#ccc]">
                              {inv.teamCode}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-[#888]">
                            Invited by {inv.invitedByName} · Accept to join their team
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onRespondTeamInvite(inv.id, true);
                              setActiveSection('team');
                            }}
                            className="rounded-md bg-[#ededed] px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-white cursor-pointer"
                          >
                            Accept Invite
                          </button>
                          <button
                            type="button"
                            onClick={() => onRespondTeamInvite(inv.id, false)}
                            className="rounded-md border border-[#333] px-3 py-1.5 text-xs font-medium text-[#aaa] transition hover:border-[#666] hover:text-white cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col rounded-xl border border-[#222] bg-black p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222] pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#333] bg-[#121212]">
                          <User className="h-4 w-4 text-[#ededed]" />
                        </span>
                        <div>
                          <h4 className="text-sm font-bold text-white">Your Details</h4>
                          <p className="text-[11px] text-[#888]">
                            Registered on {existingApplication.submittedAt}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${STATUS_BADGE[existingApplication.status]}`}
                      >
                        {existingApplication.status}
                      </span>
                    </div>

                    <dl className="mt-3 grid gap-2.5 sm:grid-cols-2">
                      <div className="rounded-lg border border-[#222] bg-[#121212] p-2.5">
                        <dt className="text-[10px] font-medium uppercase tracking-wider text-[#888]">
                          Name
                        </dt>
                        <dd className="mt-1 truncate text-sm font-semibold text-white">
                          {existingApplication.name}
                        </dd>
                      </div>
                      <div className="rounded-lg border border-[#222] bg-[#121212] p-2.5">
                        <dt className="text-[10px] font-medium uppercase tracking-wider text-[#888]">
                          Roll No
                        </dt>
                        <dd className="mt-1 font-mono text-sm font-semibold text-white">
                          {existingApplication.rollNo || '—'}
                        </dd>
                      </div>
                      <div className="rounded-lg border border-[#222] bg-[#121212] p-2.5">
                        <dt className="text-[10px] font-medium uppercase tracking-wider text-[#888]">
                          Branch &amp; Sec
                        </dt>
                        <dd className="mt-1 text-sm font-semibold text-white">
                          {existingApplication.branch || '—'}
                          {existingApplication.section
                            ? ` — Sec ${existingApplication.section}`
                            : ''}
                        </dd>
                      </div>
                      <div className="rounded-lg border border-[#222] bg-[#121212] p-2.5">
                        <dt className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#888]">
                          <Phone className="h-3 w-3 text-[#ededed]" />
                          Mobile Number
                        </dt>
                        <dd className="mt-1 font-mono text-sm font-semibold text-white">
                          {existingApplication.mobileNumber || '—'}
                        </dd>
                      </div>
                      <div className="rounded-lg border border-[#222] bg-[#121212] p-2.5 sm:col-span-2">
                        <dt className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#888]">
                          <Mail className="h-3 w-3 text-[#ededed]" />
                          Email
                        </dt>
                        <dd className="mt-1 break-all text-sm font-semibold text-white">
                          {existingApplication.email}
                        </dd>
                      </div>
                      <div className="rounded-lg border border-[#222] bg-[#121212] p-2.5 sm:col-span-2">
                        <dt className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#888]">
                          <FileText className="h-3 w-3 text-[#ededed]" />
                          Selected Problem Statement
                        </dt>
                        <dd className="mt-1 text-sm font-semibold text-white">
                          {selectedProblem
                            ? `${selectedProblem.code} — ${selectedProblem.title}`
                            : 'Not selected yet'}
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-3 flex items-center gap-2 border-t border-[#222] pt-3 text-xs text-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      Registration active — your Hacker ID Card is on the right.
                    </p>
                  </div>
                </div>

                <div className="mx-auto w-full max-w-[340px] shrink-0 xl:mx-0 xl:ml-auto">
                  <UserIdCard application={existingApplication} team={myTeam} />
                </div>
              </div>
            </div>
          )}

          {activeSection === 'team' && (
            <UserTeamSection
              currentUser={existingApplication}
              myTeam={myTeam}
              allApplications={allApplications}
              availableTeams={teams}
              myJoinRequests={myJoinRequests}
              incomingJoinRequests={incomingJoinRequests}
              myIncomingInvites={myIncomingInvites}
              sentTeamInvites={sentTeamInvites}
              onCreateTeam={onCreateTeam}
              onCreateDemoTeam={onCreateDemoTeam}
              onSendJoinRequest={onSendJoinRequest}
              onCancelJoinRequest={onCancelJoinRequest}
              onRespondJoinRequest={onRespondJoinRequest}
              onSendTeamInvite={onSendTeamInvite}
              onCancelTeamInvite={onCancelTeamInvite}
              onRespondTeamInvite={onRespondTeamInvite}
              onUpdateTeam={onUpdateTeam}
              onLeaveTeam={onLeaveTeam}
            />
          )}

          {activeSection === 'problems' && (
            <UserProblemStatementSection
              currentUserEmail={existingApplication.email}
              selectedProblemId={myTeam?.problemStatementId ?? null}
              myTeam={myTeam}
              allTeams={teams}
              onSelectProblem={handleSelectProblem}
            />
          )}

          {activeSection === 'attendance' && (
            <UserAttendanceSection
              application={existingApplication}
              team={myTeam}
              checkpoints={workspace.attendance}
            />
          )}

          {activeSection === 'submission' && (
            <UserSubmissionSection
              submission={workspace.submission}
              selectedProblem={selectedProblem}
              myTeam={myTeam}
              onSaveSubmission={(nextSubmission) =>
                setWorkspace((prev) => (prev ? { ...prev, submission: nextSubmission } : prev))
              }
              onGoToProblems={() => setActiveSection('problems')}
            />
          )}

          {activeSection === 'certificate' && (
            <UserCertificateSection
              application={existingApplication}
              team={myTeam}
              selectedProblem={selectedProblem}
              submission={workspace.submission}
              checkpoints={workspace.attendance}
              onNavigateSection={(section) => setActiveSection(section)}
            />
          )}
        </main>

        <PopoutTimerHost
          isOpen={isTimerPopoutOpen}
          popoutWindow={popoutTimerWindow}
          onClose={handleCloseTimerPopout}
        />
      </div>
    );
  }

  return (
    <section
      id="portal"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black p-3 text-white sm:p-4"
      aria-label="User registration form"
    >
      <DotMatrixBackground />

      <div className="relative z-[2] mx-auto w-full max-w-[460px]">
        <div className="relative flex max-h-[calc(100vh-1.5rem)] flex-col items-center overflow-y-auto rounded-xl border border-[#222] bg-[#121212] p-5 shadow-[0_10px_40px_rgba(0,0,0,0.8)] sm:p-6">
          <ThemeToggle compact className="absolute left-3.5 top-3.5" />
          <button
            type="button"
            onClick={onLogout}
            aria-label="Log out"
            title="Log Out"
            className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-md border border-[#333] px-2.5 py-1 text-[11px] font-medium text-[#aaa] transition hover:border-[#666] hover:text-white cursor-pointer"
          >
            <LogOut className="h-3 w-3" />
            Log Out
          </button>
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full border border-[#333] bg-[#111] text-xs font-bold text-white">
            HS
          </div>
          <h2 className="text-center text-lg font-semibold tracking-tight text-white">
            {EVENT_INFO.name} Registration
          </h2>
          <p className="mt-0.5 text-center text-xs text-[#888]">
            Complete your registration to open your User Dashboard.
          </p>

          <div className="my-3 h-px w-full bg-[#222]" />

          <form onSubmit={handleSubmit} className="flex w-full flex-col gap-2.5">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-name" className="mb-1 block text-xs font-medium text-[#aaa]">
                  Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="reg-roll" className="mb-1 block text-xs font-medium text-[#aaa]">
                  Roll No
                </label>
                <input
                  id="reg-roll"
                  type="text"
                  required
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  placeholder="e.g. 22CS101"
                  className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-branch" className="mb-1 block text-xs font-medium text-[#aaa]">
                  Branch
                </label>
                <input
                  id="reg-branch"
                  type="text"
                  required
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="e.g. CSE"
                  className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="reg-section" className="mb-1 block text-xs font-medium text-[#aaa]">
                  Sec
                </label>
                <input
                  id="reg-section"
                  type="text"
                  required
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  placeholder="e.g. A"
                  className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-mobile" className="mb-1 block text-xs font-medium text-[#aaa]">
                  Mobile Number
                </label>
                <input
                  id="reg-mobile"
                  type="tel"
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="mb-1 block text-xs font-medium text-[#aaa]">
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                />
              </div>
            </div>

            {existingApplication ? (
              <div className="flex items-center gap-3 rounded-lg border border-[#222] bg-black px-3 py-2">
                <ProfileAvatar
                  email={existingApplication.email}
                  name={existingApplication.name}
                  avatarId={existingApplication.avatarId}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white">Profile Illustration Locked</p>
                  <p className="text-[11px] text-[#888]">
                    Your profile pic was chosen at registration and cannot be changed.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <span className="mb-1 block text-xs font-medium text-[#aaa]">Gender</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['male', 'female'] as const).map((g) => {
                      const checked = gender === g;
                      return (
                        <label
                          key={g}
                          className={`flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium capitalize transition cursor-pointer sm:text-sm ${
                            checked
                              ? 'border-emerald-400 bg-emerald-500/15 text-white'
                              : 'border-[#333] bg-black text-[#aaa] hover:border-[#666]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="reg-gender"
                            value={g}
                            checked={checked}
                            onChange={() => handleGenderChange(g)}
                            className="accent-emerald-500"
                          />
                          <span>{g}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg border border-[#222] bg-black px-3 py-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProfileAvatar
                      avatarId={selectedAvatarId}
                      name={
                        getAvatarsByGender(gender).find((p) => p.id === selectedAvatarId)?.label ??
                        'Profile Pic'
                      }
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#888]">
                        Profile Pic
                      </p>
                      <p className="truncate text-xs font-semibold text-white">
                        {getAvatarsByGender(gender).find((p) => p.id === selectedAvatarId)?.label ??
                          getAvatarsByGender(gender)[0].label}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAvatarPopupOpen(true)}
                    className="shrink-0 rounded-md border border-[#333] bg-[#121212] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:border-[#666] hover:bg-[#1a1a1a] cursor-pointer"
                  >
                    Choose Pic
                  </button>
                </div>
              </>
            )}

            <button
              type="submit"
              className="mt-1 w-full rounded-md bg-[#ededed] py-2.5 text-sm font-medium text-black transition hover:bg-white cursor-pointer"
            >
              {existingApplication ? 'Save & Go to Dashboard' : 'Submit Registration'}
            </button>

            {existingApplication && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="w-full rounded-md border border-[#333] bg-transparent py-2 text-xs font-medium text-[#aaa] transition hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            )}
          </form>
        </div>
      </div>

      {!existingApplication && (
        <AvatarPickerModal
          isOpen={isAvatarPopupOpen}
          gender={gender}
          selectedAvatarId={selectedAvatarId}
          onSelect={(nextAvatarId) => setSelectedAvatarId(nextAvatarId)}
          onClose={() => setIsAvatarPopupOpen(false)}
        />
      )}
    </section>
  );
}
