import {
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Lock,
  Mail,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { DotMatrixBackground } from '@/components/ui/modern-login-signup';
import { ProfileAvatar } from '@/components/ui/ProfileAvatar';
import { launchConfetti } from '@/utils/confetti';
import { findTeamForParticipant } from '@/utils/teamAccess';
import { MAX_TEAM_SIZE, MIN_TEAM_SIZE } from '../../data/hackathonData';
import type { HackerApplication, TeamDetails, TeamMember } from '../../types/auth';

export interface ManualMemberPayload {
  name: string;
  rollNo: string;
  branch: string;
  section: string;
  email: string;
  role: string;
}

interface UserTeamSectionProps {
  currentUser: HackerApplication;
  myTeam: TeamDetails | null;
  allApplications: HackerApplication[];
  availableTeams: TeamDetails[];
  onCreateTeam: (teamName: string) => void;
  onAddTeamMember: (teamCode: string, member: ManualMemberPayload) => string | null;
  onAddDemoMembers: (teamCode: string) => number;
  onUpdateTeam: (nextTeam: TeamDetails) => void;
  onDisbandTeam: (teamCode: string) => void;
}

const ROLE_OPTIONS = ['Member', 'Frontend', 'Backend', 'Full Stack', 'UI / UX', 'AI / ML'];

export function UserTeamSection({
  currentUser,
  myTeam,
  allApplications,
  availableTeams,
  onCreateTeam,
  onAddTeamMember,
  onAddDemoMembers,
  onUpdateTeam,
  onDisbandTeam,
}: UserTeamSectionProps) {
  const [newTeamName, setNewTeamName] = useState('');
  const [editTeamName, setEditTeamName] = useState(myTeam?.teamName ?? '');

  const [addMode, setAddMode] = useState<'manual' | 'search'>('manual');
  const [memberSearch, setMemberSearch] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberRollNo, setMemberRollNo] = useState('');
  const [memberBranch, setMemberBranch] = useState('');
  const [memberSection, setMemberSection] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('Member');
  const [addFeedback, setAddFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setEditTeamName(myTeam?.teamName ?? '');
    if (!myTeam) {
      setSelectedMember(null);
    }
  }, [myTeam]);

  useEffect(() => {
    if (!selectedMember) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMember(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedMember]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  /* ─────────────────────────────────────────────────────────────── */
  /* CASE 1: TEAM LEADER HAS NOT CREATED A TEAM YET                 */
  /* ─────────────────────────────────────────────────────────────── */
  if (!myTeam) {
    const handleCreateSubmit = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!newTeamName.trim()) return;
      onCreateTeam(newTeamName.trim());
      setNewTeamName('');
    };

    return (
      <section
        aria-label="Team details"
        className="space-y-4 rounded-xl border border-[#222] bg-black p-4 sm:p-5"
      >
        <div className="flex items-start gap-2.5 border-b border-[#222] pb-4">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#333] bg-[#121212]">
            <Users className="h-4 w-4 text-[#ededed]" />
          </span>
          <div>
            <h4 className="text-base font-bold text-white">Team Details</h4>
            <p className="mt-0.5 text-xs text-[#888]">
              Only Team Leaders manage this portal. Create your team manually and add all your
              team members directly here.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleCreateSubmit}
          className="space-y-4 rounded-lg border border-[#222] bg-[#121212] p-4 sm:p-5"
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
              className="mt-1.5 w-full rounded-md border border-[#333] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
            />
          </div>

          <p className="text-xs text-[#888]">
            You will be set as the <strong className="text-white">Team Lead</strong>. Once
            created, add {MIN_TEAM_SIZE - 1} to {MAX_TEAM_SIZE - 1} teammates directly—members do
            not need dashboard access.
          </p>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md bg-[#ededed] px-5 py-2.5 text-sm font-medium text-black transition hover:bg-white cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Team &amp; Add Members
          </button>
        </form>
      </section>
    );
  }

  /* ─────────────────────────────────────────────────────────────── */
  /* CASE 2: TEAM EXISTS (LEAD MANAGES FORMATION & ROSTER)          */
  /* ─────────────────────────────────────────────────────────────── */
  const isTeamLead = myTeam.leadEmail.toLowerCase() === currentUser.email.toLowerCase();
  const showManagementView = isTeamLead && !myTeam.isFormed;
  const hasMinMembers = myTeam.members.length >= MIN_TEAM_SIZE;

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
    });
    setAddFeedback({ type: 'ok', text: 'Team name updated.' });
  };

  const handleCompleteFormation = () => {
    const isInitialFormation = !myTeam.isFormed;
    onUpdateTeam({
      ...myTeam,
      teamName: editTeamName.trim() || myTeam.teamName,
      isFormed: true,
    });
    setAddFeedback(null);
    if (isInitialFormation) {
      launchConfetti();
    }
  };

  const handleManualAddMember = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !memberName.trim() ||
      !memberRollNo.trim() ||
      !memberBranch.trim() ||
      !memberSection.trim() ||
      !memberEmail.trim()
    ) {
      setAddFeedback({ type: 'err', text: 'Please fill in all member details.' });
      return;
    }

    const err = onAddTeamMember(myTeam.teamCode, {
      name: memberName.trim(),
      rollNo: memberRollNo.trim(),
      branch: memberBranch.trim(),
      section: memberSection.trim(),
      email: memberEmail.trim(),
      role: memberRole.trim() || 'Member',
    });

    if (err) {
      setAddFeedback({ type: 'err', text: err });
      return;
    }

    setAddFeedback({
      type: 'ok',
      text: `${memberName.trim()} added to ${myTeam.teamName}.`,
    });
    setMemberName('');
    setMemberRollNo('');
    setMemberBranch('');
    setMemberSection('');
    setMemberEmail('');
    setMemberRole('Member');
  };

  const handleAddCandidate = (candidate: HackerApplication) => {
    const err = onAddTeamMember(myTeam.teamCode, {
      name: candidate.name,
      rollNo: candidate.rollNo || 'N/A',
      branch: candidate.branch || 'N/A',
      section: candidate.section || '',
      email: candidate.email,
      role: 'Member',
    });

    if (err) {
      setAddFeedback({ type: 'err', text: err });
    } else {
      setAddFeedback({
        type: 'ok',
        text: `${candidate.name} added to ${myTeam.teamName}.`,
      });
      setMemberSearch('');
    }
  };

  const handleRemoveMember = (member: TeamMember) => {
    const nextMembers = myTeam.members.filter((m) => m.id !== member.id);
    onUpdateTeam({
      ...myTeam,
      isFormed: myTeam.isFormed && nextMembers.length >= MIN_TEAM_SIZE,
      members: nextMembers,
    });
  };

  const handleSelectTeamPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      onUpdateTeam({
        ...myTeam,
        teamPhoto: reader.result,
      });
      setAddFeedback({ type: 'ok', text: 'Team photo selected for your Team ID Card.' });
    };
    reader.readAsDataURL(file);
  };

  const handleClearTeamPhoto = () => {
    onUpdateTeam({
      ...myTeam,
      teamPhoto: undefined,
    });
  };

  return (
    <section
      aria-label="Team details"
      className="rounded-xl border border-[#222] bg-black p-4 sm:p-5"
    >
      <AnimatePresence mode="wait" initial={false}>
        {!showManagementView ? (
          /* ── CLEAN DISPLAY VIEW (once team formation is done) ────────── */
          <motion.div
            key="team-formed-card"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-[#222] pb-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#333] bg-[#121212]">
                    <Users className="h-4 w-4 text-[#ededed]" />
                  </span>
                  <h4 className="text-lg font-bold text-white">{myTeam.teamName}</h4>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(myTeam.teamCode)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#333] bg-[#121212] px-2.5 py-1 font-mono text-xs text-[#ededed] transition hover:border-[#666] cursor-pointer"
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
                  {MAX_TEAM_SIZE}) · Managed by Team Lead
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <Lock className="h-3.5 w-3.5" />
                  Team Locked
                </span>
                <button
                  type="button"
                  onClick={() => onDisbandTeam(myTeam.teamCode)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#333] bg-[#121212] px-3 py-1.5 text-xs font-medium text-[#aaa] transition hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Team (Testing)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                Team submitted and locked. Click any team member below to view their profile.
              </span>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#222] bg-[#121212]">
              <div className="flex items-center justify-between border-b border-[#222] px-4 py-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#888]">
                  Team Roster ({myTeam.members.length}/{MAX_TEAM_SIZE})
                </span>
                <span className="text-[11px] text-[#777]">Click a member to view profile</span>
              </div>
              <div className="divide-y divide-[#222]">
                {myTeam.members.map((member, idx) => {
                  const isLeadRow =
                    member.email?.toLowerCase() === myTeam.leadEmail.toLowerCase();
                  return (
                    <motion.button
                      key={member.id}
                      type="button"
                      onClick={() => setSelectedMember(member)}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.24,
                        delay: 0.05 + idx * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#1a1a1a] cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <ProfileAvatar email={member.email} name={member.name} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white">
                            {member.name}
                            <span className="ml-2 rounded border border-[#333] bg-black px-2 py-0.5 text-[11px] font-medium text-[#ccc]">
                              {member.role}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-[#888]">
                            Roll No: {member.rollNo} · {member.branchSection}
                            {member.email ? ` · ${member.email}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                            isLeadRow
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                              : 'border-[#333] bg-black text-[#bbb]'
                          }`}
                        >
                          {isLeadRow ? 'Leader' : 'Member'}
                        </span>
                        <ChevronRight className="h-4 w-4 text-[#777]" />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : (
          /* ── FORMATION / EDIT VIEW ───────────────────────────────────── */
          <motion.div
            key="team-edit-card"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-5"
          >
            <div className="flex flex-col justify-between gap-3 border-b border-[#222] pb-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base font-bold text-white">{myTeam.teamName}</h4>
                  <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                    Team Created · Unlocked
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#888]">
                  Add {MIN_TEAM_SIZE} to {MAX_TEAM_SIZE} members ({myTeam.members.length}/
                  {MAX_TEAM_SIZE} added), then click <strong className="text-white">Submit &amp; Lock Team</strong> to view Team Details and your Team ID Card.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {myTeam.members.length < MAX_TEAM_SIZE && (
                  <button
                    type="button"
                    onClick={() => {
                      const added = onAddDemoMembers(myTeam.teamCode);
                      if (added > 0) {
                        setAddFeedback({
                          type: 'ok',
                          text: `Added ${added} demo teammate${added === 1 ? '' : 's'} for testing.`,
                        });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#333] bg-[#121212] px-3 py-1.5 text-xs font-semibold text-[#ededed] transition hover:border-[#666] hover:bg-[#1a1a1a] cursor-pointer"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {myTeam.members.length < MIN_TEAM_SIZE
                      ? `Add Demo Users (Fill to ${MIN_TEAM_SIZE})`
                      : 'Add Demo User (+1)'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleCopyCode(myTeam.teamCode)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#333] bg-[#121212] px-3 py-1.5 text-xs font-medium text-[#ededed] transition hover:border-[#666] cursor-pointer"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>ID: {myTeam.teamCode}</span>
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3 text-[#888]" />
                  )}
                </button>
              </div>
            </div>

            {!hasMinMembers && (
              <div className="flex items-center gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                <Clock className="h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  Add at least {MIN_TEAM_SIZE - myTeam.members.length} more member
                  {MIN_TEAM_SIZE - myTeam.members.length === 1 ? '' : 's'} (minimum {MIN_TEAM_SIZE}{' '}
                  members required) to complete team formation.
                </span>
              </div>
            )}

            {/* Team Name & Team Photo */}
            <div className="grid gap-4 lg:grid-cols-12">
              <form
                onSubmit={handleSaveTeamChanges}
                className="flex flex-col gap-3 rounded-lg border border-[#222] bg-[#121212] p-4 sm:flex-row sm:items-end lg:col-span-6"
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
                    className="mt-1.5 w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white focus:border-[#777] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-md border border-[#333] bg-black px-4 py-2 text-xs font-semibold text-white transition hover:border-[#666] cursor-pointer"
                >
                  Save Name
                </button>
              </form>

              <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#222] bg-[#121212] p-4 sm:flex-row sm:items-center lg:col-span-6">
                <div className="flex items-center gap-3 min-w-0">
                  {myTeam.teamPhoto ? (
                    <img
                      src={myTeam.teamPhoto}
                      alt={`${myTeam.teamName} preview`}
                      className="h-12 w-16 shrink-0 rounded-md border border-[#333] object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-md border border-[#333] bg-black">
                      <Camera className="h-4 w-4 text-[#888]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white">Team Photo</p>
                    <p className="mt-0.5 truncate text-[11px] text-[#888]">
                      {myTeam.teamPhoto
                        ? 'Selected — shown on your Team ID Card'
                        : 'Optional · defaults to squad avatars'}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#333] bg-black px-3 py-1.5 text-xs font-semibold text-white transition hover:border-[#666]">
                    <Camera className="h-3.5 w-3.5" />
                    <span>{myTeam.teamPhoto ? 'Change Photo' : 'Choose Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSelectTeamPhoto}
                      className="sr-only"
                    />
                  </label>
                  {myTeam.teamPhoto && (
                    <button
                      type="button"
                      onClick={handleClearTeamPhoto}
                      aria-label="Remove team photo"
                      className="rounded-md border border-[#333] bg-black p-1.5 text-[#888] transition hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Add Team Member Panel */}
            {myTeam.members.length < MAX_TEAM_SIZE ? (
              <div className="space-y-4 rounded-lg border border-[#222] bg-[#121212] p-4">
                <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#aaa]">
                      Add Team Member ({myTeam.members.length}/{MAX_TEAM_SIZE})
                    </p>
                    <p className="mt-0.5 text-xs text-[#777]">
                      Add teammates directly—team members do not access the dashboard.
                    </p>
                  </div>

                  <div className="inline-flex self-start rounded-md border border-[#333] bg-black p-0.5 sm:self-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setAddMode('manual');
                        setAddFeedback(null);
                      }}
                      className={`rounded px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        addMode === 'manual'
                          ? 'bg-[#ededed] text-black'
                          : 'text-[#888] hover:text-white'
                      }`}
                    >
                      Enter Details
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddMode('search');
                        setAddFeedback(null);
                      }}
                      className={`rounded px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        addMode === 'search'
                          ? 'bg-[#ededed] text-black'
                          : 'text-[#888] hover:text-white'
                      }`}
                    >
                      Search Directory
                    </button>
                  </div>
                </div>

                {addMode === 'manual' ? (
                  <form onSubmit={handleManualAddMember} className="space-y-3">
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <label
                          htmlFor="mem-name"
                          className="mb-1 block text-[11px] font-medium text-[#aaa]"
                        >
                          Full Name
                        </label>
                        <input
                          id="mem-name"
                          type="text"
                          required
                          value={memberName}
                          onChange={(e) => setMemberName(e.target.value)}
                          placeholder="e.g. Rohan Mehta"
                          className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="mem-roll"
                          className="mb-1 block text-[11px] font-medium text-[#aaa]"
                        >
                          Roll No
                        </label>
                        <input
                          id="mem-roll"
                          type="text"
                          required
                          value={memberRollNo}
                          onChange={(e) => setMemberRollNo(e.target.value)}
                          placeholder="e.g. 22CS205"
                          className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="mem-email"
                          className="mb-1 block text-[11px] font-medium text-[#aaa]"
                        >
                          Email
                        </label>
                        <input
                          id="mem-email"
                          type="email"
                          required
                          value={memberEmail}
                          onChange={(e) => setMemberEmail(e.target.value)}
                          placeholder="member@college.edu"
                          className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="mem-branch"
                          className="mb-1 block text-[11px] font-medium text-[#aaa]"
                        >
                          Branch
                        </label>
                        <input
                          id="mem-branch"
                          type="text"
                          required
                          value={memberBranch}
                          onChange={(e) => setMemberBranch(e.target.value)}
                          placeholder="e.g. CSE"
                          className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="mem-sec"
                          className="mb-1 block text-[11px] font-medium text-[#aaa]"
                        >
                          Sec
                        </label>
                        <input
                          id="mem-sec"
                          type="text"
                          required
                          value={memberSection}
                          onChange={(e) => setMemberSection(e.target.value)}
                          placeholder="e.g. A"
                          className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="mem-role"
                          className="mb-1 block text-[11px] font-medium text-[#aaa]"
                        >
                          Team Role
                        </label>
                        <select
                          id="mem-role"
                          value={memberRole}
                          onChange={(e) => setMemberRole(e.target.value)}
                          className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white focus:border-[#777] focus:outline-none"
                        >
                          {ROLE_OPTIONS.map((roleOpt) => (
                            <option key={roleOpt} value={roleOpt}>
                              {roleOpt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#ededed] px-4 py-2 text-xs font-semibold text-black transition hover:bg-white cursor-pointer"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Add Member to Team
                    </button>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666]" />
                      <input
                        type="text"
                        value={memberSearch}
                        onChange={(e) => {
                          setMemberSearch(e.target.value);
                          setAddFeedback(null);
                        }}
                        placeholder="Search by name, roll no, or email (e.g. Ananya, 22CS201)..."
                        className="w-full rounded-md border border-[#333] bg-black py-2 pl-9 pr-3 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                      />
                    </div>

                    {detectedCandidates.length > 0 && (
                      <div className="space-y-1.5 rounded-md border border-[#333] bg-black p-2">
                        <p className="px-2 text-[11px] font-medium uppercase tracking-wider text-[#888]">
                          Available Participants
                        </p>
                        {detectedCandidates.map((candidate) => {
                          const candidateTeam = findTeamForParticipant(
                            availableTeams,
                            candidate.email,
                            candidate.rollNo,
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
                                <span className="self-start rounded border border-[#333] bg-[#121212] px-2.5 py-1 text-[11px] text-[#888] sm:self-auto">
                                  In {candidateTeam.teamName}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleAddCandidate(candidate)}
                                  className="inline-flex items-center gap-1.5 self-start rounded-md bg-[#ededed] px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-white sm:self-auto cursor-pointer"
                                >
                                  <UserPlus className="h-3 w-3" />
                                  Add Member
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {memberSearch.trim() && detectedCandidates.length === 0 && (
                      <p className="text-xs text-[#777]">
                        No participant found matching &ldquo;{memberSearch.trim()}&rdquo;. Switch to{' '}
                        <button
                          type="button"
                          onClick={() => setAddMode('manual')}
                          className="font-semibold text-white underline-offset-2 hover:underline cursor-pointer"
                        >
                          Enter Details
                        </button>{' '}
                        to add them manually.
                      </p>
                    )}
                  </div>
                )}

                {addFeedback && (
                  <p
                    className={`text-xs font-medium ${
                      addFeedback.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {addFeedback.text}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Maximum team size reached ({MAX_TEAM_SIZE}/{MAX_TEAM_SIZE} members). Remove a
                  member below to swap someone else, or click{' '}
                  <strong className="text-white">Submit &amp; Lock Team</strong> below.
                </span>
              </div>
            )}

            {/* Current Members */}
            <div className="overflow-hidden rounded-lg border border-[#222] bg-[#121212]">
              <div className="border-b border-[#222] px-4 py-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#888]">
                  Current Members ({myTeam.members.length}/{MAX_TEAM_SIZE})
                </span>
              </div>
              <div className="divide-y divide-[#222]">
                {myTeam.members.map((member) => {
                  const isLeadRow =
                    member.email?.toLowerCase() === myTeam.leadEmail.toLowerCase();
                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <ProfileAvatar email={member.email} name={member.name} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white">
                            {member.name}
                            <span className="ml-2 rounded border border-[#333] bg-black px-2 py-0.5 text-[11px] font-medium text-[#ccc]">
                              {member.role}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-[#888]">
                            Roll No: {member.rollNo} · {member.branchSection}
                            {member.email ? ` · ${member.email}` : ''}
                          </p>
                        </div>
                      </div>
                      {!isLeadRow && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(member)}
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

            <div className="flex flex-col justify-between gap-3 border-t border-[#222] pt-4 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onDisbandTeam(myTeam.teamCode)}
                className="inline-flex items-center gap-1.5 self-start rounded-md border border-[#333] bg-[#121212] px-3.5 py-2 text-xs font-medium text-[#aaa] transition hover:border-rose-500/50 hover:text-rose-300 sm:self-auto cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Draft Team
              </button>

              <button
                type="button"
                disabled={!hasMinMembers}
                onClick={handleCompleteFormation}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#ededed] px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <Lock className="h-4 w-4" />
                Submit &amp; Lock Team
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {createPortal(
        <AnimatePresence>
          {selectedMember && (() => {
            const matchedApp = allApplications.find(
              (app) =>
                (selectedMember.email &&
                  app.email.toLowerCase() === selectedMember.email.toLowerCase()) ||
                (selectedMember.rollNo &&
                  app.rollNo?.toLowerCase() === selectedMember.rollNo.toLowerCase()),
            );
            const isLeadProfile =
              selectedMember.email?.toLowerCase() === myTeam.leadEmail.toLowerCase();

            return (
              <motion.div
                key={selectedMember.id}
                role="dialog"
                aria-modal="true"
                aria-labelledby="member-profile-title"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setSelectedMember(null)}
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
              >
                <DotMatrixBackground />

                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative z-[2] w-full max-w-md rounded-xl border border-[#333] bg-[#121212] p-5 text-white shadow-2xl sm:p-6"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedMember(null)}
                    aria-label="Close member profile"
                    className="absolute right-4 top-4 rounded-md border border-[#333] bg-black p-1.5 text-[#aaa] transition hover:border-[#666] hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-3.5 pr-8">
                    <ProfileAvatar
                      email={selectedMember.email}
                      name={selectedMember.name}
                      avatarId={matchedApp?.avatarId}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <h4
                        id="member-profile-title"
                        className="truncate text-lg font-bold text-white"
                      >
                        {selectedMember.name}
                      </h4>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className="rounded border border-[#333] bg-black px-2 py-0.5 text-[11px] font-semibold text-[#ededed]">
                          {selectedMember.role}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                            isLeadProfile
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                              : 'border-[#333] bg-black text-[#aaa]'
                          }`}
                        >
                          <ShieldCheck className="h-3 w-3" />
                          {isLeadProfile ? 'Team Leader' : 'Team Member'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <dl className="mt-5 grid gap-2.5 sm:grid-cols-2">
                    <div className="rounded-lg border border-[#222] bg-black p-3">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#888]">
                        Roll No
                      </dt>
                      <dd className="mt-1 font-mono text-sm font-semibold text-white">
                        {selectedMember.rollNo || '—'}
                      </dd>
                    </div>

                    <div className="rounded-lg border border-[#222] bg-black p-3">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#888]">
                        Branch &amp; Sec
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-white">
                        {selectedMember.branchSection || '—'}
                      </dd>
                    </div>

                    <div className="rounded-lg border border-[#222] bg-black p-3">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#888]">
                        Team
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-white">
                        {myTeam.teamName}{' '}
                        <span className="font-mono text-xs text-[#888]">({myTeam.teamCode})</span>
                      </dd>
                    </div>

                    <div className="rounded-lg border border-[#222] bg-black p-3">
                      <dt className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#888]">
                        <Phone className="h-3 w-3 text-[#ededed]" />
                        Mobile Number
                      </dt>
                      <dd className="mt-1 font-mono text-sm font-semibold text-white">
                        {matchedApp?.mobileNumber || '—'}
                      </dd>
                    </div>

                    <div className="rounded-lg border border-[#222] bg-black p-3 sm:col-span-2">
                      <dt className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#888]">
                        <Mail className="h-3 w-3 text-[#ededed]" />
                        Email
                      </dt>
                      <dd className="mt-1 break-all text-sm font-semibold text-white">
                        {selectedMember.email || '—'}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#222] pt-4">
                    <span className="text-[11px] text-[#888]">
                      {isLeadProfile
                        ? 'Dashboard access enabled'
                        : 'Managed by Team Leader'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedMember(null)}
                      className="rounded-md bg-[#ededed] px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            );
          })()}
        </AnimatePresence>,
        document.body,
      )}
    </section>
  );
}
