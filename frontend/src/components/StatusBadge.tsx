interface StatusBadgeProps {
  status: string;
}

const STATUS_STYLES: Record<string, string> = {
  Open: 'bg-[#2DD4BF]/15 text-[#2DD4BF] border-[#2DD4BF]/30',
  Approved: 'bg-[#2DD4BF]/15 text-[#2DD4BF] border-[#2DD4BF]/30',
  Verified: 'bg-[#2DD4BF]/15 text-[#2DD4BF] border-[#2DD4BF]/30',
  Selected: 'bg-[#2DD4BF]/20 text-[#2DD4BF] border-[#2DD4BF]/40',
  Resolved: 'bg-[#2DD4BF]/15 text-[#2DD4BF] border-[#2DD4BF]/30',
  Shortlisted: 'bg-[#A78BFA]/20 text-[#A78BFA] border-[#A78BFA]/40',
  'Under Review': 'bg-[#0b4f8a]/40 text-sky-200 border-sky-400/30',
  'In Review': 'bg-[#0b4f8a]/40 text-sky-200 border-sky-400/30',
  Pending: 'bg-[#fbcfe8]/15 text-[#fbcfe8] border-[#fbcfe8]/30',
  Closed: 'bg-white/10 text-white/70 border-white/20',
  Filled: 'bg-amber-400/15 text-amber-200 border-amber-400/30',
  Withdrawn: 'bg-white/10 text-white/50 border-white/15',
  Dismissed: 'bg-white/10 text-white/50 border-white/15',
  Rejected: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const cls = STATUS_STYLES[status] || 'bg-white/10 text-white/80 border-white/20';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}`}
    >
      {status}
    </span>
  );
}
