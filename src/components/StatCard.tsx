import React from 'react';

interface StatCardProps {
  label: string;
  value: number | string;
  detail: string;
  icon: React.ReactNode;
  accent?: 'teal' | 'pink' | 'blue' | 'emerald';
  onClick?: () => void;
}

export function StatCard({
  label,
  value,
  detail,
  icon,
  accent = 'teal',
  onClick,
}: StatCardProps) {
  const accentRing = {
    teal: 'text-[#2dd4bf] bg-[#0b8a78]/20 border-[#0b8a78]/35',
    pink: 'text-[#fbcfe8] bg-[#fbcfe8]/12 border-[#fbcfe8]/25',
    blue: 'text-[#7dd3fc] bg-[#0284c7]/20 border-[#38bdf8]/30',
    emerald: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30',
  }[accent];

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`cc-glass rounded-2xl p-5 text-left transition-all duration-200 ${
        onClick
          ? 'cursor-pointer hover:bg-white/[0.08] hover:border-white/20 focus-visible:ring-2 focus-visible:ring-[#0b8a78]'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-nav text-xs font-medium text-white/65">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-white tabular-nums">
            {value}
          </p>
        </div>
        <div
          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${accentRing}`}
        >
          {icon}
        </div>
      </div>
      <p className="mt-3 text-xs text-white/60 leading-relaxed">{detail}</p>
    </Tag>
  );
}
