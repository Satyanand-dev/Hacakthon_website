import type { ProblemStatement, Submission, TeamView } from '../types/admin';
import { exportRowsToExcel } from './excelExport';
import { getMockDb, subscribeMockDb } from './mockStore';
import { buildTeamViews } from './participantsService';

export interface SubmissionTeamRow {
  team: TeamView;
  problem: ProblemStatement | null;
  submission: Submission | null;
  status: 'submitted' | 'not_submitted';
}

export const submissionsService = {
  listAllTeamRows(): SubmissionTeamRow[] {
    const teams = buildTeamViews();
    return teams.map((team) => ({
      team,
      problem: team.problem_statement,
      submission: team.submission,
      status: team.submission ? 'submitted' : 'not_submitted',
    }));
  },

  exportSubmissionsExcel(rows: SubmissionTeamRow[]): void {
    const db = getMockDb();
    const psMap = new Map(db.problem_statements.map((ps) => [ps.id, ps]));
    const formatted = rows.map((r) => {
      const ps = r.problem ?? (r.submission?.problem_statement_id ? psMap.get(r.submission.problem_statement_id) : null);
      return {
        'Team Name': r.team.name,
        'Team Code': r.team.code,
        'Problem Statement': ps ? `${ps.code} — ${ps.title}` : 'Not selected',
        'Project Title': r.submission?.project_title ?? '—',
        Status: r.submission ? (r.submission.is_late ? 'SUBMITTED (LATE)' : 'SUBMITTED') : 'NOT SUBMITTED',
        'GitHub Repo URL': r.submission?.github_url ?? '—',
        'Video Link (Google Drive)': r.submission?.video_url ?? '—',
        'Submitted At': r.submission?.submitted_at
          ? new Date(r.submission.submitted_at).toLocaleString()
          : '—',
      };
    });
    exportRowsToExcel(formatted, 'Submissions', 'pixelhacks-submissions.xlsx');
  },

  subscribe(listener: () => void): () => void {
    return subscribeMockDb(listener);
  },
};
