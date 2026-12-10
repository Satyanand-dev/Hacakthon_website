import { CheckCircle2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { EVENT_INFO, TRACKS } from '../data/hackathonData';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitApplication?: (data: { name: string; email: string; trackId: string }) => void;
}

export function RegisterModal({ isOpen, onClose, onSubmitApplication }: RegisterModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [track, setTrack] = useState(TRACKS[0].id);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onSubmitApplication?.({
      name: name.trim(),
      email: email.trim(),
      trackId: track,
    });
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close registration modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h3 id="register-modal-title" className="mt-4 text-xl font-bold text-white">
              Application Received!
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              Thanks, <span className="font-semibold text-white">{name}</span>. We&apos;ve saved
              your starter registration for {EVENT_INFO.name} and will email{' '}
              <span className="text-cyan-300">{email}</span> with next steps.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-6 w-full rounded-xl bg-cyan-400 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-300 cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <h3 id="register-modal-title" className="text-xl font-bold text-white">
              Apply to {EVENT_INFO.name}
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Reserve your spot for {EVENT_INFO.dates}.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="hacker-name" className="block text-xs font-medium text-slate-300">
                  Full Name
                </label>
                <input
                  id="hacker-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="hacker-email" className="block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <input
                  id="hacker-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@university.edu"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="hacker-track" className="block text-xs font-medium text-slate-300">
                  Preferred Track
                </label>
                <select
                  id="hacker-track"
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  {TRACKS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="mt-2 w-full rounded-xl bg-cyan-400 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 cursor-pointer"
              >
                Submit Application
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
