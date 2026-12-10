import {
  AlertCircle,
  Download,
  ExternalLink,
  FolderGit2,
  GitBranch,
  Image as ImageIcon,
  Search,
  Video,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Dialog } from '../../components/ui/dialog';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Select,
} from '../../components/ui/primitives';
import { useToast } from '../../components/ui/toast';
import { formatDateTime } from '../../lib/utils';
import { problemsService } from '../../services/problemsService';
import { submissionsService, type SubmissionTeamRow } from '../../services/submissionsService';
import type { ProblemStatement } from '../../types/admin';

export function SubmissionsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<SubmissionTeamRow[]>([]);
  const [problems, setProblems] = useState<ProblemStatement[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'submitted' | 'not_submitted'>('all');
  const [problemFilter, setProblemFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [lightbox, setLightbox] = useState<{ title: string; url: string; team: string } | null>(null);

  const reload = () => {
    setRows(submissionsService.listAllTeamRows());
    setProblems(problemsService.list());
  };

  useEffect(() => {
    reload();
    return submissionsService.subscribe(reload);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (problemFilter !== 'all' && r.problem?.id !== problemFilter) return false;
      if (!q) return true;
      return (
        r.team.name.toLowerCase().includes(q) ||
        r.team.code.toLowerCase().includes(q) ||
        (r.submission?.project_title ?? '').toLowerCase().includes(q)
      );
    });
  }, [rows, statusFilter, problemFilter, search]);

  const submittedCount = rows.filter((r) => r.status === 'submitted').length;
  const lateCount = rows.filter((r) => r.submission?.is_late).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="indigo">{submittedCount} Submitted</Badge>
          <Badge variant="warning">{rows.length - submittedCount} Pending</Badge>
          {lateCount > 0 && <Badge variant="danger">{lateCount} Late</Badge>}
        </div>

        <Button
          variant="outline"
          onClick={() => {
            submissionsService.exportSubmissionsExcel(filtered);
            toast({
              title: 'Submissions exported',
              description: `Exported ${filtered.length} rows with repository & video links.`,
              type: 'success',
            });
          }}
        >
          <Download className="h-4 w-4" />
          Export to Excel sheet
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search team name, code, or project title..."
              className="pl-9"
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="w-44"
          >
            <option value="all">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="not_submitted">Not Submitted</option>
          </Select>
          <Select
            value={problemFilter}
            onChange={(e) => setProblemFilter(e.target.value)}
            className="w-56"
          >
            <option value="all">All Problem Statements</option>
            {problems.map((ps) => (
              <option key={ps.id} value={ps.id}>
                {ps.code} — {ps.title}
              </option>
            ))}
          </Select>
        </CardContent>
      </Card>

      {/* Submissions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Team Project Submissions</CardTitle>
          <CardDescription>
            Inspect GitHub repositories, screenshot previews, Google Drive demos, and late flags
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<FolderGit2 className="h-5 w-5" />}
                title="No submissions match filters"
                description="Try selecting a different problem statement or submission status."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-y border-slate-200 bg-slate-50/70 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Team</th>
                    <th className="px-4 py-3">Problem Statement</th>
                    <th className="px-4 py-3">GitHub Repo</th>
                    <th className="px-4 py-3">Screenshot</th>
                    <th className="px-4 py-3">Video Link</th>
                    <th className="px-4 py-3">Submitted Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filtered.map(({ team, problem, submission }) => (
                    <tr key={team.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {team.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {submission?.project_title ?? (
                            <span className="italic text-slate-400">No project yet</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {problem ? (
                          <div>
                            <Badge variant="indigo">{problem.code}</Badge>
                            <p className="mt-1 max-w-[200px] truncate text-slate-600 dark:text-slate-300">
                              {problem.title}
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-400">Not selected</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {submission ? (
                          <a
                            href={submission.github_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            <GitBranch className="h-3.5 w-3.5" />
                            <span className="max-w-[160px] truncate">
                              {submission.github_url.replace(/^https?:\/\/(www\.)?github\.com\//, '')}
                            </span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {submission ? (
                          <button
                            type="button"
                            onClick={() =>
                              setLightbox({
                                title: submission.project_title,
                                url: submission.screenshot_url,
                                team: team.name,
                              })
                            }
                            className="group relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                            title="Open screenshot lightbox"
                          >
                            <img
                              src={submission.screenshot_url}
                              alt={`${submission.project_title} screenshot`}
                              className="h-11 w-20 object-cover transition group-hover:scale-105"
                            />
                            <span className="absolute inset-0 flex items-center justify-center bg-slate-950/40 opacity-0 transition group-hover:opacity-100">
                              <ImageIcon className="h-4 w-4 text-white" />
                            </span>
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {submission ? (
                          <a
                            href={submission.video_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <Video className="h-3.5 w-3.5 text-cyan-500" />
                            Drive Video
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {submission ? (
                          <div className="flex flex-col items-start gap-1">
                            <span className="text-xs text-slate-700 dark:text-slate-300">
                              {formatDateTime(submission.submitted_at)}
                            </span>
                            {submission.is_late ? (
                              <Badge variant="danger">
                                <AlertCircle className="h-3 w-3" />
                                Late Submission
                              </Badge>
                            ) : (
                              <Badge variant="success">On Time</Badge>
                            )}
                          </div>
                        ) : (
                          <Badge variant="warning">Pending</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Lightbox Modal */}
      <Dialog
        open={Boolean(lightbox)}
        onClose={() => setLightbox(null)}
        title={lightbox ? `${lightbox.title} — ${lightbox.team}` : ''}
        maxWidthClass="max-w-3xl"
      >
        {lightbox && (
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <img src={lightbox.url} alt={lightbox.title} className="w-full object-contain" />
          </div>
        )}
      </Dialog>
    </div>
  );
}
