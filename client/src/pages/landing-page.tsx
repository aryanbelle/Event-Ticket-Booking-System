import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Check,
  CreditCard,
  MapPin,
  Music2,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  Zap,
} from '@/components/brand/icons';
import { Logo } from '@/components/brand/logo';
import { PublicHeader } from '@/components/layout/public-header';
import { AnimatedGradientText } from '@/components/ui/animated-gradient-text';
import { Badge } from '@/components/ui/badge';
import { BorderBeam } from '@/components/ui/border-beam';
import { Button } from '@/components/ui/button';
import { BlurFade } from '@/components/ui/blur-fade';
import { DotPattern } from '@/components/ui/dot-pattern';
import { Marquee } from '@/components/ui/marquee';
import { useAuth } from '@/providers/auth-provider';

const marqueeItems = [
  'Concerts',
  'Conferences',
  'Sports',
  'Theatre',
  'Live music',
  'Big stages',
  'Front-row energy',
  'Weekend plans',
];

const features = [
  {
    icon: Search,
    title: 'Find the feeling',
    description:
      'Search by name, venue, category, date, or budget. The right night is always a few keystrokes away.',
  },
  {
    icon: Zap,
    title: 'Book in seconds',
    description:
      'Pick your seats, confirm, and get back to the anticipation. No queues, no clunky checkout.',
  },
  {
    icon: ShieldCheck,
    title: 'Plans change. You can too.',
    description:
      'Cancel before the event starts and your seats go straight back into the pool. No drama.',
  },
];

const steps = [
  {
    icon: CalendarCheck,
    title: 'Find your night',
    description: 'Browse handpicked upcoming events across the city.',
  },
  {
    icon: Ticket,
    title: 'Claim your seats',
    description: 'Choose how many tickets you need and confirm in one click.',
  },
  {
    icon: Music2,
    title: 'Show up & feel it',
    description: 'Your tickets live in your account. Just bring the energy.',
  },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const primaryTo = isAuthenticated ? '/events' : '/register';

  return (
    <div className="min-h-screen overflow-x-hidden">
      <PublicHeader />

      <section className="relative overflow-hidden">
        <DotPattern className="text-white/[0.09]" width={26} height={26} cr={1} />
        <div className="pointer-events-none absolute -top-40 left-[8%] size-[34rem] rounded-full bg-fuchsia-500/20 blur-[120px]" />
        <div className="pointer-events-none absolute top-20 right-[4%] size-[28rem] rounded-full bg-amber-400/10 blur-[120px]" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pt-10 pb-14 sm:px-6 md:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:pt-16 lg:pb-20">
          <div>
            <BlurFade>
              <AnimatedGradientText
                speed={1.1}
                colorFrom="#e879f9"
                colorTo="#fbbf24"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-sm"
              >
                <Sparkles className="size-3.5" />
                Now booking unforgettable nights
              </AnimatedGradientText>
            </BlurFade>

            <BlurFade delay={0.06}>
              <h1 className="mt-4 max-w-2xl font-display text-[clamp(2.4rem,4.5vw,3.8rem)] leading-[0.96] tracking-[-0.03em] text-foreground">
                Your next great <span className="text-primary italic">story</span> starts with a
                ticket.
              </h1>
            </BlurFade>

            <BlurFade delay={0.12}>
              <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
                StagePass brings concerts, conferences, sports, and theatre into one beautifully
                simple place. Find your people, pick your seats, and make the night count.
              </p>
            </BlurFade>

            <BlurFade delay={0.18}>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  className="h-11 rounded-full px-5 text-sm font-semibold shadow-xl shadow-violet-500/20"
                >
                  <Link to={primaryTo}>
                    Explore events
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                {!isAuthenticated && (
                  <Button
                    asChild
                    variant="outline"
                    className="h-11 rounded-full border-white/12 bg-white/[0.025] px-5 text-sm"
                  >
                    <Link to="/login">I already have an account</Link>
                  </Button>
                )}
              </div>
            </BlurFade>

            <BlurFade delay={0.24}>
              <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-white/8 pt-5">
                {[
                  ['Upcoming', 'Curated events'],
                  ['Seconds', 'To book'],
                  ['Zero', 'Queue drama'],
                ].map(([value, label]) => (
                  <div key={label}>
                    <p className="font-display text-xl text-foreground">{value}</p>
                    <p className="mt-1 text-[11px] tracking-wide text-muted-foreground uppercase">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </BlurFade>
          </div>

          <BlurFade delay={0.18} className="relative mx-auto w-full max-w-sm lg:mx-0">
            <div className="absolute inset-8 rounded-full bg-primary/20 blur-3xl" />
            <div className="relative rotate-2 rounded-[2rem] border border-white/12 bg-gradient-to-br from-white/[0.09] to-white/[0.025] p-2 shadow-2xl shadow-black/60 backdrop-blur-xl transition-transform duration-500 hover:rotate-0">
              <BorderBeam size={140} duration={9} colorFrom="#e879f9" colorTo="#fbbf24" />
              <div className="overflow-hidden rounded-[1.55rem] bg-[#140d20]">
                <div className="relative overflow-hidden bg-gradient-to-br from-fuchsia-500 via-purple-700 to-indigo-950 p-5 pb-6">
                  <DotPattern className="text-white/20" width={22} height={22} />
                  <div className="relative flex items-center justify-between">
                    <Badge className="border-fuchsia-300/20 bg-fuchsia-400/15 text-fuchsia-100">
                      Concert
                    </Badge>
                    <span className="font-mono text-[10px] tracking-[0.2em] text-white/55">
                      SP-2048
                    </span>
                  </div>
                  <div className="relative mt-9">
                    <p className="text-[10px] font-semibold tracking-[0.24em] text-white/50 uppercase">
                      Saturday, 21 Dec • 8:00 PM
                    </p>
                    <h2 className="mt-2 font-display text-3xl leading-none text-white">
                      Midnight
                      <br />
                      Frequencies
                    </h2>
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-white/60">
                      <MapPin className="size-3.5" />
                      The Dome, Mumbai
                    </p>
                  </div>
                </div>

                <div className="relative flex items-center gap-3 px-5">
                  <span className="absolute -left-3 size-6 rounded-full bg-[#0e0916]" />
                  <span className="h-px flex-1 border-t border-dashed border-white/15" />
                  <Ticket className="size-4 text-primary" />
                  <span className="h-px flex-1 border-t border-dashed border-white/15" />
                  <span className="absolute -right-3 size-6 rounded-full bg-[#0e0916]" />
                </div>

                <div className="p-5">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-[10px] tracking-[0.18em] text-white/40 uppercase">
                        Admits
                      </p>
                      <p className="mt-0.5 text-lg font-semibold text-white">2 guests</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] tracking-[0.18em] text-white/40 uppercase">Total</p>
                      <p className="mt-0.5 text-lg font-semibold text-white">₹3,000</p>
                    </div>
                  </div>
                  <div className="mt-5 flex h-9 items-end gap-[3px] opacity-45" aria-hidden="true">
                    {Array.from({ length: 42 }).map((_, index) => (
                      <span
                        key={index}
                        className="bg-white"
                        style={{
                          width: index % 4 === 0 ? 3 : 1,
                          height: `${60 + ((index * 17) % 40)}%`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-4 flex items-center gap-2.5 rounded-2xl border border-white/12 bg-[#160f22]/90 px-4 py-3 shadow-xl shadow-black/40 backdrop-blur-xl sm:-left-8">
              <span className="relative grid size-8 place-items-center text-emerald-300">
                <svg viewBox="0 0 32 32" fill="none" className="absolute inset-0 size-full">
                  <path
                    d="M16 2v5M16 25v5M2 16h5M25 16h5M6 6l3.5 3.5M26 6l-3.5 3.5M6 26l3.5-3.5M26 26l-3.5-3.5"
                    stroke="currentColor"
                    strokeOpacity=".35"
                  />
                </svg>
                <Check className="relative size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-white">Seats secured</p>
                <p className="text-[10px] text-white/45">Confirmation in a blink</p>
              </div>
            </div>

            <div className="absolute -top-5 -right-3 hidden items-center gap-2 rounded-full border border-white/12 bg-[#160f22]/90 px-3 py-2 shadow-xl shadow-black/40 backdrop-blur-xl sm:flex">
              <Star className="size-3.5 fill-amber-300 text-amber-300" />
              <span className="text-[11px] font-medium text-white/80">Front-row energy</span>
            </div>
          </BlurFade>
        </div>
      </section>

      <div className="border-y border-white/8 bg-white/[0.02] py-4">
        <Marquee pauseOnHover className="[--duration:38s] [--gap:3rem]">
          {marqueeItems.map((item) => (
            <span
              key={item}
              className="flex items-center gap-3 text-sm font-medium tracking-wide text-white/45"
            >
              <Star className="size-3.5 fill-primary/50 text-primary/50" />
              {item}
            </span>
          ))}
        </Marquee>
      </div>

      <section
        id="features"
        className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <BlurFade inView>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-primary uppercase">
              Why StagePass
            </p>
            <h2 className="mt-4 font-display text-2xl leading-none tracking-tight sm:text-3xl">
              Built for the way you <span className="text-primary italic">go out.</span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
              Less time wrestling with tabs. More time deciding what to wear. Every detail is
              designed to get you from “maybe” to “we’re going.”
            </p>
          </div>
        </BlurFade>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {features.map((feature, index) => (
            <BlurFade key={feature.title} delay={index * 0.06} inView>
              <div className="group relative h-full overflow-hidden rounded-2xl border border-white/8 bg-white/[0.025] p-5 transition-colors hover:border-white/16 hover:bg-white/[0.04]">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <feature.icon className="size-6 text-primary" strokeWidth={1.4} />
                  <span className="font-mono text-[10px] tracking-[0.28em] text-white/20">
                    0{index + 1}
                  </span>
                </div>
                <div className="mb-5 h-px bg-gradient-to-r from-primary/40 via-white/10 to-transparent" />
                <h3 className="font-heading text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {feature.description}
                </p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  Built in <ArrowRight className="size-3.5" />
                </span>
              </div>
            </BlurFade>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/8 bg-gradient-to-br from-white/[0.04] to-transparent p-6 sm:p-8 lg:p-10">
          <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-center lg:gap-12">
            <BlurFade inView>
              <div>
                <p className="text-xs font-semibold tracking-[0.22em] text-primary uppercase">
                  How it works
                </p>
                <h2 className="mt-4 font-display text-2xl leading-none tracking-tight sm:text-3xl">
                  Three steps to a <span className="text-primary italic">better night.</span>
                </h2>
                <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
                  No accounts to juggle. No hidden checkout maze. Just a clean path from discovery
                  to doors open.
                </p>
                <Button asChild className="mt-7 h-11 rounded-full px-5">
                  <Link to={primaryTo}>
                    Start exploring
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </BlurFade>

            <div className="space-y-3">
              {steps.map((step, index) => (
                <BlurFade key={step.title} delay={index * 0.07} inView>
                  <div className="rounded-2xl border border-white/8 bg-background/40 p-4 sm:p-5">
                    <div className="flex items-center gap-2.5">
                      <step.icon className="size-4 text-primary" strokeWidth={1.4} />
                      <span className="font-mono text-[10px] tracking-widest text-primary/70">
                        0{index + 1}
                      </span>
                      <h3 className="font-heading font-semibold">{step.title}</h3>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </BlurFade>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-fuchsia-500/20 via-violet-600/10 to-amber-400/10 p-6 text-center sm:p-10">
            <DotPattern className="text-white/10" width={22} height={22} cr={1} />
            <BorderBeam size={160} duration={11} colorFrom="#e879f9" colorTo="#fbbf24" />
            <div className="relative mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs text-white/70">
                <CreditCard className="size-3.5" />
                Your next plan is one click away
              </span>
              <h2 className="mt-4 font-display text-2xl leading-none tracking-tight sm:text-4xl">
                Go make a night <span className="text-primary italic">of it.</span>
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-muted-foreground">
                Join StagePass and get first pick of the events everyone will be talking about
                tomorrow.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button asChild className="h-11 rounded-full px-5">
                  <Link to={primaryTo}>
                    {isAuthenticated ? 'Browse events' : 'Create your account'}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                {!isAuthenticated && (
                  <Button
                    asChild
                    variant="outline"
                    className="h-11 rounded-full border-white/12 bg-white/[0.025] px-5"
                  >
                    <Link to="/login">Sign in</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </BlurFade>
      </section>

      <footer className="border-t border-white/8">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-xs leading-5 text-muted-foreground">
              A calmer way to book the nights you’ll remember. Built for stages, screens, and
              stadiums.
            </p>
          </div>
          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <a href="#features" className="transition-colors hover:text-foreground">
              Why StagePass
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <Link to="/login" className="transition-colors hover:text-foreground">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
