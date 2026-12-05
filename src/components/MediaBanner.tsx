import { useState } from 'react';
import {
  Camera,
  Code2,
  Cpu,
  Dumbbell,
  Lightbulb,
  Music,
  Sparkles,
  Users,
} from 'lucide-react';

interface MediaBannerProps {
  src?: string;
  alt: string;
  title: string;
  category?: string;
  accentGradient?: string;
  className?: string;
}

function CategoryGlyph({ category }: { category?: string }) {
  const cls = 'w-8 h-8 text-white/60';
  switch (category) {
    case 'Technology':
      return <Code2 className={cls} />;
    case 'Music':
      return <Music className={cls} />;
    case 'Photography':
      return <Camera className={cls} />;
    case 'Sports':
      return <Dumbbell className={cls} />;
    case 'Entrepreneurship':
      return <Lightbulb className={cls} />;
    case 'Robotics':
      return <Cpu className={cls} />;
    case 'Dance':
    case 'Cultural':
      return <Sparkles className={cls} />;
    default:
      return <Users className={cls} />;
  }
}

export function MediaBanner({
  src,
  alt,
  title,
  category,
  accentGradient = 'from-[#0b8a78]/45 via-[#044e3b]/50 to-[#011411]',
  className = 'h-44',
}: MediaBannerProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#061815] ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/85 via-[#0a0a0a]/25 to-transparent" />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${accentGradient} flex flex-col items-center justify-center p-5 ${className}`}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-25"
        viewBox="0 0 400 240"
        fill="none"
      >
        <circle cx="330" cy="40" r="95" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
        <circle cx="65" cy="200" r="75" stroke="rgba(251,207,232,0.28)" strokeWidth="1" />
        <path
          d="M0 165 Q 140 90 260 155 T 400 110"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
          fill="none"
        />
      </svg>
      <div className="relative z-10 flex flex-col items-center text-center gap-2">
        <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
          <CategoryGlyph category={category} />
        </div>
        <span className="font-display text-sm font-semibold text-white/90 tracking-tight">
          {title}
        </span>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/65 via-transparent to-transparent" />
    </div>
  );
}
