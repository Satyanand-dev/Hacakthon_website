import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ActivityFeedItem } from '../types/admin';
import { getMockDb, subscribeMockDb } from './mockStore';
import { buildTeamViews } from './participantsService';

export interface DashboardMetrics {
  totalRegistrations: number;
  totalTeams: number;
  presentCount: number;
  attendancePercent: number;
  avgTeamsPerProblem: number;
  submissionsReceived: number;
  pendingSubmissions: number;
  registrationsSeries: { time: string; registrations: number; cumulative: number }[];
  attendanceSeries: { name: string; value: number; color: string }[];
  problemDistribution: { code: string; name: string; teams: number; maxTeams: number }[];
  submissionSeries: { name: string; count: number; fill: string }[];
  activities: ActivityFeedItem[];
}

export const dashboardService = {
  getMetrics(): DashboardMetrics {
    const db = getMockDb();
    const teams = buildTeamViews();
    const totalRegistrations = db.participants.length;
    const totalTeams = teams.length;
    const presentIds = new Set(db.attendance.map((a) => a.participant_id));
    const presentCount = presentIds.size;
    const absentCount = Math.max(0, totalRegistrations - presentCount);
    const attendancePercent =
      totalRegistrations > 0 ? Math.round((presentCount / totalRegistrations) * 100) : 0;

    const submissionsReceived = db.submissions.length;
    const pendingSubmissions = Math.max(0, totalTeams - submissionsReceived);

    const problemDistribution = db.problem_statements.map((ps) => ({
      code: ps.code,
      name: ps.title.length > 22 ? `${ps.title.slice(0, 20)}…` : ps.title,
      teams: teams.filter((t) => t.problem_statement_id === ps.id).length,
      maxTeams: ps.max_teams,
    }));

    const totalAssignedToProblems = problemDistribution.reduce((acc, p) => acc + p.teams, 0);
    const avgTeamsPerProblem =
      db.problem_statements.length > 0
        ? Number((totalAssignedToProblems / db.problem_statements.length).toFixed(1))
        : 0;

    // Build registrations over time buckets
    const buckets = [
      { label: 'T-6h', minAgoStart: 450, minAgoEnd: 360 },
      { label: 'T-5h', minAgoStart: 360, minAgoEnd: 300 },
      { label: 'T-4h', minAgoStart: 300, minAgoEnd: 240 },
      { label: 'T-3h', minAgoStart: 240, minAgoEnd: 180 },
      { label: 'T-2h', minAgoStart: 180, minAgoEnd: 120 },
      { label: 'T-1h', minAgoStart: 120, minAgoEnd: 60 },
      { label: 'Now', minAgoStart: 60, minAgoEnd: -10 },
    ];
    const now = Date.now();
    let runningTotal = 0;
    const registrationsSeries = buckets.map((b) => {
      const count = db.participants.filter((p) => {
        const diffMin = (now - new Date(p.created_at).getTime()) / 60_000;
        return diffMin <= b.minAgoStart && diffMin > b.minAgoEnd;
      }).length;
      runningTotal += count;
      return {
        time: b.label,
        registrations: count,
        cumulative: runningTotal,
      };
    });

    const attendanceSeries = [
      { name: 'Present', value: presentCount, color: '#10b981' },
      { name: 'Absent', value: absentCount, color: '#f43f5e' },
    ];

    const submissionSeries = [
      { name: 'Submitted', count: submissionsReceived, fill: '#6366f1' },
      { name: 'Pending', count: pendingSubmissions, fill: '#f59e0b' },
    ];

    return {
      totalRegistrations,
      totalTeams,
      presentCount,
      attendancePercent,
      avgTeamsPerProblem,
      submissionsReceived,
      pendingSubmissions,
      registrationsSeries,
      attendanceSeries,
      problemDistribution,
      submissionSeries,
      activities: db.activities,
    };
  },

  subscribeRealtime(listener: () => void): () => void {
    const unsubMock = subscribeMockDb(listener);
    let unsubSupabase: (() => void) | null = null;

    if (isSupabaseConfigured && supabase) {
      const channel = supabase
        .channel('pixelhacks_dashboard_feed')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'participants' }, listener)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'teams' }, listener)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'submissions' }, listener)
        .subscribe();

      unsubSupabase = () => {
        void supabase?.removeChannel(channel);
      };
    }

    return () => {
      unsubMock();
      unsubSupabase?.();
    };
  },
};
