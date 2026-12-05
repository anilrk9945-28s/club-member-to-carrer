import { useEffect, useState } from 'react';

interface AtmosphericBackgroundProps {
  intensity?: 'hero' | 'subtle';
}

export function AtmosphericBackground({ intensity = 'subtle' }: AtmosphericBackgroundProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 16;
      const ny = (e.clientY / window.innerHeight - 0.5) * 12;
      setOffset({ x: nx, y: ny });
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  const opacityClass = intensity === 'hero' ? 'opacity-100' : 'opacity-55';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 overflow-hidden z-0 ${opacityClass}`}
    >
      {/* Translucent floating ambient orbs / bubbles */}
      <div
        className="absolute -top-24 left-[8%] w-72 h-72 rounded-full animate-float-slow"
        style={{
          background:
            'radial-gradient(circle at 35% 35%, rgba(11, 138, 120, 0.24), rgba(4, 78, 59, 0.04) 70%, transparent)',
          transform: `translate3d(${offset.x * 0.6}px, ${offset.y * 0.6}px, 0)`,
        }}
      />
      <div
        className="absolute top-[22%] right-[6%] w-80 h-80 rounded-full animate-float-gentle"
        style={{
          background:
            'radial-gradient(circle at 35% 35%, rgba(251, 207, 232, 0.14), rgba(11, 138, 120, 0.05) 68%, transparent)',
          transform: `translate3d(${offset.x * -0.5}px, ${offset.y * -0.4}px, 0)`,
        }}
      />
      <div
        className="absolute bottom-[8%] left-[20%] w-64 h-64 rounded-full animate-float-slow"
        style={{
          background:
            'radial-gradient(circle at 40% 40%, rgba(2, 132, 199, 0.14), transparent 70%)',
          transform: `translate3d(${offset.x * 0.4}px, ${offset.y * -0.5}px, 0)`,
        }}
      />

      {/* Crisp translucent glass bubble rings */}
      <div
        className="hidden md:block absolute top-[14%] left-[44%] w-16 h-16 rounded-full border border-white/10 bg-white/[0.02] animate-float-gentle"
        style={{
          transform: `translate3d(${offset.x * 0.9}px, ${offset.y * 0.8}px, 0)`,
        }}
      />
      <div
        className="hidden md:block absolute top-[62%] right-[14%] w-11 h-11 rounded-full border border-[#fbcfe8]/20 bg-[#fbcfe8]/[0.03] animate-float-slow"
        style={{
          transform: `translate3d(${offset.x * -0.8}px, ${offset.y * 0.7}px, 0)`,
        }}
      />

      {/* Lightweight botanical / abstract leaf SVGs inspired by Soda aesthetic */}
      <svg
        className="hidden lg:block absolute top-[18%] left-[4%] w-28 h-28 text-[#0b8a78]/20 animate-float-gentle"
        viewBox="0 0 120 120"
        fill="none"
        style={{
          transform: `translate3d(${offset.x * 0.7}px, ${offset.y * 0.5}px, 0)`,
        }}
      >
        <path
          d="M24 96C26 52 54 24 98 22C96 66 68 94 24 96Z"
          fill="currentColor"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.2"
        />
        <path
          d="M24 96C48 72 72 48 98 22"
          stroke="rgba(251,207,232,0.22)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      <svg
        className="hidden lg:block absolute bottom-[16%] right-[5%] w-32 h-32 text-[#044e3b]/30 animate-float-slow"
        viewBox="0 0 140 140"
        fill="none"
        style={{
          transform: `translate3d(${offset.x * -0.6}px, ${offset.y * -0.6}px, 0)`,
        }}
      >
        <path
          d="M112 28C110 74 78 106 32 108C34 62 66 30 112 28Z"
          fill="currentColor"
          stroke="rgba(11,138,120,0.25)"
          strokeWidth="1.2"
        />
        <path
          d="M112 28C86 54 58 82 32 108"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
