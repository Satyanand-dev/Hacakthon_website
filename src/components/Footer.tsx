import { EVENT_INFO } from '../data/hackathonData';

export function Footer() {
  return (
    <footer className="border-t border-[#222] bg-black py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-[#888] sm:flex-row sm:px-6">
        <p>
          &copy; {new Date().getFullYear()} {EVENT_INFO.name}. Built with React, TypeScript &amp;
          Tailwind CSS.
        </p>
        <div className="flex items-center gap-6">
          <a href="#tracks" className="transition hover:text-white">
            Tracks
          </a>
          <a href="#schedule" className="transition hover:text-white">
            Schedule
          </a>
          <a href="#faq" className="transition hover:text-white">
            FAQ
          </a>
        </div>
      </div>
    </footer>
  );
}
