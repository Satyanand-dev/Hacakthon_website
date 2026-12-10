import { ShieldCheck, User, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { AuthSession, UserRole } from '../types/auth';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (session: AuthSession) => void;
}

const ROLE_OPTIONS: {
  role: UserRole;
  label: string;
  subtitle: string;
  demoEmail: string;
  demoName: string;
}[] = [
  {
    role: 'user',
    label: 'User',
    subtitle: 'Hacker / Participant portal',
    demoEmail: 'hacker@hacksphere.dev',
    demoName: 'Alex Rivera',
  },
  {
    role: 'admin',
    label: 'Admin',
    subtitle: 'Organizer & review panel',
    demoEmail: 'admin@hacksphere.dev',
    demoName: 'Event Organizer',
  },
];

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

export function LoginModal({ isOpen, onClose, onLogin }: LoginModalProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setError('');
  };

  const handleUseDemo = () => {
    const preset = ROLE_OPTIONS.find((item) => item.role === selectedRole) ?? ROLE_OPTIONS[0];
    setEmail(preset.demoEmail);
    setPassword('demo1234');
    setError('');
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password.trim()) {
      setError('Please enter both an email and password.');
      return;
    }

    const preset = ROLE_OPTIONS.find((item) => item.role === selectedRole);
    const name =
      preset && trimmedEmail.toLowerCase() === preset.demoEmail
        ? preset.demoName
        : deriveNameFromEmail(trimmedEmail, selectedRole);

    onLogin({
      name,
      email: trimmedEmail,
      role: selectedRole,
    });
    setPassword('');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <h3 id="login-modal-title" className="text-xl font-bold text-white">
          Sign in to HackSphere
        </h3>
        <p className="mt-1 text-sm text-slate-400">
          Choose your role to access either the User or Admin workspace.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account role">
          {ROLE_OPTIONS.map((option) => {
            const active = selectedRole === option.role;
            const Icon = option.role === 'admin' ? ShieldCheck : User;
            return (
              <button
                key={option.role}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleSelectRole(option.role)}
                className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition cursor-pointer ${
                  active
                    ? 'border-cyan-400 bg-cyan-400/10 text-white'
                    : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                    active ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="mt-2.5 text-sm font-semibold">{option.label}</span>
                <span className="mt-0.5 text-xs text-slate-400">{option.subtitle}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-email" className="block text-xs font-medium text-slate-300">
                Email Address
              </label>
              <button
                type="button"
                onClick={handleUseDemo}
                className="text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                Use demo {selectedRole}
              </button>
            </div>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={selectedRole === 'admin' ? 'admin@hacksphere.dev' : 'hacker@hacksphere.dev'}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-slate-300">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter any password for demo"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {error && <p className="text-xs font-medium text-rose-400">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-xl bg-cyan-400 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 cursor-pointer"
          >
            Log In as {selectedRole === 'admin' ? 'Admin' : 'User'}
          </button>
        </form>
      </div>
    </div>
  );
}
