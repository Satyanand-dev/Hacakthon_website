import { Code2, LogIn, LogOut, Menu, ShieldCheck, User, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EVENT_INFO } from '../data/hackathonData';
import type { AuthSession } from '../types/auth';

interface NavbarProps {
  session: AuthSession | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  onOpenRegister: () => void;
}

const NAV_LINKS = [
  { label: 'Tracks', href: '#tracks' },
  { label: 'Schedule', href: '#schedule' },
  { label: 'Prizes & FAQ', href: '#faq' },
];

export function Navbar({ session, onOpenLogin, onLogout, onOpenRegister }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = session?.role === 'admin';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <a href="#" className="flex items-center gap-2.5 font-semibold tracking-tight text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950">
            <Code2 className="h-5 w-5" />
          </span>
          <span className="text-lg">{EVENT_INFO.name}</span>
        </a>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-cyan-300"
            >
              {link.label}
            </a>
          ))}
          <Link
            to="/admin/login"
            className="text-sm font-medium text-indigo-300 transition-colors hover:text-indigo-200"
          >
            Admin Console
          </Link>

          <div className="flex items-center gap-3 border-l border-slate-800 pl-6">
            {session ? (
              <>
                <a
                  href="#portal"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    isAdmin
                      ? 'border-violet-500/40 bg-violet-500/15 text-violet-300'
                      : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
                  }`}
                >
                  {isAdmin ? (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  ) : (
                    <User className="h-3.5 w-3.5" />
                  )}
                  <span>{isAdmin ? 'Admin' : 'User'}: {session.name}</span>
                </a>
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Log out"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-white cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-400/60 hover:text-white cursor-pointer"
              >
                <LogIn className="h-4 w-4 text-cyan-400" />
                Log In
              </button>
            )}

            <button
              type="button"
              onClick={onOpenRegister}
              className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 cursor-pointer"
            >
              Apply Now
            </button>
          </div>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="rounded-lg border border-slate-800 p-2 text-slate-300 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-800 bg-slate-950 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-2 py-1.5 text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/admin/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-2 py-1.5 text-sm font-medium text-indigo-300 hover:bg-slate-900 hover:text-indigo-200"
            >
              Admin Console
            </Link>

            {session ? (
              <>
                <a
                  href="#portal"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs font-semibold text-cyan-300"
                >
                  {isAdmin ? (
                    <ShieldCheck className="h-4 w-4 text-violet-300" />
                  ) : (
                    <User className="h-4 w-4 text-cyan-300" />
                  )}
                  <span>
                    Signed in as {isAdmin ? 'Admin' : 'User'} ({session.name})
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500"
                >
                  Log Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenLogin();
                }}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-cyan-400/60"
              >
                <LogIn className="h-4 w-4 text-cyan-400" />
                Log In
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenRegister();
              }}
              className="mt-1 rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
            >
              Apply Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
