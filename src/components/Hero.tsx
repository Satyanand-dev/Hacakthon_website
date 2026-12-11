import { LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { PrismaHero } from '@/components/ui/prisma-hero';
import { ProfileAvatar } from '@/components/ui/ProfileAvatar';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { EVENT_INFO } from '../data/hackathonData';
import type { AuthSession } from '../types/auth';

interface HeroProps {
  session: AuthSession | null;
  onOpenLogin: () => void;
  onAdminLogin: () => void;
  onLogout: () => void;
  onOpenRegister: () => void;
  onOpenDashboard: () => void;
}

const NAV_LINKS = [
  { label: 'Tracks', href: '#tracks' },
  { label: 'Schedule', href: '#schedule' },
  { label: 'FAQ', href: '#faq' },
];

export function Hero({
  session,
  onOpenLogin,
  onAdminLogin,
  onLogout,
  onOpenRegister,
  onOpenDashboard,
}: HeroProps) {
  const isAdmin = session?.role === 'admin';

  return (
    <PrismaHero
      title="HackSphere"
      eyebrow={`Hackathon Club · ${EVENT_INFO.dates} · ${EVENT_INFO.location}`}
      description={`Join 600+ builders, designers, and student innovators at ${EVENT_INFO.name} to ship ambitious prototypes in 48 hours alongside industry mentors.`}
      ctaLabel="Register as a Hacker"
      onCtaClick={onOpenRegister}
      secondaryCtaLabel="Explore Tracks"
      secondaryCtaHref="#tracks"
      showNav={false}
      topBadge={
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 md:gap-6">
          <a href="#" className="flex items-center gap-2 font-semibold text-white">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#333] bg-[#111] text-[10px] font-bold text-white">
              HS
            </span>
            <span className="hidden text-xs sm:inline">{EVENT_INFO.name}</span>
          </a>

          <div className="flex items-center gap-3 sm:gap-5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[11px] font-medium text-[#aaa] transition-colors hover:text-white sm:text-xs md:text-sm"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2 border-l border-[#222] pl-3 sm:pl-4">
            <ThemeToggle compact />

            {session ? (
              <>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#333] bg-[#121212] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:border-[#666] cursor-pointer"
                >
                  {isAdmin ? (
                    <ShieldCheck className="h-3 w-3 text-[#ededed]" />
                  ) : (
                    <ProfileAvatar email={session.email} name={session.name} size="xs" />
                  )}
                  <span>{isAdmin ? 'Admin' : 'User'} Dashboard</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Log out"
                  className="inline-flex items-center gap-1 rounded-full border border-[#333] px-2.5 py-1 text-[11px] font-medium text-[#ccc] transition hover:border-[#666] hover:text-white cursor-pointer"
                >
                  <LogOut className="h-3 w-3" />
                  <span className="hidden sm:inline">Log Out</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#333] bg-[#121212] px-3 py-1 text-[11px] font-medium text-white transition hover:border-[#666] sm:text-xs cursor-pointer"
                >
                  <LogIn className="h-3 w-3 text-[#ededed]" />
                  Log In
                </button>
                <button
                  type="button"
                  onClick={onAdminLogin}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#333] bg-[#121212] px-3 py-1 text-[11px] font-medium text-white transition hover:border-[#666] sm:text-xs cursor-pointer"
                >
                  <ShieldCheck className="h-3 w-3 text-[#ededed]" />
                  Admin
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onOpenRegister}
              className="rounded-full bg-[#ededed] px-3 py-1 text-[11px] font-semibold text-black transition hover:bg-white sm:text-xs cursor-pointer"
            >
              Apply Now
            </button>
          </div>
        </div>
      }
    />
  );
}
