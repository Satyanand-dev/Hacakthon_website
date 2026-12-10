import {
  BellRing,
  CheckCircle2,
  Clock,
  Megaphone,
  Pause,
  Play,
  RotateCcw,
  Send,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { ConfirmDialog } from '../../components/ui/dialog';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Progress,
  Textarea,
} from '../../components/ui/primitives';
import { useToast } from '../../components/ui/toast';
import { useHackathonTimer } from '../../contexts/TimerContext';
import { formatDateTime, formatDurationHMS } from '../../lib/utils';
import { timerService } from '../../services/timerService';
import type { CheckpointInterval } from '../../types/admin';

export function TimerPage() {
  const { timerState, remainingSeconds } = useHackathonTimer();
  const { toast } = useToast();

  const [durationHours, setDurationHours] = useState(() =>
    Number((timerState.duration_seconds / 3600).toFixed(2)),
  );
  const [customStartTime, setCustomStartTime] = useState('');
  const [announcementText, setAnnouncementText] = useState(timerState.announcement);
  const [confirmAction, setConfirmAction] = useState<'start' | 'pause' | 'resume' | 'reset' | null>(
    null,
  );

  const elapsedSeconds = Math.max(0, timerState.duration_seconds - remainingSeconds);
  const progressPct =
    timerState.duration_seconds > 0
      ? Math.min(100, Math.round((elapsedSeconds / timerState.duration_seconds) * 100))
      : 0;

  const checkpoints = useMemo(() => {
    const intervalSec = timerState.checkpoint_interval_minutes * 60;
    const total = Math.floor(timerState.duration_seconds / intervalSec);
    return Array.from({ length: total }, (_, idx) => {
      const targetElapsed = (idx + 1) * intervalSec;
      const reached = elapsedSeconds >= targetElapsed;
      const isNext =
        !reached && (idx === 0 || elapsedSeconds >= idx * intervalSec);
      return {
        index: idx + 1,
        atMinute: (idx + 1) * timerState.checkpoint_interval_minutes,
        remainingAtCheckpoint: Math.max(0, timerState.duration_seconds - targetElapsed),
        reached,
        isNext,
      };
    });
  }, [timerState.checkpoint_interval_minutes, timerState.duration_seconds, elapsedSeconds]);

  const executeConfirmedAction = () => {
    const durationSec = Math.max(1800, Math.round((Number(durationHours) || 6) * 3600));
    if (confirmAction === 'start') {
      const startIso = customStartTime ? new Date(customStartTime).toISOString() : undefined;
      timerService.start(durationSec, startIso);
      toast({
        title: 'Hackathon timer started',
        description: 'Live countdown is now synced across all screens.',
        type: 'success',
      });
    } else if (confirmAction === 'pause') {
      timerService.pause();
      toast({ title: 'Timer paused', description: 'Countdown paused by admin.', type: 'warning' });
    } else if (confirmAction === 'resume') {
      timerService.resume();
      toast({ title: 'Timer resumed', description: 'Countdown is running again.', type: 'success' });
    } else if (confirmAction === 'reset') {
      timerService.reset(durationSec);
      toast({
        title: 'Timer reset',
        description: `Timer reset to ${durationHours} hours.`,
        type: 'info',
      });
    }
    setConfirmAction(null);
  };

  const handleBroadcast = (e: FormEvent) => {
    e.preventDefault();
    timerService.broadcastAnnouncement(announcementText);
    toast({
      title: 'Announcement broadcasted',
      description: announcementText.trim()
        ? 'Live banner updated for all participants.'
        : 'Announcement banner cleared.',
      type: 'success',
    });
  };

  const confirmMessages: Record<'start' | 'pause' | 'resume' | 'reset', { title: string; desc: string }> = {
    start: {
      title: 'Start Hackathon Timer?',
      desc: `This will start the ${durationHours}-hour countdown and sync across all participant portals via realtime.`,
    },
    pause: {
      title: 'Pause Hackathon Timer?',
      desc: 'Participants will see the countdown paused until you resume it.',
    },
    resume: {
      title: 'Resume Hackathon Timer?',
      desc: 'The countdown will continue from the remaining time.',
    },
    reset: {
      title: 'Reset Hackathon Timer?',
      desc: `This resets the timer back to ${durationHours} hours and sets status to idle.`,
    },
  };

  return (
    <div className="space-y-6">
      {/* Main Countdown Display */}
      <Card className="overflow-hidden border-indigo-200/80 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white dark:border-indigo-500/30">
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-cyan-400" />
              <span className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
                Live Hackathon Clock • Realtime Synced
              </span>
            </div>
            <Badge
              variant={
                timerState.status === 'running'
                  ? 'success'
                  : timerState.status === 'paused'
                    ? 'warning'
                    : 'default'
              }
            >
              {timerState.status.toUpperCase()}
            </Badge>
          </div>

          <div className="my-6 text-center">
            <div className="font-display text-5xl font-bold tracking-wider tabular-nums sm:text-7xl">
              {formatDurationHMS(remainingSeconds)}
            </div>
            <p className="mt-2 text-xs text-slate-300">
              {progressPct}% elapsed • Checkpoint interval: every{' '}
              {timerState.checkpoint_interval_minutes} min
            </p>
          </div>

          <Progress
            value={elapsedSeconds}
            max={timerState.duration_seconds}
            className="h-2.5 bg-white/10"
            barClassName="bg-gradient-to-r from-cyan-400 to-indigo-400"
          />

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {timerState.status === 'idle' || timerState.status === 'ended' ? (
              <Button variant="success" size="lg" onClick={() => setConfirmAction('start')}>
                <Play className="h-4 w-4" />
                Start Hackathon
              </Button>
            ) : timerState.status === 'running' ? (
              <Button variant="secondary" size="lg" onClick={() => setConfirmAction('pause')}>
                <Pause className="h-4 w-4" />
                Pause Timer
              </Button>
            ) : (
              <Button variant="success" size="lg" onClick={() => setConfirmAction('resume')}>
                <Play className="h-4 w-4" />
                Resume Timer
              </Button>
            )}

            <Button
              variant="danger"
              size="lg"
              onClick={() => setConfirmAction('reset')}
            >
              <RotateCcw className="h-4 w-4" />
              Reset Timer
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Configuration & Announcement */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Timer Configuration</CardTitle>
              <CardDescription>
                Default duration is 6 hours. Checkpoint intervals update participant screens live.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Duration (Hours)
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min={0.5}
                      max={48}
                      step={0.5}
                      value={durationHours}
                      onChange={(e) => setDurationHours(Number(e.target.value))}
                    />
                    <Button
                      variant="outline"
                      onClick={() => {
                        timerService.setDurationHours(durationHours);
                        toast({
                          title: 'Duration updated',
                          description: `Set hackathon duration to ${durationHours}h.`,
                          type: 'success',
                        });
                      }}
                    >
                      Apply
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Optional Custom Start Time
                  </label>
                  <Input
                    type="datetime-local"
                    value={customStartTime}
                    onChange={(e) => setCustomStartTime(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Checkpoint Interval (Visible to Participants)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {([15, 30] as CheckpointInterval[]).map((mins) => {
                    const active = timerState.checkpoint_interval_minutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => {
                          timerService.setCheckpointInterval(mins);
                          toast({
                            title: 'Checkpoint interval updated',
                            description: `Participants will see checkpoints every ${mins} minutes.`,
                            type: 'info',
                          });
                        }}
                        className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                          active
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                            : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <p className="text-sm font-semibold">Every {mins} minutes</p>
                        <p className="text-xs opacity-75">
                          {Math.floor(timerState.duration_seconds / (mins * 60))} total checkpoints
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Broadcast announcement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-indigo-500" />
                Broadcast Live Announcement
              </CardTitle>
              <CardDescription>
                Push a short notice directly to every participant&apos;s timer banner
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleBroadcast} className="space-y-3">
                <Textarea
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  placeholder="e.g. Mentor office hours are open at Table 4! Final submissions close at 6:00 PM."
                  rows={3}
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    Last sent: {formatDateTime(timerState.announcement_updated_at)}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAnnouncementText('');
                        timerService.broadcastAnnouncement('');
                        toast({ title: 'Announcement cleared', type: 'info' });
                      }}
                    >
                      Clear
                    </Button>
                    <Button type="submit" size="sm">
                      <Send className="h-3.5 w-3.5" />
                      Broadcast
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Checkpoints */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BellRing className="h-4 w-4 text-cyan-500" />
              Checkpoints Schedule ({checkpoints.length})
            </CardTitle>
            <CardDescription>
              Automatic milestone markers shown on participant dashboards
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {checkpoints.map((cp) => (
                <div
                  key={cp.index}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm ${
                    cp.isNext
                      ? 'border-indigo-400 bg-indigo-50/70 dark:border-indigo-500/40 dark:bg-indigo-500/15'
                      : cp.reached
                        ? 'border-slate-200 bg-slate-50/60 opacity-65 dark:border-slate-800 dark:bg-slate-900/40'
                        : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {cp.reached ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Clock className="h-4 w-4 text-indigo-500" />
                    )}
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        Checkpoint #{cp.index}{' '}
                        <span className="text-xs font-normal text-slate-500">
                          (at {Math.floor(cp.atMinute / 60)}h {cp.atMinute % 60}m)
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Remaining at milestone: {formatDurationHMS(cp.remainingAtCheckpoint)}
                      </p>
                    </div>
                  </div>
                  {cp.isNext ? (
                    <Badge variant="indigo">Up Next</Badge>
                  ) : cp.reached ? (
                    <Badge variant="success">Completed</Badge>
                  ) : (
                    <Badge variant="outline">Scheduled</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={executeConfirmedAction}
        title={confirmAction ? confirmMessages[confirmAction].title : ''}
        description={confirmAction ? confirmMessages[confirmAction].desc : ''}
        confirmLabel="Confirm"
        variant={confirmAction === 'reset' || confirmAction === 'pause' ? 'danger' : 'primary'}
      />
    </div>
  );
}
