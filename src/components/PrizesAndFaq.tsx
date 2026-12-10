import { ChevronDown, Award } from 'lucide-react';
import { useState } from 'react';
import { FAQS } from '../data/hackathonData';

const PRIZE_TIERS = [
  { place: '1st Place Overall', amount: '$15,000', perks: 'Plus cloud credits & fast-track interviews' },
  { place: '2nd Place Overall', amount: '$8,000', perks: 'Plus hardware kits & mentor office hours' },
  { place: '3rd Place Overall', amount: '$5,000', perks: 'Plus developer toolkits & swag boxes' },
];

export function PrizesAndFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">
              Grand Prizes
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Awards &amp; Recognition
            </h2>
            <p className="mt-3 text-sm text-slate-400">
              Top overall teams take home cash awards alongside track bounties and partner perks.
            </p>

            <div className="mt-8 space-y-4">
              {PRIZE_TIERS.map((tier) => (
                <div
                  key={tier.place}
                  className="flex items-start gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-baseline gap-3">
                      <h3 className="font-semibold text-white">{tier.place}</h3>
                      <span className="text-lg font-bold text-cyan-300">{tier.amount}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{tier.perks}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">FAQ</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Frequently Asked Questions
            </h2>

            <div className="mt-8 space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={faq.question}
                    className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white hover:bg-slate-900/70 cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                          isOpen ? 'rotate-180 text-cyan-400' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-800/80 px-5 py-4 text-sm leading-relaxed text-slate-300">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
