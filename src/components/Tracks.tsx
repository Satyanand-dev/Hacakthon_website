import { Trophy } from 'lucide-react';
import { TRACKS } from '../data/hackathonData';

export function Tracks() {
  return (
    <section id="tracks" className="border-b border-slate-800/80 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
            Challenge Tracks
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Pick a problem space that matters
          </h2>
          <p className="mt-3 text-slate-400">
            Every project competes for track awards as well as the grand prize and sponsor bounties.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {TRACKS.map((track) => (
            <article
              key={track.id}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-slate-700 hover:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`inline-block rounded-full bg-gradient-to-r ${track.accent} px-3 py-1 text-xs font-semibold text-slate-950`}
                  >
                    {track.tag}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200">
                    <Trophy className="h-4 w-4 text-amber-400" />
                    {track.prize}
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-semibold text-white">{track.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{track.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
