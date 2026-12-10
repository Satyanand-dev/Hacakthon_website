import {
  Award,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FileCode2,
  FolderGit2,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Mail,
  Menu,
  Moon,
  QrCode,
  Settings,
  Sun,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '../components/ui/toast';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useHackathonTimer } from '../contexts/TimerContext';
import { cn, formatDurationHMS, getInitials } from '../lib/utils';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Participants & Teams', path: '/admin/teams', icon: Users },
  { label: 'Attendance Scan', path: '/admin/attendance', icon: QrCode },
  { label: 'Problem Statements', path: '/admin/problems', icon: Lightbulb },
  { label: 'Hackathon Timer', path: '/admin/timer', icon: Clock },
  { label: 'Submissions', path: '/admin/submissions', icon: FolderGit2 },
  { label: 'Project Evaluation', path: '/admin/evaluation', icon: ClipboardCheck },
  { label: 'Winners', path: '/admin/winners', icon: Award },
  { label: 'Email Templates', path: '/admin/emails', icon: Mail },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
];

const ROUTE_TITLES: Record<string, string> = {
  '/admin/dashboard': 'Analytics Dashboard',
  '/admin/teams': 'Participants & Teams',
  '/admin/attendance': 'Attendance Scan',
  '/admin/problems': 'Problem Statements',
  '/admin/timer': 'Hackathon Timer',
  '/admin/submissions': 'Submissions',
  '/admin/evaluation': 'Project Evaluation',
  '/admin/winners': 'Winners',
  '/admin/emails': 'Email Templates',
  '/admin/settings': 'Settings',
};

export function AdminLayout() {
  const { admin, signOut } = useAdminAuth();
  const { theme, toggleTheme } = useTheme();
  const { timerState, remainingSeconds } = useHackathonTimer();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isTeamDetail = /^\/admin\/teams\/.+/.test(location.pathname);
  const pageTitle = isTeamDetail
    ? 'Team Details'
    : ROUTE_TITLES[location.pathname] ?? 'PixelHacks Admin';

  const breadcrumbs = isTeamDetail
    ? [
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Participants & Teams', to: '/admin/teams' },
        { label: 'Team Details' },
      ]
    : null;

  const handleLogout = async () => {
    setDropdownOpen(false);
    await signOut();
    toast({ title: 'Signed out', description: 'You have been logged out safely.', type: 'info' });
    navigate('/admin/login', { replace: true });
  };

  const timerStatusColor =
    timerState.status === 'running'
      ? remainingSeconds <= 900
        ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300'
        : 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
      : timerState.status === 'paused'
        ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
        : 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
        <Link to="/admin/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-sm">
            <Zap className="h-5 w-5" />
          </span>
          <div>
            <span className="block font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
              PixelHacks
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Admin Console
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <Link
          to="/"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:border-indigo-500/40 dark:hover:text-indigo-300"
        >
          <span className="flex items-center gap-2">
            <FileCode2 className="h-3.5 w-3.5" />
            Public Event Site
          </span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-slate-900">
        <SidebarContent />
      </aside>

      {/* Mobile drawer sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <aside className="h-full w-72 border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main wrapper */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/85">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar menu"
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              {breadcrumbs && (
                <nav
                  aria-label="Breadcrumb"
                  className="mb-0.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400"
                >
                  {breadcrumbs.map((crumb, idx) => (
                    <span key={crumb.label} className="flex items-center gap-1">
                      {idx > 0 && <ChevronRight className="h-3 w-3" />}
                      {crumb.to ? (
                        <Link to={crumb.to} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                          {crumb.label}
                        </Link>
                      ) : (
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {crumb.label}
                        </span>
                      )}
                    </span>
                  ))}
                </nav>
              )}
              <h1 className="truncate font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Live hackathon countdown chip */}
            <Link
              to="/admin/timer"
              title="Open Hackathon Timer Controls"
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold tabular-nums transition hover:opacity-90',
                timerStatusColor,
              )}
            >
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  timerState.status === 'running'
                    ? 'animate-pulse bg-emerald-500'
                    : timerState.status === 'paused'
                      ? 'bg-amber-500'
                      : 'bg-slate-400',
                )}
              />
              <Clock className="hidden h-3.5 w-3.5 sm:block" />
              <span>{formatDurationHMS(remainingSeconds)}</span>
              <span className="hidden text-[10px] uppercase tracking-wider opacity-75 md:inline">
                {timerState.status}
              </span>
            </Link>

            {/* Light / Dark toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Admin avatar + logout dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 pr-2.5 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
                  {getInitials(admin?.name ?? 'Admin')}
                </span>
                <span className="hidden max-w-[120px] truncate text-xs font-medium text-slate-700 sm:block dark:text-slate-200">
                  {admin?.name ?? 'Admin'}
                </span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {admin?.name}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {admin?.email}
                    </p>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <Link
                      to="/admin/settings"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <Settings className="h-3.5 w-3.5" />
                      Admin Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
