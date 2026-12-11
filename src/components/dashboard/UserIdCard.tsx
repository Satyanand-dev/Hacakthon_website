import { Download, ShieldCheck } from 'lucide-react';
import { ProfileAvatar } from '@/components/ui/ProfileAvatar';
import { useAvatar } from '@/context/AvatarContext';
import { getAvatarPreset } from '@/data/avatars';
import { EVENT_INFO } from '../../data/hackathonData';
import type { HackerApplication, TeamDetails } from '../../types/auth';

interface UserIdCardProps {
  application: HackerApplication;
  team: TeamDetails | null;
}

function buildQrCells(seedText: string): boolean[] {
  const size = 7;
  const cells: boolean[] = [];
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const isCornerMarker =
        (row < 2 && col < 2) || (row < 2 && col >= size - 2) || (row >= size - 2 && col < 2);
      if (isCornerMarker) {
        cells.push(true);
      } else {
        const bit = ((hash >> ((row * size + col) % 24)) ^ (row * 7 + col * 13)) & 1;
        cells.push(bit === 1);
      }
    }
  }
  return cells;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function UserIdCard({ application, team }: UserIdCardProps) {
  const { getUserAvatarId } = useAvatar();
  const avatarId = getUserAvatarId(application.email, application.name);
  const avatarPreset = getAvatarPreset(avatarId, application.email || application.name);
  const passCode = `HS-2026-${(application.rollNo || application.id.slice(-4)).toUpperCase()}`;
  const branchSec = [application.branch, application.section ? `Sec ${application.section}` : '']
    .filter(Boolean)
    .join(' · ');
  const qrCells = buildQrCells(`${passCode}-${application.email}`);

  const handleDownloadCard = () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="580" viewBox="0 0 420 580">
  <defs>
    <clipPath id="avatarClip">
      <circle cx="356" cy="158" r="32"/>
    </clipPath>
  </defs>
  <rect width="420" height="580" rx="20" fill="#0a0a0a" stroke="#333333" stroke-width="2"/>
  <rect x="170" y="18" width="80" height="10" rx="5" fill="#222222"/>
  <circle cx="52" cy="68" r="20" fill="#111111" stroke="#333333"/>
  <text x="52" y="73" fill="#ffffff" font-family="Arial, sans-serif" font-size="13" font-weight="bold" text-anchor="middle">HS</text>
  <text x="86" y="64" fill="#ffffff" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${escapeXml(EVENT_INFO.name)}</text>
  <text x="86" y="82" fill="#888888" font-family="Arial, sans-serif" font-size="11">OFFICIAL HACKER PASS</text>
  <line x1="28" y1="108" x2="392" y2="108" stroke="#222222"/>
  <text x="28" y="148" fill="#888888" font-family="Arial, sans-serif" font-size="11">PARTICIPANT</text>
  <text x="28" y="178" fill="#ffffff" font-family="Arial, sans-serif" font-size="24" font-weight="bold">${escapeXml(application.name)}</text>
  <g clip-path="url(#avatarClip)">
    <svg x="324" y="126" width="64" height="64" viewBox="0 0 64 64">${avatarPreset.svgInner}</svg>
  </g>
  <circle cx="356" cy="158" r="32" fill="none" stroke="#333333" stroke-width="2"/>
  <text x="28" y="218" fill="#888888" font-family="Arial, sans-serif" font-size="11">ROLL NO</text>
  <text x="28" y="240" fill="#ededed" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${escapeXml(application.rollNo || 'N/A')}</text>
  <text x="220" y="218" fill="#888888" font-family="Arial, sans-serif" font-size="11">BRANCH &amp; SEC</text>
  <text x="220" y="240" fill="#ededed" font-family="Arial, sans-serif" font-size="16" font-weight="bold">${escapeXml(branchSec || 'N/A')}</text>
  <text x="28" y="286" fill="#888888" font-family="Arial, sans-serif" font-size="11">TEAM</text>
  <text x="28" y="308" fill="#ffffff" font-family="Arial, sans-serif" font-size="15">${escapeXml(team ? `${team.teamName} (${team.teamCode})` : 'No team joined yet')}</text>
  <text x="28" y="352" fill="#888888" font-family="Arial, sans-serif" font-size="11">MOBILE</text>
  <text x="28" y="374" fill="#ffffff" font-family="Arial, sans-serif" font-size="14">${escapeXml(application.mobileNumber || 'N/A')}</text>
  <text x="28" y="416" fill="#888888" font-family="Arial, sans-serif" font-size="11">EMAIL</text>
  <text x="28" y="438" fill="#ffffff" font-family="Arial, sans-serif" font-size="14">${escapeXml(application.email)}</text>
  <line x1="28" y1="470" x2="392" y2="470" stroke="#222222"/>
  <text x="28" y="505" fill="#888888" font-family="Arial, sans-serif" font-size="11">PASS ID</text>
  <text x="28" y="528" fill="#ededed" font-family="monospace" font-size="16" font-weight="bold">${escapeXml(passCode)}</text>
  <text x="392" y="528" fill="#888888" font-family="Arial, sans-serif" font-size="12" text-anchor="end">STATUS: ${escapeXml(application.status.toUpperCase())}</text>
</svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${passCode}-id-card.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full flex-col rounded-xl border border-[#333] bg-[#0a0a0a] p-5 shadow-2xl">
      {/* Lanyard slot */}
      <div className="mx-auto mb-4 h-2.5 w-16 rounded-full border border-[#333] bg-[#161616]" />

      <div className="flex items-center justify-between gap-2 border-b border-[#222] pb-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#333] bg-[#121212] text-xs font-bold text-white">
            HS
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{EVENT_INFO.name}</p>
            <p className="text-[10px] uppercase tracking-wider text-[#888]">Official Hacker ID</p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#333] bg-[#121212] px-2 py-1 text-[10px] font-semibold uppercase text-[#ededed]">
          <ShieldCheck className="h-3 w-3" />
          {application.status}
        </span>
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-[#888]">Participant Name</p>
            <p className="mt-0.5 truncate text-lg font-bold text-white">{application.name}</p>
          </div>
          <ProfileAvatar email={application.email} name={application.name} size="lg" />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-lg border border-[#222] bg-[#121212] p-3">
            <p className="text-[10px] uppercase tracking-wider text-[#888]">Roll No</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-white">
              {application.rollNo || '—'}
            </p>
          </div>
          <div className="rounded-lg border border-[#222] bg-[#121212] p-3">
            <p className="text-[10px] uppercase tracking-wider text-[#888]">Branch &amp; Sec</p>
            <p className="mt-0.5 text-sm font-semibold text-white">{branchSec || '—'}</p>
          </div>
        </div>

        <div className="rounded-lg border border-[#222] bg-[#121212] p-3">
          <p className="text-[10px] uppercase tracking-wider text-[#888]">Team</p>
          {team ? (
            <p className="mt-0.5 text-sm font-semibold text-white">
              {team.teamName}{' '}
              <span className="font-mono text-xs text-[#888]">({team.teamCode})</span>
            </p>
          ) : (
            <p className="mt-0.5 text-sm font-medium text-[#888]">Not in a team yet</p>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#222] pt-3.5">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#888]">Pass ID</p>
          <p className="mt-0.5 font-mono text-sm font-bold text-[#ededed]">{passCode}</p>
          <button
            type="button"
            onClick={handleDownloadCard}
            className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[#ededed] px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-white cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Download ID Card
          </button>
        </div>

        {/* Deterministic QR Pass Matrix */}
        <div
          aria-label={`Pass QR code for ${passCode}`}
          className="grid grid-cols-7 gap-1 rounded-lg border border-[#333] bg-white p-2"
        >
          {qrCells.map((filled, idx) => (
            <span
              key={idx}
              className={`h-2 w-2 rounded-[1px] ${filled ? 'bg-black' : 'bg-white'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
