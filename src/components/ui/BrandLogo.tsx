import React, { useId } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  title?: string;
  subtitle?: string;
  hideWordmarkOnMobile?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-9 w-9',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-16 w-16',
};

export function BrandLogoMark({
  size = 'md',
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const shieldBgId = `ca-bg-${uid}`;
  const goldRimId = `ca-gold-${uid}`;
  const slashId = `ca-slash-${uid}`;
  const bracketId = `ca-brk-${uid}`;
  const glowId = `ca-glow-${uid}`;

  return (
    <span
      className={`group relative inline-flex shrink-0 items-center justify-center transition-transform duration-300 hover:scale-105 ${SIZE_MAP[size]} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full drop-shadow-[0_4px_14px_rgba(245,158,11,0.28)]"
      >
        <defs>
          <linearGradient id={shieldBgId} x1="8" y1="6" x2="56" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1B2640" />
            <stop offset="55%" stopColor="#0E1526" />
            <stop offset="100%" stopColor="#070B14" />
          </linearGradient>

          <linearGradient id={goldRimId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="35%" stopColor="#F59E0B" />
            <stop offset="72%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#FDE047" />
          </linearGradient>

          <linearGradient id={slashId} x1="38" y1="16" x2="26" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="45%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>

          <linearGradient id={bracketId} x1="12" y1="20" x2="52" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>

          <radialGradient id={glowId} cx="50%" cy="22%" r="55%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Architectural Hex-Shield Crest */}
        <path
          d="M32 3.5L55.5 14.5C57.3 15.35 58.5 17.15 58.5 19.15V37.2C58.5 46.7 48.1 55.1 33.6 60.2C32.55 60.57 31.45 60.57 30.4 60.2C15.9 55.1 5.5 46.7 5.5 37.2V19.15C5.5 17.15 6.7 15.35 8.5 14.5L32 3.5Z"
          fill={`url(#${shieldBgId})`}
          stroke={`url(#${goldRimId})`}
          strokeWidth="2.4"
        />

        {/* Ambient Sinai Horizon Glow */}
        <path
          d="M32 5.5L54 15.8C55.4 16.45 56.3 17.85 56.3 19.4V36.8C56.3 45.2 46.8 52.8 33.1 57.7C32.4 57.95 31.6 57.95 30.9 57.7C17.2 52.8 7.7 45.2 7.7 36.8V19.4C7.7 17.85 8.6 16.45 10 15.8L32 5.5Z"
          fill={`url(#${glowId})`}
        />

        {/* Inner Architectural Bevel Frame */}
        <path
          d="M32 7.8L52.2 17.2C53.2 17.7 53.8 18.7 53.8 19.8V36.2C53.8 43.4 45.4 50.1 32.8 54.7C32.3 54.9 31.7 54.9 31.2 54.7C18.6 50.1 10.2 43.4 10.2 36.2V19.8C10.2 18.7 10.8 17.7 11.8 17.2L32 7.8Z"
          stroke="#F59E0B"
          strokeOpacity="0.28"
          strokeWidth="1"
        />

        {/* North Sinai Apex Diamond Star */}
        <path
          d="M32 10.4L34.1 13.7L37.4 15.2L34.1 16.7L32 20L29.9 16.7L26.6 15.2L29.9 13.7L32 10.4Z"
          fill="#FEF08A"
        />

        {/* Left Sculpted Code Chevron (<) */}
        <path
          d="M24.2 23.2L14.8 32.2L24.2 41.2"
          stroke={`url(#${bracketId})`}
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Left Subtle Sinai Peak Echo */}
        <path
          d="M24.2 28.4L20.1 32.2L24.2 36"
          stroke="#F59E0B"
          strokeOpacity="0.65"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Right Sculpted Code Chevron (>) */}
        <path
          d="M39.8 23.2L49.2 32.2L39.8 41.2"
          stroke={`url(#${bracketId})`}
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Right Subtle Sinai Peak Echo */}
        <path
          d="M39.8 28.4L43.9 32.2L39.8 36"
          stroke="#F59E0B"
          strokeOpacity="0.65"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Central Golden Execution Blade (/) */}
        <path
          d="M35.4 20.6L28.6 43.8"
          stroke={`url(#${slashId})`}
          strokeWidth="3.8"
          strokeLinecap="round"
        />

        {/* Base Circuit Pulse Accent */}
        <path
          d="M23.5 48.2H27.8M36.2 48.2H40.5"
          stroke="#F59E0B"
          strokeOpacity="0.45"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="32" cy="48.2" r="2.4" fill="#34D399" />
        <circle cx="32" cy="48.2" r="4.8" fill="#10B981" fillOpacity="0.22" />
      </svg>
    </span>
  );
}

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  title = 'أكاديمية كود عريش',
  subtitle = 'كلية الحاسبات والمعلومات · جامعة العريش',
  hideWordmarkOnMobile = false,
  className = '',
}: BrandLogoProps) {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <BrandLogoMark size={size} />
      {showWordmark && (
        <div className={hideWordmarkOnMobile ? 'hidden sm:block' : ''}>
          <div className="flex items-center gap-1.5 text-sm font-extrabold leading-tight tracking-tight sm:text-base">
            <span className="text-[var(--ink-primary)]">{title}</span>
          </div>
          {subtitle && (
            <div className="text-[11px] font-medium text-[var(--ink-muted)]">{subtitle}</div>
          )}
        </div>
      )}
    </div>
  );
}
