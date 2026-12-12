import { useState } from 'react';
import { Bot, HeartHandshake, Leaf, ShieldCheck, Trophy } from 'lucide-react';
import {
  CardShuffleDeck,
  type ShuffleCardItem,
} from '@/components/ui/card-shuffle-deck';
import { TRACKS } from '../data/hackathonData';

const GOOGLE_TRACK_STYLES = [
  { color: '#4285F4', Icon: Bot },
  { color: '#34A853', Icon: Leaf },
  { color: '#FBBC05', Icon: ShieldCheck },
  { color: '#EA4335', Icon: HeartHandshake },
] as const;

export function Tracks() {
  const [activeIndex, setActiveIndex] = useState(0);

  const domainCards: ShuffleCardItem[] = TRACKS.map((track, idx) => {
    const style = GOOGLE_TRACK_STYLES[idx % GOOGLE_TRACK_STYLES.length];
    const Icon = style.Icon;
    return {
      id: track.id,
      label: `${track.tag}: ${track.title}`,
      backgroundColor: '#12151f',
      content: (
        <div
          className="relative flex h-full w-full flex-col justify-between p-5 text-white select-none"
          style={{
            background: `radial-gradient(circle at 85% 15%, ${style.color}33, transparent 58%), #12151f`,
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold tracking-widest uppercase"
              style={{
                backgroundColor: `${style.color}22`,
                color: style.color,
              }}
            >
              {track.tag}
            </span>
            <span
              className="flex size-9 items-center justify-center rounded-xl"
              style={{
                backgroundColor: `${style.color}20`,
                color: style.color,
              }}
            >
              <Icon className="size-4.5" />
            </span>
          </div>

          <div>
            <h3 className="text-xl leading-tight font-bold tracking-tight text-white">
              {track.title}
            </h3>
            <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-300">
              {track.description}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <span className="text-[11px] font-medium text-slate-400">
              Track Prize
            </span>
            <span
              className="inline-flex items-center gap-1 text-sm font-bold"
              style={{ color: style.color }}
            >
              <Trophy className="size-3.5" />
              {track.prize}
            </span>
          </div>
        </div>
      ),
    };
  });

  return (
    <section
      id="tracks"
      className="border-b border-white/10 bg-[#05070c] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-semibold tracking-[0.24em] text-[#4285F4] uppercase">
            Hackathon Domains
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Pick a problem space that matters
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Click, drag, or flick the domain deck to explore each track. Every
            project competes for track awards as well as the grand prize.
          </p>
        </div>

        <div className="mt-10 flex flex-col items-center justify-center sm:mt-12">
          <CardShuffleDeck
            cards={domainCards}
            theme="dark"
            onActiveIndexChange={setActiveIndex}
            className="mx-auto"
          />
          <p className="mt-2 font-mono text-[11px] tracking-widest text-slate-500 uppercase">
            Click or drag card to shuffle ({activeIndex + 1}/{TRACKS.length})
          </p>
        </div>
      </div>
    </section>
  );
}
