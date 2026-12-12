import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AvatarPickerModal } from '@/components/ui/AvatarPickerModal';
import { DotMatrixBackground } from '@/components/ui/modern-login-signup';
import { ProfileAvatar } from '@/components/ui/ProfileAvatar';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useAvatar } from '@/context/AvatarContext';
import { getAvatarsByGender } from '@/data/avatars';
import { EVENT_INFO } from '../data/hackathonData';
import { findMemberConflict } from '../utils/teamAccess';
import type {
  AuthSession,
  RegistrationPayload,
  TeamDetails,
  UserGender,
  UserRole,
} from '../types/auth';

export type AuthModalMode = 'login' | 'register';

interface AuthModalProps {
  mode: AuthModalMode | null;
  teams: TeamDetails[];
  onChangeMode: (nextMode: AuthModalMode) => void;
  onClose: () => void;
  onLogin: (session: AuthSession) => void;
  onSubmitApplication: (data: RegistrationPayload) => void;
}

const QUICK_USER_ACCOUNTS = [
  { label: 'Demo Lead', email: 'hacker@hacksphere.dev' },
  { label: 'Maya (Lead)', email: 'maya.lin@stanford.edu' },
  { label: 'Jordan (Lead)', email: 'jpatel@mit.edu' },
  { label: 'Elena (Lead)', email: 'elena.g@berkeley.edu' },
  { label: 'Rohan (Member)', email: 'rohan.verma@college.edu' },
];

const DEMO_USER_ACCOUNT = {
  email: 'hacker@hacksphere.dev',
  name: 'Alex Rivera',
};

const ADMIN_EMAIL = 'admin@hacksphere.dev';

function deriveNameFromEmail(email: string, role: UserRole): string {
  const localPart = email.split('@')[0]?.trim();
  if (!localPart) {
    return role === 'admin' ? 'Admin' : 'Hacker';
  }
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

const flipVariants = {
  enter: (direction: number) => ({
    rotateY: direction === 0 ? 0 : direction > 0 ? -90 : 90,
    scale: direction === 0 ? 0.96 : 0.98,
    opacity: direction === 0 ? 0 : 0.7,
  }),
  center: {
    rotateY: 0,
    scale: 1,
    opacity: 1,
  },
  exit: (direction: number) => ({
    rotateY: direction >= 0 ? 90 : -90,
    scale: 0.98,
    opacity: 0.7,
  }),
};

export function AuthModal({
  mode,
  teams,
  onChangeMode,
  onClose,
  onLogin,
  onSubmitApplication,
}: AuthModalProps) {
  const { setUserAvatar } = useAvatar();
  const prevModeRef = useRef<AuthModalMode | null>(null);
  const [flipDirection, setFlipDirection] = useState(0);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [gender, setGender] = useState<UserGender>('male');
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>(
    () => getAvatarsByGender('male')[0].id,
  );
  const [isAvatarPopupOpen, setIsAvatarPopupOpen] = useState(false);
  const [rollNo, setRollNo] = useState('');
  const [branch, setBranch] = useState('');
  const [section, setSection] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regError, setRegError] = useState('');

  useEffect(() => {
    if (!mode) {
      prevModeRef.current = null;
      setFlipDirection(0);
      setIsAvatarPopupOpen(false);
    } else if (prevModeRef.current && prevModeRef.current !== mode) {
      setFlipDirection(mode === 'register' ? 1 : -1);
      prevModeRef.current = mode;
    } else {
      prevModeRef.current = mode;
    }
  }, [mode]);

  if (!mode) return null;

  const handleCloseAll = () => {
    setLoginPassword('');
    setLoginError('');
    setRegName('');
    setGender('male');
    setSelectedAvatarId(getAvatarsByGender('male')[0].id);
    setIsAvatarPopupOpen(false);
    setRollNo('');
    setBranch('');
    setSection('');
    setMobileNumber('');
    setRegEmail('');
    setRegError('');
    onClose();
  };

  const handleFlipTo = (nextMode: AuthModalMode) => {
    setFlipDirection(nextMode === 'register' ? 1 : -1);
    onChangeMode(nextMode);
  };

  const handleUseDemo = () => {
    setLoginEmail(DEMO_USER_ACCOUNT.email);
    setLoginPassword('demo1234');
    setLoginError('');
  };

  const handleLoginSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = loginEmail.trim();
    if (!trimmedEmail || !loginPassword.trim()) {
      setLoginError('Please enter both an email and password.');
      return;
    }

    const role: UserRole = trimmedEmail.toLowerCase() === ADMIN_EMAIL ? 'admin' : 'user';
    if (role !== 'admin') {
      const conflict = findMemberConflict(teams, trimmedEmail);
      if (conflict) {
        setLoginError(
          `Access denied: Only Team Leaders can access the dashboard. ${conflict.memberName} is registered as a Team Member in ${conflict.team.teamName}.`,
        );
        return;
      }
    }

    const name =
      trimmedEmail.toLowerCase() === DEMO_USER_ACCOUNT.email
        ? DEMO_USER_ACCOUNT.name
        : role === 'admin'
          ? 'Event Organizer'
          : deriveNameFromEmail(trimmedEmail, role);

    onLogin({
      name,
      email: trimmedEmail,
      role,
    });
    handleCloseAll();
  };

  const handleGenderChange = (nextGender: UserGender) => {
    setGender(nextGender);
    const matchingPool = getAvatarsByGender(nextGender);
    if (!matchingPool.some((p) => p.id === selectedAvatarId)) {
      setSelectedAvatarId(matchingPool[0].id);
    }
  };

  const handleRegisterSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !regName.trim() ||
      !rollNo.trim() ||
      !branch.trim() ||
      !section.trim() ||
      !mobileNumber.trim() ||
      !regEmail.trim()
    ) {
      return;
    }

    const trimmedEmail = regEmail.trim();
    const conflict = findMemberConflict(teams, trimmedEmail, rollNo.trim());
    if (conflict) {
      setRegError(
        `Access denied: ${conflict.memberName} is already a Team Member in ${conflict.team.teamName}. Only Team Leaders can register and access the dashboard.`,
      );
      return;
    }

    setRegError('');
    setUserAvatar(trimmedEmail, selectedAvatarId);

    onSubmitApplication({
      name: regName.trim(),
      gender,
      avatarId: selectedAvatarId,
      rollNo: rollNo.trim(),
      branch: branch.trim(),
      section: section.trim(),
      mobileNumber: mobileNumber.trim(),
      email: trimmedEmail,
    });
    handleCloseAll();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={mode === 'login' ? 'login-modal-title' : 'register-modal-title'}
      className="fixed inset-0 z-50 overflow-hidden bg-black text-white"
    >
      <DotMatrixBackground />

      <div
        className="relative z-[2] flex h-full w-full items-center justify-center overflow-y-auto p-3 sm:p-4"
        style={{ perspective: '1200px' }}
      >
      <AnimatePresence mode="wait" custom={flipDirection}>
        {mode === 'login' ? (
          <motion.div
            key="login"
            custom={flipDirection}
            variants={flipVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[calc(100vh-1.5rem)] w-full max-w-[400px] flex-col items-center overflow-y-auto rounded-xl border border-[#222] bg-[#121212] p-6 shadow-[0_10px_40px_rgba(0,0,0,0.8)] sm:p-7"
          >
            <ThemeToggle compact className="absolute left-3.5 top-3.5" />
            <button
              type="button"
              onClick={handleCloseAll}
              aria-label="Close login modal"
              className="absolute right-3.5 top-3.5 rounded-md p-1.5 text-[#888] transition hover:bg-[#222] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full border border-[#333] bg-[#111] text-sm font-bold text-white">
              HS
            </div>

            <h3 id="login-modal-title" className="text-xl font-semibold tracking-tight text-white">
              Team Leader Sign In
            </h3>
            <p className="mt-0.5 text-center text-xs text-[#888]">
              Only Team Leaders can access the {EVENT_INFO.name} dashboard. Team members are managed by their leader.
            </p>

            <div className="my-3.5 h-px w-full bg-[#222]" />

            <form onSubmit={handleLoginSubmit} className="flex w-full flex-col gap-2.5">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label htmlFor="login-email" className="text-xs font-medium text-[#aaa]">
                    Email
                  </label>
                  <button
                    type="button"
                    onClick={handleUseDemo}
                    className="text-xs font-medium text-white underline-offset-2 hover:underline cursor-pointer"
                  >
                    Use demo lead
                  </button>
                </div>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="hacker@hacksphere.dev"
                  className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1 block text-xs font-medium text-[#aaa]">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password (demo1234)"
                  className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                />
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-medium text-[#777]">
                  Quick sign-in (Team Leads allowed · Members blocked):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_USER_ACCOUNTS.map((acct) => (
                    <button
                      key={acct.email}
                      type="button"
                      onClick={() => {
                        setLoginEmail(acct.email);
                        setLoginPassword('demo1234');
                        setLoginError('');
                      }}
                      className={`rounded border px-2 py-1 text-[11px] transition cursor-pointer ${
                        loginEmail === acct.email
                          ? 'border-[#ededed] bg-[#1a1a1a] text-white'
                          : 'border-[#333] bg-black text-[#aaa] hover:border-[#666] hover:text-white'
                      }`}
                    >
                      {acct.label}
                    </button>
                  ))}
                </div>
              </div>

              {loginError && <p className="text-xs font-medium text-rose-400">{loginError}</p>}

              <button
                type="submit"
                className="mt-1 w-full rounded-md bg-[#ededed] py-2 text-sm font-medium text-black transition hover:bg-white cursor-pointer"
              >
                Sign In
              </button>

              <button
                type="button"
                onClick={() => {
                  onLogin({
                    name: 'Event Organizer',
                    email: 'admin@pixelhacks.dev',
                    role: 'admin',
                  });
                  handleCloseAll();
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[#333] bg-black py-2 text-xs font-semibold text-[#ccc] transition hover:border-[#666] hover:text-white cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Open Admin Panel (Testing)
              </button>
            </form>

            <div className="mt-3.5 text-xs text-[#888]">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => handleFlipTo('register')}
                className="font-medium text-white hover:underline cursor-pointer"
              >
                Sign Up
              </button>
            </div>

            <p className="mt-2 text-center text-[11px] leading-relaxed text-[#666]">
              By proceeding, you agree to HackSphere&apos;s{' '}
              <a href="#faq" onClick={handleCloseAll} className="text-[#888] hover:text-white">
                Event Rules
              </a>
              .
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="register"
            custom={flipDirection}
            variants={flipVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[calc(100vh-1.5rem)] w-full max-w-[460px] flex-col items-center overflow-y-auto rounded-xl border border-[#222] bg-[#121212] p-5 shadow-[0_10px_40px_rgba(0,0,0,0.8)] sm:p-6"
          >
            <ThemeToggle compact className="absolute left-3.5 top-3.5" />
            <button
              type="button"
              onClick={handleCloseAll}
              aria-label="Close registration modal"
              className="absolute right-3.5 top-3.5 rounded-md p-1.5 text-[#888] transition hover:bg-[#222] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full border border-[#333] bg-[#111] text-xs font-bold text-white">
              HS
            </div>

            <h3 id="register-modal-title" className="text-lg font-semibold tracking-tight text-white">
              Register as Team Leader
            </h3>
            <p className="mt-0.5 text-center text-xs text-[#888]">
              Only Team Leaders register to create a team and manage the dashboard.
            </p>

            <div className="my-3 h-px w-full bg-[#222]" />

            <form onSubmit={handleRegisterSubmit} className="flex w-full flex-col gap-2.5">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="modal-name" className="mb-1 block text-xs font-medium text-[#aaa]">
                    Name
                  </label>
                  <input
                    id="modal-name"
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="modal-roll" className="mb-1 block text-xs font-medium text-[#aaa]">
                    Roll No
                  </label>
                  <input
                    id="modal-roll"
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
                  <label htmlFor="modal-branch" className="mb-1 block text-xs font-medium text-[#aaa]">
                    Branch
                  </label>
                  <input
                    id="modal-branch"
                    type="text"
                    required
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="e.g. CSE"
                    className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="modal-sec" className="mb-1 block text-xs font-medium text-[#aaa]">
                    Sec
                  </label>
                  <input
                    id="modal-sec"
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
                  <label htmlFor="modal-mobile" className="mb-1 block text-xs font-medium text-[#aaa]">
                    Mobile Number
                  </label>
                  <input
                    id="modal-mobile"
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="modal-email" className="mb-1 block text-xs font-medium text-[#aaa]">
                    Email
                  </label>
                  <input
                    id="modal-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="name@work-email.com"
                    className="w-full rounded-md border border-[#333] bg-black px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#777] focus:outline-none"
                  />
                </div>
              </div>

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
                          name="modal-reg-gender"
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

              {regError && <p className="text-xs font-medium text-rose-400">{regError}</p>}

              <button
                type="submit"
                className="mt-1 w-full rounded-md bg-[#ededed] py-2 text-sm font-medium text-black transition hover:bg-white cursor-pointer"
              >
                Submit &amp; Go to Team Lead Dashboard
              </button>
            </form>

            <div className="mt-3 text-xs text-[#888]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => handleFlipTo('login')}
                className="font-medium text-white hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </div>

            <p className="mt-2 text-center text-[11px] leading-relaxed text-[#666]">
              By proceeding, you agree to HackSphere&apos;s{' '}
              <a href="#faq" onClick={handleCloseAll} className="text-[#888] hover:text-white">
                Event Rules
              </a>
              .
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      </div>

      <AvatarPickerModal
        isOpen={mode === 'register' && isAvatarPopupOpen}
        gender={gender}
        selectedAvatarId={selectedAvatarId}
        onSelect={(nextAvatarId) => setSelectedAvatarId(nextAvatarId)}
        onClose={() => setIsAvatarPopupOpen(false)}
      />
    </div>
  );
}
