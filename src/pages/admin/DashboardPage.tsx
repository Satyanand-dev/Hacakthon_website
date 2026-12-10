import {
  Activity,
  CheckCircle2,
  Clock,
  FolderGit2,
  Lightbulb,
  QrCode,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from '../../components/ui/primitives';
import { useHackathonTimer } from '../../contexts/TimerContext';
import { formatDateTime, formatDurationHMS } from '../../lib/utils';
import { dashboardService, type DashboardMetrics } from '../../services/dashboardService';
import type { ActivityFeedItem } from '../../types/admin';

const ACTIVITY_ICON: Record<ActivityFeedItem['type'], typeof UserPlus> = {
  registration: UserPlus,
  team_created: Users,
  submission: FolderGit2,
  attendance: QrCode,
  evaluation: CheckCircle2,
};

export function DashboardPage() {
  const { timerState, remainingSeconds } = useHackathonTimer();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  useEffect(() => {
    setMetrics(dashboardService.getMetrics());
    const unsub = dashboardService.subscribeRealtime(() => {
      setMetrics(dashboardService.getMetrics());
    });
    return unsub;
  }, []);

  if (!metrics) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Registrations',
      value: metrics.totalRegistrations,
      sub: 'Individual hackers registered',
      icon: UserPlus,
      accent: 'text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/15',
    },
    {
      label: 'Total Teams',
      value: metrics.totalTeams,
      sub: 'Target 4–6 members per team',
      icon: Users,
      accent: 'text-cyan-600 bg-cyan-50 dark:text-cyan-400 dark:bg-cyan-500/15',
    },
    {
      label: 'Participants Present',
      value: `${metrics.presentCount} (${metrics.attendancePercent}%)`,
      sub: `Out of ${metrics.totalRegistrations} registered`,
      icon: UserCheck,
      accent: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/15',
    },
    {
      label: 'Avg Teams / Problem',
      value: metrics.avgTeamsPerProblem,
      sub: `Across ${metrics.problemDistribution.length} problem statements`,
      icon: Lightbulb,
      accent: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/15',
    },
    {
      label: 'Submissions Received',
      value: `${metrics.submissionsReceived} / ${metrics.totalTeams}`,
      sub: `${metrics.pendingSubmissions} teams pending`,
      icon: FolderGit2,
      accent: 'text-violet-600 bg-violet-50 dark:text-violet-400 dark:bg-violet-500/15',
    },
    {
      label: 'Time Remaining',
      value: formatDurationHMS(remainingSeconds),
      sub: `Timer status: ${timerState.status.toUpperCase()}`,
      icon: Clock,
      accent: 'text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-500/15',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{stat.sub}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${stat.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Line chart: registrations over time */}
        <Card>
          <CardHeader>
            <CardTitle>Registrations Over Time</CardTitle>
            <CardDescription>Cumulative participant signups leading into the hackathon</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.registrationsSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgb(148 163 184 / 0.2)" />
                <XAxis dataKey="time" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: 'rgb(51 65 85)',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="cumulative"
                  name="Total Registered"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#6366f1' }}
                />
                <Line
                  type="monotone"
                  dataKey="registrations"
                  name="New in Window"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#06b6d4' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Donut chart: Attendance present vs absent */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance Breakdown</CardTitle>
            <CardDescription>Live check-in ratio across all registered participants</CardDescription>
          </CardHeader>
          <CardContent className="flex h-72 flex-col items-center justify-center sm:flex-row">
            <div className="h-56 w-full sm:w-2/3">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.attendanceSeries}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={86}
                    paddingAngle={4}
                  >
                    {metrics.attendanceSeries.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      borderColor: 'rgb(51 65 85)',
                      backgroundColor: '#0f172a',
                      color: '#f8fafc',
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-row gap-4 sm:flex-col">
              {metrics.attendanceSeries.map((item) => (
                <div key={item.name} className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {item.name}
                    </p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Bar chart: Team distribution per problem statement */}
        <Card>
          <CardHeader>
            <CardTitle>Team Distribution per Problem Statement</CardTitle>
            <CardDescription>Assigned teams compared against max slot limits</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.problemDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgb(148 163 184 / 0.2)" />
                <XAxis dataKey="code" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: 'rgb(51 65 85)',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="teams" name="Selected Teams" fill="#6366f1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="maxTeams" name="Max Limit" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Bar chart: Submission status */}
        <Card>
          <CardHeader>
            <CardTitle>Submission Status</CardTitle>
            <CardDescription>Teams with completed project links vs pending</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.submissionSeries} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgb(148 163 184 / 0.2)" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} stroke="#94a3b8" width={80} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: 'rgb(51 65 85)',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" name="Teams" radius={[0, 8, 8, 0]} barSize={32}>
                  {metrics.submissionSeries.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Realtime recent activity feed */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-500" />
              Recent Activity Feed
            </CardTitle>
            <CardDescription>
              Live stream of registrations, team creation, check-ins, and submissions
            </CardDescription>
          </div>
          <Badge variant="success">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Realtime
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {metrics.activities.slice(0, 8).map((item) => {
              const Icon = ACTIVITY_ICON[item.type];
              return (
                <div key={item.id} className="flex items-start justify-between gap-4 py-3 first:pt-1 last:pb-1">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400 dark:text-slate-500">
                    {formatDateTime(item.timestamp)}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
