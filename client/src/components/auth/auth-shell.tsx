import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles, Star } from '@/components/brand/icons';
import { Logo } from '@/components/brand/logo';

interface AuthShellProps {
  eyebrow: string;
  title: ReactNode;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthShell({ eyebrow, title, description, children, footer }: AuthShellProps) {
  return (
    <div className="grid min-h-screen bg-background md:grid-cols-[0.9fr_1.1fr] lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden border-r border-white/12 bg-[#0f0a17] md:flex md:flex-col md:justify-between md:p-6 lg:p-8">
        <div className="pointer-events-none absolute top-0 right-0 size-28 border-b border-l border-white/10" />
        <div className="pointer-events-none absolute right-10 bottom-24 font-display text-[12rem] leading-none text-white/[0.025] select-none">
          01
        </div>

        <div className="relative z-10">
          <Link
            to="/"
            className="inline-flex outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Logo />
          </Link>
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="font-mono text-[9px] font-semibold tracking-[0.2em] text-primary uppercase">
            House note / 001
          </p>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex -space-x-1.5">
              {['A', 'M', 'R'].map((initial, index) => (
                <span
                  key={initial}
                  className="grid size-8 place-items-center border border-white/25 bg-white/[0.06] font-mono text-[10px] font-bold text-white"
                  style={{ zIndex: 3 - index }}
                >
                  {initial}
                </span>
              ))}
            </div>
            <div>
              <div className="flex items-center gap-0.5 text-amber-300">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="size-3 fill-current" />
                ))}
              </div>
              <p className="mt-1 font-mono text-[9px] tracking-[0.08em] text-white/45 uppercase">
                Loved by people who love a good night out
              </p>
            </div>
          </div>

          <p className="mt-7 font-display text-3xl leading-[1.02] tracking-tight text-white lg:text-4xl">
            The best nights don’t happen by accident.{' '}
            <span className="text-white/40">They start with a ticket.</span>
          </p>

          <div className="ticket-cut-sm relative mt-8 max-w-xs border border-paper bg-paper p-4 text-ink">
            <div className="flex items-center justify-between font-mono text-[9px] font-semibold tracking-[0.16em] uppercase">
              <span>Your next escape</span>
              <span className="bg-ink px-1.5 py-0.5 text-paper">Live</span>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="font-display text-2xl leading-none">Orbit Live</p>
                <p className="mt-1.5 font-mono text-[9px] tracking-[0.1em] text-ink/50 uppercase">
                  Saturday / 20:00
                </p>
              </div>
              <div className="border border-dashed border-ink/30 px-3 py-2 text-right">
                <p className="font-mono text-[8px] tracking-[0.14em] text-ink/45 uppercase">Seat</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-ink">A-12</p>
              </div>
            </div>
            <div className="mt-4 flex h-6 items-end gap-[2px] opacity-50" aria-hidden="true">
              {Array.from({ length: 28 }).map((_, index) => (
                <span
                  key={index}
                  className="bg-ink"
                  style={{
                    width: index % 4 === 0 ? 2 : 1,
                    height: `${50 + ((index * 19) % 50)}%`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <p className="relative z-10 font-mono text-[9px] tracking-[0.14em] text-white/30 uppercase">
          Concerts / Conferences / Sports / Theatre
        </p>
      </div>

      <div className="relative flex flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Link to="/" className="lg:invisible">
            <Logo />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-sm">
            <div className="mb-7 border-b border-white/12 pb-6">
              <span className="inline-flex items-center gap-1.5 border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-[9px] font-semibold tracking-[0.16em] uppercase">
                <Sparkles className="size-3.5" />
                {eyebrow}
              </span>
              <h1 className="mt-4 font-display text-3xl leading-[0.9] tracking-tight text-foreground sm:text-4xl">
                {title}
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
            </div>

            {children}

            <div className="mt-8 border-t border-white/12 pt-5 text-center text-sm text-muted-foreground">
              {footer}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
