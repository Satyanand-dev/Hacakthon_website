import { ArrowRight, Calendar, MapPin, Sparkles } from 'lucide-react';
import { EVENT_INFO, STATS } from '../data/hackathonData';

interface HeroProps {
  onOpenRegister: () => void;
}

export function Hero({ onOpenRegister }: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-slate-800/80 py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(34,211,238,0.16),_transparent_55%)]"
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-medium text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Applications Open for Fall 2026</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
            {EVENT_INFO.tagline.split('48 Hours')[0]}
            <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
              48 Hours
            </span>
          </h1>

          <p className="mt-6 text-base leading-relaxed text-slate-300 sm:text-lg">
            Join 600+ builders, designers, and researchers at {EVENT_INFO.name} to ship ambitious
            software and hardware prototypes alongside industry mentors.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-cyan-400" />
              {EVENT_INFO.dates}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-cyan-400" />
              {EVENT_INFO.location}
            </span>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onOpenRegister}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-300 cursor-pointer"
            >
              Register as a Hacker
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="#tracks"
              className="inline-flex items-center rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              Explore Tracks
            </a>
          </div>
        </div>

        <dl className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-center"
            >
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {stat.label}
              </dt>
              <dd className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
