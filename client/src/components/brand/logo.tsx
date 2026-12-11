import { useId } from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  compact?: boolean;
}

export function Logo({ className, compact = false }: LogoProps) {
  const gradientId = `stagepass-${useId().replace(/:/g, '')}`;

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="size-9 shrink-0 overflow-visible"
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="8"
            y1="8"
            x2="32"
            y2="34"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#fb7185" />
            <stop offset="0.48" stopColor="#e879f9" />
            <stop offset="1" stopColor="#fbbf24" />
          </linearGradient>
        </defs>

        <path
          d="M6.5 33.5V18.25C6.5 10.94 12.42 5 19.75 5h.5C27.58 5 33.5 10.94 33.5 18.25V33.5"
          stroke={`url(#${gradientId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M13.5 33.5V19.1a6.5 6.5 0 0 1 13 0v14.4"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <path
          d="M3.5 34h33"
          stroke="currentColor"
          strokeOpacity="0.34"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <path
          d="m20 11.25 1.35 3.9 3.9 1.35-3.9 1.35L20 21.75l-1.35-3.9-3.9-1.35 3.9-1.35L20 11.25Z"
          fill={`url(#${gradientId})`}
        />
        <circle cx="30.25" cy="10.5" r="1.35" fill="#fbbf24" />
      </svg>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="flex items-center gap-1.5 text-[8px] font-semibold tracking-[0.34em] text-primary/80 uppercase">
            <span className="h-px w-3 bg-primary/50" />
            Live access
          </span>
          <span className="mt-1.5 font-sans text-[13px] font-extrabold tracking-[0.14em] text-foreground uppercase">
            Stage<span className="px-0.5 text-primary">/</span>Pass
          </span>
        </span>
      )}
    </span>
  );
}
