import { Clock, MapPin } from 'lucide-react';
import { useState } from 'react';
import { SCHEDULE, type ScheduleItem } from '../data/hackathonData';

const BADGE_STYLES: Record<ScheduleItem['type'], string> = {
  ceremony: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
  workshop: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
  hacking: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  food: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
};

export function Schedule() {
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const currentDay = SCHEDULE[selectedDayIndex];

  return (
    <section id="schedule" className="border-b border-slate-800/80 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
              Weekend Timeline
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Event Schedule
            </h2>
          </div>

          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900/70 p-1">
            {SCHEDULE.map((day, index) => {
              const active = index === selectedDayIndex;
              return (
                <button
                  key={day.day}
                  type="button"
                  onClick={() => setSelectedDayIndex(index)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${
                    active
                      ? 'bg-cyan-400 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {day.day} · {day.date}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 divide-y divide-slate-800 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40">
          {currentDay.items.map((item) => (
            <div
              key={`${item.time}-${item.title}`}
              className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-6">
                <span className="inline-flex w-28 items-center gap-1.5 text-sm font-medium text-cyan-300">
                  <Clock className="h-4 w-4 shrink-0" />
                  {item.time}
                </span>
                <span className="font-medium text-white">{item.title}</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  {item.location}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${BADGE_STYLES[item.type]}`}
                >
                  {item.type}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
