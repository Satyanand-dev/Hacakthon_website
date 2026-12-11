import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  LogOut,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState, type FormEvent } from 'react';
import { ProfileAvatar } from '@/components/ui/ProfileAvatar';
import { launchConfetti } from '@/utils/confetti';
import { MAX_TEAM_SIZE, MIN_TEAM_SIZE } from '../../data/hackathonData';
import type {
  HackerApplication,
  TeamDetails,
  TeamInviteRequest,
  TeamJoinRequest,
} from '../../types/auth';

interface UserTeamSectionProps {
  currentUser: HackerApplication;
  myTeam: TeamDetails | null;
  allApplications: HackerApplication[];
  availableTeams: TeamDetails[];
  myJoinRequests: TeamJoinRequest[];
  incomingJoinRequests: TeamJoinRequest[];
  myIncomingInvites: TeamInviteRequest[];
  sentTeamInvites: TeamInviteRequest[];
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
}

export function UserTeamSection({
  currentUser,
  myTeam,
  allApplications,
  availableTeams,
  myJoinRequests,
  incomingJoinRequests,
  myIncomingInvites,
  sentTeamInvites,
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
}: UserTeamSectionProps) {
  const [mode, setMode] = useState<'join' | 'create'>('join');
  const [joinQuery, setJoinQuery] = useState('');
  const [joinFeedback, setJoinFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  const [newTeamName, setNewTeamName] = useState('');

  const [isEditingTeam, setIsEditingTeam] = useState(false);
  const [editTeamName, setEditTeamName] = useState(myTeam?.teamName ?? '');

  const [memberSearch, setMemberSearch] = useState('');
  const [inviteFeedback, setInviteFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setEditTeamName(myTeam?.teamName ?? '');
    if (!myTeam) {
      setIsEditingTeam(false);
    }
  }, [myTeam]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  /* ─────────────────────────────────────────────────────────────── */
  /* CASE 1: USER IS NOT IN ANY TEAM                                */
  /* ─────────────────────────────────────────────────────────────── */
  if (!myTeam) {
    const filteredTeams = availableTeams.filter((t) => {
      const q = joinQuery.trim().toLowerCase();
      if (!q) return true;
      return t.teamName.toLowerCase().includes(q) || t.teamCode.toLowerCase().includes(q);
    });

    const pendingInvites = myIncomingInvites.filter((inv) => inv.status === 'pending');

    const handleJoinClick = (teamCode: string, teamName: string) => {
      const err = onSendJoinRequest(teamCode);
      if (err) {
        setJoinFeedback({ type: 'err', text: err });
      } else {
        setJoinFeedback({
          type: 'ok',
          text: `Join request sent to ${teamName}'s Team Lead. You will join once accepted.`,
        });
      }
    };

    const handleCreateSubmit = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!newTeamName.trim()) return;
      onCreateTeam(newTeamName.trim());
      setNewTeamName('');
      setIsEditingTeam(true);
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 border-b border-[#222] pb-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-bold text-white">Team Details</h3>
            <p className="mt-1 text-xs text-[#888]">
              You are not in a team yet. Join a team by sending a request to the Team Lead, or create
              your own team.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onCreateDemoTeam();
              launchConfetti();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-[#333] bg-[#121212] px-3 py-2 text-xs font-semibold text-[#ededed] transition hover:border-[#666] hover:bg-[#1a1a1a] sm:self-auto cursor-pointer"
          >
            <Users className="h-3.5 w-3.5" />
            Create Demo Team (4 Members)
          </button>
        </div>

        {/* Incoming Invites for this user */}
        {pendingInvites.length > 0 && (
          <div className="space-y-3 rounded-lg border border-[#333] bg-black p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#ededed]">
              Team Invitations ({pendingInvites.length})
            </p>
            <div className="space-y-2">
              {pendingInvites.map((inv) => (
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
                      Invited by {inv.invitedByName} · {inv.createdAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRespondTeamInvite(inv.id, true)}
                      className="rounded-md bg-[#ededed] px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-white cursor-pointer"
                    >
                      Accept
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

        {/* Two Options Switcher */}
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setMode('join');
              setJoinFeedback(null);
            }}
            className={`flex items-start gap-3 rounded-lg border p-4 text-left transition cursor-pointer ${
              mode === 'join'
                ? 'border-[#ededed] bg-[#1a1a1a] text-white'
                : 'border-[#222] bg-black text-[#888] hover:border-[#444] hover:text-white'
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                mode === 'join' ? 'bg-[#ededed] text-black' : 'bg-[#121212] text-[#888]'
              }`}
            >
              <UserPlus className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold">Join a Team</p>
              <p className="mt-0.5 text-xs text-[#888]">Send a join request to a Team Lead</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('create');
              setJoinFeedback(null);
            }}
            className={`flex items-start gap-3 rounded-lg border p-4 text-left transition cursor-pointer ${
              mode === 'create'
                ? 'border-[#ededed] bg-[#1a1a1a] text-white'
                : 'border-[#222] bg-black text-[#888] hover:border-[#444] hover:text-white'
            }`}
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                mode === 'create' ? 'bg-[#ededed] text-black' : 'bg-[#121212] text-[#888]'
              }`}
            >
              <Plus className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold">Create a Team</p>
              <p className="mt-0.5 text-xs text-[#888]">Create team &amp; invite teammates</p>
            </div>
          </button>
        </div>

        {mode === 'join' ? (
          <div className="space-y-5 rounded-lg border border-[#222] bg-black p-5">
            <div>
              <label htmlFor="join-team-search" className="block text-xs font-medium text-[#aaa]">
                Search by Team Name or Team ID
              </label>
              <div className="relative mt-1.5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666]" />
                <input
                  id="join-team-search"
                  type="text"
                  value={joinQuery}
                  onChange={(e) => {
                    setJoinQuery(e.target.value);
                    setJoinFeedback(null);
                  }}
                  placeholder="e.g. ByteBuilders or HS-1042"
                  className="w-full rounded-md border border-[#333] bg-[#121212] py-2.5 pl-9 pr-3.5 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                />
              </div>
            </div>

            {joinFeedback && (
              <p
                className={`text-xs font-medium ${
                  joinFeedback.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {joinFeedback.text}
              </p>
            )}

            <div className="space-y-2">
              {filteredTeams.length === 0 ? (
                <p className="text-xs text-[#666]">No matching teams found.</p>
              ) : (
                filteredTeams.map((t) => {
                  const isFull = t.members.length >= MAX_TEAM_SIZE;
                  const existingReq = myJoinRequests.find(
                    (r) => r.teamCode === t.teamCode && r.status === 'pending',
                  );
                  return (
                    <div
                      key={t.teamCode}
                      className="flex flex-col justify-between gap-3 rounded-lg border border-[#222] bg-[#121212] px-4 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-white">{t.teamName}</span>
                          <span className="rounded border border-[#333] bg-black px-2 py-0.5 font-mono text-[11px] text-[#ccc]">
                            {t.teamCode}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#888]">
                          {t.members.length}/{MAX_TEAM_SIZE} members · Lead:{' '}
                          {t.members[0]?.name ?? 'N/A'}
                        </p>
                      </div>

                      {existingReq ? (
                        <span className="inline-flex items-center gap-1.5 self-start rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 sm:self-auto">
                          <Clock className="h-3.5 w-3.5" />
                          Request Pending
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={isFull}
                          onClick={() => handleJoinClick(t.teamCode, t.teamName)}
                          className={`self-start rounded-md px-4 py-1.5 text-xs font-semibold transition sm:self-auto ${
                            isFull
                              ? 'border border-[#222] bg-black text-[#666] cursor-not-allowed'
                              : 'bg-[#ededed] text-black hover:bg-white cursor-pointer'
                          }`}
                        >
                          {isFull ? 'Full' : 'Join'}
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {myJoinRequests.length > 0 && (
              <div className="border-t border-[#222] pt-4">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#888]">
                  Your Sent Join Requests
                </p>
                <div className="space-y-2">
                  {myJoinRequests.map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#222] bg-[#121212] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white">{req.teamName}</span>{' '}
                        <span className="font-mono text-[#888]">({req.teamCode})</span>
                        <span className="ml-2 text-[#888]">· {req.createdAt}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 capitalize ${
                            req.status === 'pending'
                              ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                              : req.status === 'declined'
                                ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          }`}
                        >
                          {req.status}
                        </span>
                        {req.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => onCancelJoinRequest(req.id)}
                            aria-label="Cancel join request"
                            className="rounded p-1 text-[#888] hover:text-white cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleCreateSubmit}
            className="space-y-4 rounded-lg border border-[#222] bg-black p-5"
          >
            <div>
              <label htmlFor="create-team-name" className="block text-xs font-medium text-[#aaa]">
                Team Name
              </label>
              <input
                id="create-team-name"
                type="text"
                required
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                placeholder="e.g. NeuralNinjas"
                className="mt-1.5 w-full rounded-md border border-[#333] bg-[#121212] px-3.5 py-2.5 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
              />
            </div>

            <p className="text-xs text-[#888]">
              After creating your team, you can search registered participants by name/roll no and
              send invite requests to form your team.
            </p>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-md bg-[#ededed] px-5 py-2.5 text-sm font-medium text-black transition hover:bg-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Create Team &amp; Add Members
            </button>
          </form>
        )}
      </div>
    );
  }

  /* ─────────────────────────────────────────────────────────────── */
  /* CASE 2: USER IS IN A TEAM                                      */
  /* ─────────────────────────────────────────────────────────────── */
  const isTeamLead =
    myTeam.leadEmail.toLowerCase() === currentUser.email.toLowerCase();
  const showManagementView = !myTeam.isFormed || isEditingTeam;

  const pendingIncomingRequests = incomingJoinRequests.filter((r) => r.status === 'pending');

  // Detect registered users matching the search query who aren't already in this team
  const detectedCandidates = memberSearch.trim()
    ? allApplications.filter((app) => {
        const q = memberSearch.trim().toLowerCase();
        const matches =
          app.name.toLowerCase().includes(q) ||
          app.email.toLowerCase().includes(q) ||
          (app.rollNo ?? '').toLowerCase().includes(q);
        const alreadyInTeam = myTeam.members.some(
          (m) => m.email?.toLowerCase() === app.email.toLowerCase(),
        );
        return matches && !alreadyInTeam;
      })
    : [];

  const handleSaveTeamChanges = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editTeamName.trim()) return;
    onUpdateTeam({
      ...myTeam,
      teamName: editTeamName.trim(),
      isFormed: true,
    });
    setIsEditingTeam(false);
  };

  const handleCompleteFormation = () => {
    const isInitialFormation = !myTeam.isFormed;
    onUpdateTeam({
      ...myTeam,
      teamName: editTeamName.trim() || myTeam.teamName,
      isFormed: true,
    });
    setIsEditingTeam(false);
    if (isInitialFormation) {
      launchConfetti();
    }
  };

  const handleSendDetectedInvite = (candidate: HackerApplication) => {
    const err = onSendTeamInvite(myTeam.teamCode, {
      name: candidate.name,
      email: candidate.email,
      rollNo: candidate.rollNo || 'N/A',
    });
    if (err) {
      setInviteFeedback({ type: 'err', text: err });
    } else {
      setInviteFeedback({
        type: 'ok',
        text: `Invite request sent to ${candidate.name}. They will join when they accept.`,
      });
      setMemberSearch('');
    }
  };

  const handleRemoveMember = (memberId: string) => {
    onUpdateTeam({
      ...myTeam,
      members: myTeam.members.filter((m) => m.id !== memberId),
    });
  };

  const nonAcceptedInvites = sentTeamInvites.filter((inv) => inv.status !== 'accepted');
  const pendingSentCount = sentTeamInvites.filter((inv) => inv.status === 'pending').length;
  const totalSelectedCount = myTeam.members.length + pendingSentCount;
  const hasMinMembers = totalSelectedCount >= MIN_TEAM_SIZE;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {!showManagementView ? (
        /* ── CLEAN DISPLAY-ONLY VIEW (once team formation is done) ────── */
        <motion.div
          key="team-formed-card"
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
        <div className="flex flex-col justify-between gap-4 border-b border-[#222] pb-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-xl font-bold text-white">{myTeam.teamName}</h3>
              <button
                type="button"
                onClick={() => handleCopyCode(myTeam.teamCode)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#333] bg-black px-2.5 py-1 font-mono text-xs text-[#ededed] transition hover:border-[#666] cursor-pointer"
              >
                <span>{myTeam.teamCode}</span>
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3 text-[#888]" />
                )}
              </button>
            </div>
            <p className="mt-1 text-xs text-[#888]">
              {myTeam.members.length}/{MAX_TEAM_SIZE} members (Min {MIN_TEAM_SIZE}, Max{' '}
              {MAX_TEAM_SIZE})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isTeamLead && (
              <button
                type="button"
                onClick={() => setIsEditingTeam(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#ededed] px-4 py-2 text-xs font-semibold text-black transition hover:bg-white cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Team
                {pendingIncomingRequests.length > 0 && (
                  <span className="ml-1 rounded-full bg-black px-1.5 py-0.5 text-[10px] text-white">
                    {pendingIncomingRequests.length}
                  </span>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => onLeaveTeam(myTeam.teamCode)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#333] bg-black px-3 py-2 text-xs font-medium text-[#aaa] transition hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Leave Team
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            {nonAcceptedInvites.some((inv) => inv.status === 'pending')
              ? 'Team formed. Pending members will show as Joined once they accept.'
              : 'Team formation complete.'}
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden rounded-lg border border-[#222] bg-black shadow-xl"
        >
          <div className="border-b border-[#222] px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#888]">
              Team Members ({myTeam.members.length}/{MAX_TEAM_SIZE})
            </span>
          </div>
          <div className="divide-y divide-[#222]">
            {myTeam.members.map((member, idx) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.28, delay: 0.14 + idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ProfileAvatar email={member.email} name={member.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">
                      {member.name}
                      <span className="ml-2 rounded border border-[#333] bg-[#121212] px-2 py-0.5 text-[11px] font-medium text-[#ccc]">
                        {member.role}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#888]">
                      Roll No: {member.rollNo} · {member.branchSection}
                      {member.email ? ` · ${member.email}` : ''}
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  Joined
                </span>
              </motion.div>
            ))}

            {nonAcceptedInvites.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {inv.targetName}
                    <span className="ml-2 rounded border border-[#333] bg-[#121212] px-2 py-0.5 text-[11px] font-medium text-[#888]">
                      Invited
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#888]">
                    Roll No: {inv.targetRollNo} · {inv.targetEmail}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                    inv.status === 'pending'
                      ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                  }`}
                >
                  {inv.status === 'pending' && <Clock className="h-3 w-3" />}
                  {inv.status === 'pending' ? 'Request Pending' : inv.status}
                </span>
              </div>
            ))}

            {pendingIncomingRequests.map((req) => (
              <div key={req.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {req.applicantName}
                    <span className="ml-2 rounded border border-[#333] bg-[#121212] px-2 py-0.5 text-[11px] font-medium text-[#888]">
                      Join Request
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#888]">
                    Roll No: {req.applicantRollNo} · {req.applicantBranchSection} ·{' '}
                    {req.applicantEmail}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                  <Clock className="h-3 w-3" />
                  Approval Pending
                </span>
              </div>
            ))}
          </div>
        </motion.div>
          </motion.div>
        ) : (
          /* ── FORMATION / EDIT VIEW ───────────────────────────────────── */
          <motion.div
            key="team-edit-card"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
      <div className="flex flex-col justify-between gap-3 border-b border-[#222] pb-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-bold text-white">
            {myTeam.isFormed ? 'Edit Team' : 'Team Formation'}
          </h3>
          <p className="text-xs text-[#888]">
            Team size: minimum {MIN_TEAM_SIZE}, maximum {MAX_TEAM_SIZE} members ({myTeam.members.length}{' '}
            joined{pendingSentCount > 0 ? `, ${pendingSentCount} pending` : ''}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCopyCode(myTeam.teamCode)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#333] bg-black px-3 py-1.5 text-xs font-medium text-[#ededed] transition hover:border-[#666] cursor-pointer"
          >
            <Users className="h-3.5 w-3.5" />
            <span>ID: {myTeam.teamCode}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3 w-3 text-[#888]" />
            )}
          </button>

          <button
            type="button"
            disabled={!myTeam.isFormed && !hasMinMembers}
            onClick={handleCompleteFormation}
            className="rounded-md bg-[#ededed] px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            {myTeam.isFormed ? 'Done Editing' : 'Complete Team Formation'}
          </button>
        </div>
      </div>

      {!hasMinMembers && (
        <div className="flex items-center gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <Clock className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            Add or invite at least {MIN_TEAM_SIZE - totalSelectedCount} more member
            {MIN_TEAM_SIZE - totalSelectedCount === 1 ? '' : 's'} (minimum {MIN_TEAM_SIZE} members
            required) to form the team.
          </span>
        </div>
      )}

      {/* Team Name */}
      <form
        onSubmit={handleSaveTeamChanges}
        className="flex flex-col gap-3 rounded-lg border border-[#222] bg-black p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="edit-team-name" className="block text-xs font-medium text-[#aaa]">
            Team Name
          </label>
          <input
            id="edit-team-name"
            type="text"
            required
            value={editTeamName}
            onChange={(e) => setEditTeamName(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-[#333] bg-[#121212] px-3 py-2 text-sm text-white focus:border-[#777] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-md border border-[#333] bg-[#121212] px-4 py-2 text-xs font-semibold text-white transition hover:border-[#666] cursor-pointer"
        >
          Save
        </button>
      </form>

      {/* Incoming Join Requests for Team Lead */}
      {isTeamLead && pendingIncomingRequests.length > 0 && (
        <div className="space-y-3 rounded-lg border border-amber-500/30 bg-black p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
            Incoming Join Requests ({pendingIncomingRequests.length})
          </p>
          <div className="space-y-2">
            {pendingIncomingRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-[#222] bg-[#121212] p-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{req.applicantName}</p>
                  <p className="mt-0.5 text-xs text-[#888]">
                    Roll No: {req.applicantRollNo} · {req.applicantBranchSection} ·{' '}
                    {req.applicantEmail}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={myTeam.members.length >= MAX_TEAM_SIZE}
                    onClick={() => onRespondJoinRequest(req.id, true)}
                    className="rounded-md bg-[#ededed] px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-white disabled:opacity-40 cursor-pointer"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => onRespondJoinRequest(req.id, false)}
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

      {/* Detect & Send Member Requests */}
      {isTeamLead && totalSelectedCount < MAX_TEAM_SIZE && (
        <div className="space-y-4 rounded-lg border border-[#222] bg-black p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#aaa]">
              Add Member by Sending Request
            </p>
            <p className="mt-0.5 text-xs text-[#777]">
              Type a registered participant&apos;s name, roll no, or email to detect them and send
              an invite request.
            </p>
          </div>

          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666]" />
              <input
                type="text"
                value={memberSearch}
                onChange={(e) => {
                  setMemberSearch(e.target.value);
                  setInviteFeedback(null);
                }}
                placeholder="Search registered participant by name, roll no, or email..."
                className="w-full rounded-md border border-[#333] bg-[#121212] py-2 pl-9 pr-3 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
              />
            </div>

            {/* Detected Registered Participants */}
            {detectedCandidates.length > 0 && (
              <div className="space-y-1.5 rounded-md border border-[#333] bg-[#121212] p-2">
                <p className="px-2 text-[11px] font-medium uppercase tracking-wider text-[#888]">
                  Detected Participants
                </p>
                {detectedCandidates.map((candidate) => {
                  const candidateTeam = availableTeams.find((t) =>
                    t.members.some(
                      (m) => m.email?.toLowerCase() === candidate.email.toLowerCase(),
                    ),
                  );
                  return (
                    <div
                      key={candidate.id}
                      className="flex flex-col justify-between gap-2 rounded px-2 py-2 hover:bg-[#1a1a1a] sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">{candidate.name}</p>
                        <p className="text-xs text-[#888]">
                          {candidate.rollNo || 'N/A'} · {candidate.branch || 'N/A'}
                          {candidate.section ? ` - Sec ${candidate.section}` : ''} ·{' '}
                          {candidate.email}
                        </p>
                      </div>
                      {candidateTeam ? (
                        <span className="self-start rounded border border-[#333] bg-black px-2.5 py-1 text-[11px] text-[#888] sm:self-auto">
                          In {candidateTeam.teamName}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSendDetectedInvite(candidate)}
                          className="inline-flex items-center gap-1.5 self-start rounded-md bg-[#ededed] px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-white sm:self-auto cursor-pointer"
                        >
                          <Send className="h-3 w-3" />
                          Send Request
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {memberSearch.trim() && detectedCandidates.length === 0 && (
              <p className="text-xs text-[#777]">
                No registered participant found matching &ldquo;{memberSearch.trim()}&rdquo;.
              </p>
            )}

            {inviteFeedback && (
              <p
                className={`text-xs font-medium ${
                  inviteFeedback.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {inviteFeedback.text}
              </p>
            )}
          </div>

          {sentTeamInvites.length > 0 && (
            <div className="border-t border-[#222] pt-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#888]">
                Sent Member Requests
              </p>
              <div className="space-y-1.5">
                {sentTeamInvites.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between gap-3 rounded-md border border-[#222] bg-[#121212] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-white">{inv.targetName}</span>{' '}
                      <span className="text-[#888]">({inv.targetEmail})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 capitalize ${
                          inv.status === 'pending'
                            ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                            : inv.status === 'declined'
                              ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        }`}
                      >
                        {inv.status}
                      </span>
                      {inv.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => onCancelTeamInvite(inv.id)}
                          aria-label="Cancel invite"
                          className="rounded p-1 text-[#888] hover:text-white cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Current Members */}
      <div className="overflow-hidden rounded-lg border border-[#222] bg-black">
        <div className="border-b border-[#222] px-4 py-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#888]">
            Current Members ({myTeam.members.length}/{MAX_TEAM_SIZE})
          </span>
        </div>
        <div className="divide-y divide-[#222]">
          {myTeam.members.map((member) => {
            const isLeadRow =
              member.email?.toLowerCase() === myTeam.leadEmail.toLowerCase();
            return (
              <div key={member.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <ProfileAvatar email={member.email} name={member.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">
                      {member.name}
                      <span className="ml-2 rounded border border-[#333] bg-[#121212] px-2 py-0.5 text-[11px] font-medium text-[#ccc]">
                        {member.role}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#888]">
                      Roll No: {member.rollNo} · {member.branchSection}
                    </p>
                  </div>
                </div>
                {isTeamLead && !isLeadRow && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(member.id)}
                    aria-label={`Remove ${member.name}`}
                    className="rounded-md p-1.5 text-[#888] hover:bg-[#1a1a1a] hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onLeaveTeam(myTeam.teamCode)}
        className="inline-flex items-center gap-1.5 rounded-md border border-[#333] bg-black px-3.5 py-2 text-xs font-medium text-[#aaa] transition hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
      >
        <LogOut className="h-3.5 w-3.5" />
        Leave Team
      </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
