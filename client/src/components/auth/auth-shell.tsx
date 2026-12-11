import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Quote, Sparkles, Star } from '@/components/brand/icons';
import { Logo } from '@/components/brand/logo';
import { AnimatedGradientText } from '@/components/ui/animated-gradient-text';
import { BorderBeam } from '@/components/ui/border-beam';
import { DotPattern } from '@/components/ui/dot-pattern';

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
      <div className="relative hidden overflow-hidden border-r border-white/8 bg-[#100b19] md:flex md:flex-col md:justify-between md:p-6 lg:p-8">
        <DotPattern className="text-white/12" width={24} height={24} cr={1} />
        <div className="absolute -top-32 -left-20 size-[30rem] rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="absolute right-0 bottom-0 size-[26rem] rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative z-10">
          <Link
            to="/"
            className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Logo />
          </Link>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex -space-x-2">
              {['A', 'M', 'R'].map((initial, index) => (
                <span
                  key={initial}
                  className="grid size-8 place-items-center rounded-full border-2 border-[#100b19] bg-gradient-to-br from-fuchsia-400 to-violet-600 text-[10px] font-bold text-white"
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
              <p className="mt-1 text-[11px] text-white/50">
                Loved by people who love a good night out.
              </p>
            </div>
          </div>

          <Quote className="mb-3 size-7 text-primary/70" />
          <p className="font-display text-2xl leading-[1.15] tracking-tight text-white lg:text-3xl">
            The best nights don’t happen by accident.{' '}
            <span className="text-white/45">They start with a ticket.</span>
          </p>

          <div className="relative mt-8 max-w-xs overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur-md">
            <BorderBeam size={70} duration={8} colorFrom="#e879f9" colorTo="#fbbf24" />
            <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.2em] text-white/45 uppercase">
              <span>Your next escape</span>
              <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-emerald-200">
                Live
              </span>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="font-display text-xl text-white">Orbit Live</p>
                <p className="mt-1 text-xs text-white/50">Saturday • 8:00 PM</p>
              </div>
              <div className="rounded-lg border border-dashed border-white/20 px-3 py-2 text-right">
                <p className="text-[9px] tracking-wider text-white/40 uppercase">Seat</p>
                <p className="font-mono text-sm font-bold text-white">A-12</p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/35">
          Concerts, conferences, sports, theatre — all in one place.
        </p>
      </div>

      <div className="relative flex flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Link to="/" className="lg:invisible">
            <Logo />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-sm">
            <div className="mb-7">
              <AnimatedGradientText
                speed={1.2}
                colorFrom="#e879f9"
                colorTo="#fbbf24"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] font-semibold tracking-wide"
              >
                <Sparkles className="size-3.5" />
                {eyebrow}
              </AnimatedGradientText>
              <h1 className="mt-3 font-display text-2xl leading-none tracking-tight text-foreground sm:text-3xl">
                {title}
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
            </div>

            {children}

            <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
