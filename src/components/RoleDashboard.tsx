import { CheckCircle2, Clock, LogOut, ShieldCheck, User, Users } from 'lucide-react';
import { TRACKS } from '../data/hackathonData';
import type { ApplicationStatus, AuthSession, HackerApplication } from '../types/auth';

interface RoleDashboardProps {
  session: AuthSession;
  applications: HackerApplication[];
  onUpdateStatus: (id: string, status: ApplicationStatus) => void;
  onOpenRegister: () => void;
  onLogout: () => void;
}

const STATUS_BADGE: Record<ApplicationStatus, string> = {
  approved: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  pending: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  waitlisted: 'border-slate-600 bg-slate-800 text-slate-300',
};

function getTrackTitle(trackId: string): string {
  return TRACKS.find((track) => track.id === trackId)?.title ?? trackId;
}

export function RoleDashboard({
  session,
  applications,
  onUpdateStatus,
  onOpenRegister,
  onLogout,
}: RoleDashboardProps) {
  const isAdmin = session.role === 'admin';
  const myApplication = applications.find(
    (app) => app.email.toLowerCase() === session.email.toLowerCase(),
  );

  const approvedCount = applications.filter((app) => app.status === 'approved').length;
  const pendingCount = applications.filter((app) => app.status === 'pending').length;

  return (
    <section
      id="portal"
      className="border-b border-slate-800/80 bg-slate-900/40 py-10"
      aria-label="Role portal"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                isAdmin ? 'bg-violet-500/20 text-violet-300' : 'bg-cyan-400/15 text-cyan-300'
              }`}
            >
              {isAdmin ? <ShieldCheck className="h-5 w-5" /> : <User className="h-5 w-5" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-bold text-white">Welcome, {session.name}</h2>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                    isAdmin
                      ? 'border-violet-400/40 bg-violet-500/15 text-violet-300'
                      : 'border-cyan-400/40 bg-cyan-400/15 text-cyan-300'
                  }`}
                >
                  {isAdmin ? 'Admin Role' : 'User Role'}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-400">
                Signed in as <span className="text-slate-200">{session.email}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white sm:self-auto cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Log Out
          </button>
        </div>

        {isAdmin ? (
          <div className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                  <Users className="h-4 w-4 text-violet-400" />
                  Total Applications
                </div>
                <p className="mt-2 text-2xl font-bold text-white">{applications.length}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Approved
                </div>
                <p className="mt-2 text-2xl font-bold text-emerald-300">{approvedCount}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                  <Clock className="h-4 w-4 text-amber-400" />
                  Pending Review
                </div>
                <p className="mt-2 text-2xl font-bold text-amber-300">{pendingCount}</p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/60">
              <div className="border-b border-slate-800 px-5 py-3.5">
                <h3 className="text-sm font-semibold text-white">
                  Hacker Applications (Admin Management)
                </h3>
              </div>
              <div className="divide-y divide-slate-800">
                {applications.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between gap-4 px-5 py-4 md:flex-row md:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-medium text-white">{app.name}</span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_BADGE[app.status]}`}
                        >
                          {app.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        {app.email} · {getTrackTitle(app.trackId)} · Submitted {app.submittedAt}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {(['approved', 'pending', 'waitlisted'] as const).map((nextStatus) => (
                        <button
                          key={nextStatus}
                          type="button"
                          disabled={app.status === nextStatus}
                          onClick={() => onUpdateStatus(app.id, nextStatus)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition ${
                            app.status === nextStatus
                              ? 'border-slate-700 bg-slate-800 text-slate-400 cursor-default'
                              : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/60 hover:text-white cursor-pointer'
                          }`}
                        >
                          {nextStatus}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/60 p-6">
            {myApplication ? (
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    Your Application
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-white">
                    {getTrackTitle(myApplication.trackId)}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Submitted on {myApplication.submittedAt}
                  </p>
                </div>
                <span
                  className={`inline-flex self-start rounded-full border px-3 py-1 text-xs font-semibold capitalize sm:self-auto ${STATUS_BADGE[myApplication.status]}`}
                >
                  Status: {myApplication.status}
                </span>
              </div>
            ) : (
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    Complete your hacker registration
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Pick a challenge track and submit your application to join {session.name} on
                    the roster.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="shrink-0 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 cursor-pointer"
                >
                  Apply to HackSphere
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
