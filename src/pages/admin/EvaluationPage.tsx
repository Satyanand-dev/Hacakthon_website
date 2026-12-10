import {
  Award,
  ClipboardCheck,
  ExternalLink,
  GitBranch,
  Save,
  Star,
  Trophy,
  Video,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Select,
  Textarea,
} from '../../components/ui/primitives';
import { useToast } from '../../components/ui/toast';
import { formatDateTime } from '../../lib/utils';
import { evaluationService } from '../../services/evaluationService';
import { participantsService } from '../../services/participantsService';
import { problemsService } from '../../services/problemsService';
import type {
  EvaluationCriterion,
  Judge,
  LeaderboardRow,
  ProblemStatement,
  TeamView,
} from '../../types/admin';

export function EvaluationPage() {
  const { toast } = useToast();
  const [teams, setTeams] = useState<TeamView[]>([]);
  const [judges, setJudges] = useState<Judge[]>([]);
  const [criteria, setCriteria] = useState<EvaluationCriterion[]>([]);
  const [problems, setProblems] = useState<ProblemStatement[]>([]);
  const [leaderboardFilter, setLeaderboardFilter] = useState<string>('all');
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);

  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [selectedJudgeId, setSelectedJudgeId] = useState<string>('');
  const [scores, setScores] = useState<Record<string, number>>({});
  const [comments, setComments] = useState('');

  const reload = async () => {
    const tList = await participantsService.listTeams();
    const jList = evaluationService.getJudges();
    const cList = evaluationService.getCriteria();
    setTeams(tList);
    setJudges(jList);
    setCriteria(cList);
    setProblems(problemsService.list());
    setLeaderboard(evaluationService.getLeaderboard(leaderboardFilter));

    setSelectedTeamId((prev) => prev || tList.find((t) => t.submission)?.id || tList[0]?.id || '');
    setSelectedJudgeId((prev) => prev || jList[0]?.id || '');
  };

  useEffect(() => {
    void reload();
    return evaluationService.subscribe(() => {
      void reload();
    });
  }, []);

  useEffect(() => {
    setLeaderboard(evaluationService.getLeaderboard(leaderboardFilter));
  }, [leaderboardFilter]);

  const selectedTeam = useMemo(
    () => teams.find((t) => t.id === selectedTeamId) ?? null,
    [teams, selectedTeamId],
  );

  const teamEvaluations = useMemo(
    () => (selectedTeamId ? evaluationService.getEvaluationsForTeam(selectedTeamId) : []),
    [selectedTeamId, leaderboard],
  );

  // Sync form inputs whenever selectedTeamId or selectedJudgeId changes
  useEffect(() => {
    if (!selectedTeamId || !selectedJudgeId) return;
    const existing = evaluationService
      .getEvaluationsForTeam(selectedTeamId)
      .find((ev) => ev.judge_id === selectedJudgeId);

    if (existing) {
      setScores(existing.scores);
      setComments(existing.comments);
    } else {
      const defaults: Record<string, number> = {};
      criteria.forEach((c) => {
        defaults[c.id] = 7;
      });
      setScores(defaults);
      setComments('');
    }
  }, [selectedTeamId, selectedJudgeId, criteria]);

  const maxPossible = criteria.reduce((sum, c) => sum + c.max_score, 0);
  const currentTotal = criteria.reduce((sum, c) => sum + (Number(scores[c.id]) || 0), 0);
  const teamAverage =
    teamEvaluations.length > 0
      ? (
          teamEvaluations.reduce((sum, ev) => sum + ev.total_score, 0) / teamEvaluations.length
        ).toFixed(2)
      : '—';

  const handleSubmitEvaluation = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTeamId || !selectedJudgeId) return;
    evaluationService.saveEvaluation({
      team_id: selectedTeamId,
      judge_id: selectedJudgeId,
      scores,
      comments,
    });
    const judgeName = judges.find((j) => j.id === selectedJudgeId)?.name ?? 'Judge';
    toast({
      title: 'Evaluation saved',
      description: `${judgeName} scored ${selectedTeam?.name} (${currentTotal}/${maxPossible}).`,
      type: 'success',
    });
  };

  return (
    <div className="space-y-6">
      {/* Selector Bar */}
      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-3 sm:items-end">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Select Team to Evaluate
            </label>
            <Select value={selectedTeamId} onChange={(e) => setSelectedTeamId(e.target.value)}>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.code}) {t.submission ? '— Submitted' : '— No Submission'}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Judge Identity
            </label>
            <Select value={selectedJudgeId} onChange={(e) => setSelectedJudgeId(e.target.value)}>
              {judges.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.name} ({j.expertise})
                </option>
              ))}
            </Select>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 dark:border-slate-800 dark:bg-slate-950">
            <div>
              <p className="text-[11px] text-slate-500">Team Avg Score</p>
              <p className="font-display text-lg font-bold text-indigo-600 dark:text-indigo-400">
                {teamAverage} / {maxPossible}
              </p>
            </div>
            <Badge variant="indigo">{teamEvaluations.length} judge(s)</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Side-by-side: Submission preview + Scoring form */}
      {selectedTeam && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left: Submission Preview */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>{selectedTeam.name} — Submission</CardTitle>
                  <CardDescription>
                    {selectedTeam.problem_statement
                      ? `${selectedTeam.problem_statement.code}: ${selectedTeam.problem_statement.title}`
                      : 'No problem statement selected'}
                  </CardDescription>
                </div>
                <Badge variant={selectedTeam.submission ? 'success' : 'warning'}>
                  {selectedTeam.submission ? 'Submitted' : 'Pending'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedTeam.submission ? (
                <>
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                    <img
                      src={selectedTeam.submission.screenshot_url}
                      alt={selectedTeam.submission.project_title}
                      className="h-52 w-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {selectedTeam.submission.project_title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {selectedTeam.submission.tagline}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={selectedTeam.submission.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <GitBranch className="h-4 w-4" />
                      Open GitHub Repo
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <a
                      href={selectedTeam.submission.video_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Video className="h-4 w-4 text-cyan-500" />
                      Watch Drive Video
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </>
              ) : (
                <EmptyState
                  icon={<ClipboardCheck className="h-5 w-5" />}
                  title="No project submitted yet"
                  description="This team has not uploaded their GitHub repo, screenshot, or video link yet."
                />
              )}

              {/* Other judges' scores */}
              <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Judge Reviews ({teamEvaluations.length})
                </h5>
                {teamEvaluations.length === 0 ? (
                  <p className="text-xs text-slate-400">No judge evaluations recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {teamEvaluations.map((ev) => {
                      const judge = judges.find((j) => j.id === ev.judge_id);
                      return (
                        <div
                          key={ev.id}
                          className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {judge?.name ?? ev.judge_id}
                            </span>
                            <Badge variant="indigo">
                              {ev.total_score} / {maxPossible}
                            </Badge>
                          </div>
                          {ev.comments && (
                            <p className="mt-1 text-slate-600 dark:text-slate-300">{ev.comments}</p>
                          )}
                          <p className="mt-1 text-[10px] text-slate-400">
                            Updated {formatDateTime(ev.evaluated_at)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Right: Scoring Form */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Scoring Rubric</CardTitle>
                  <CardDescription>Rate each criterion from 0 to 10</CardDescription>
                </div>
                <div className="text-right">
                  <span className="font-display text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                    {currentTotal}
                  </span>
                  <span className="text-xs text-slate-400"> / {maxPossible}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitEvaluation} className="space-y-4">
                {criteria.map((c) => {
                  const val = scores[c.id] ?? 0;
                  return (
                    <div
                      key={c.id}
                      className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            {c.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {c.description}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 font-display text-sm font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                          <Star className="h-3.5 w-3.5" />
                          {val} / {c.max_score}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={c.max_score}
                        step={1}
                        value={val}
                        onChange={(e) =>
                          setScores((prev) => ({ ...prev, [c.id]: Number(e.target.value) }))
                        }
                        className="mt-3 w-full accent-indigo-600 cursor-pointer"
                      />
                    </div>
                  );
                })}

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Judge Comments & Feedback
                  </label>
                  <Textarea
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Share strengths, technical feedback, or notes for the winners panel..."
                    rows={3}
                  />
                </div>

                <Button type="submit" className="w-full" size="lg">
                  <Save className="h-4 w-4" />
                  Save Judge Evaluation
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Leaderboard */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" />
              Evaluation Leaderboard
            </CardTitle>
            <CardDescription>
              Ranked by average total score across judges, overall or filtered by problem statement
            </CardDescription>
          </div>
          <Select
            value={leaderboardFilter}
            onChange={(e) => setLeaderboardFilter(e.target.value)}
            className="w-60"
          >
            <option value="all">Overall Leaderboard (All Problems)</option>
            {problems.map((ps) => (
              <option key={ps.id} value={ps.id}>
                {ps.code} — {ps.title}
              </option>
            ))}
          </Select>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-y border-slate-200 bg-slate-50/70 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3">Problem</th>
                  <th className="px-4 py-3">Judges</th>
                  <th className="px-4 py-3">Avg Score</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {leaderboard.map((row, idx) => (
                  <tr key={row.team.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-display font-bold">
                      {idx === 0 ? (
                        <span className="inline-flex items-center gap-1 text-amber-500">
                          <Award className="h-4 w-4" /> #1
                        </span>
                      ) : (
                        `#${idx + 1}`
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {row.team.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {row.submission?.project_title ?? 'No submission'}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {row.team.problem_statement ? (
                        <Badge variant="outline">{row.team.problem_statement.code}</Badge>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {row.judge_count} judge(s)
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-display text-base font-bold text-indigo-600 dark:text-indigo-400">
                        {row.average_score}
                      </span>
                      <span className="text-xs text-slate-400"> / {maxPossible}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedTeamId(row.team.id)}
                      >
                        Evaluate
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
