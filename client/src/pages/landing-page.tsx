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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BlurFade } from '@/components/ui/blur-fade';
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

      <section className="relative overflow-hidden border-b border-white/12">
        <div className="pointer-events-none absolute inset-y-0 left-[52%] hidden w-px bg-white/10 lg:block" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 md:grid-cols-[1.06fr_0.94fr] lg:gap-16 lg:px-8 lg:py-20">
          <div>
            <BlurFade>
              <div className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-3 py-1.5">
                <Sparkles className="size-3 text-primary" />
                <span className="font-mono text-[9px] font-semibold tracking-[0.2em] uppercase">
                  Season 2026 / Now boarding
                </span>
              </div>
            </BlurFade>

            <BlurFade delay={0.06}>
              <h1 className="mt-6 max-w-2xl font-display text-[clamp(3rem,6vw,5.4rem)] leading-[0.84] tracking-[-0.045em] text-foreground">
                Your next
                <br />
                great night
                <br />
                <span className="text-primary italic">starts here.</span>
              </h1>
            </BlurFade>

            <BlurFade delay={0.12}>
              <p className="mt-5 max-w-xl text-sm leading-6 text-muted-foreground">
                StagePass brings concerts, conferences, sports, and theatre into one clean booking
                desk. Find the room, claim the seats, keep the night.
              </p>
            </BlurFade>

            <BlurFade delay={0.18}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  className="h-12 px-6 font-mono text-[10px] tracking-[0.16em] uppercase"
                >
                  <Link to={primaryTo}>
                    Find your night
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                {!isAuthenticated && (
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 px-6 font-mono text-[10px] tracking-[0.16em] uppercase"
                  >
                    <Link to="/login">I have an account</Link>
                  </Button>
                )}
              </div>
            </BlurFade>

            <BlurFade delay={0.24}>
              <div className="mt-10 grid max-w-lg grid-cols-3 border-y border-white/12">
                {[
                  ['Curated', 'Live events'],
                  ['Seconds', 'To book'],
                  ['Zero', 'Queue drama'],
                ].map(([value, label], index) => (
                  <div
                    key={label}
                    className={index > 0 ? 'border-l border-white/12 px-4 py-3' : 'px-0 py-3 pr-4'}
                  >
                    <p className="font-display text-2xl leading-none text-foreground">{value}</p>
                    <p className="mt-1.5 font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </BlurFade>
          </div>

          <BlurFade delay={0.18} className="relative mx-auto w-full max-w-md lg:mx-0">
            <div className="pointer-events-none absolute -top-5 -left-5 hidden size-28 border-t border-l border-primary/50 lg:block" />

            <div className="hard-shadow ticket-cut-sm relative rotate-[1.5deg] border border-paper bg-paper p-px transition-transform duration-500 hover:rotate-0">
              <div className="ticket-cut-sm bg-paper p-2 text-ink">
                <div className="relative overflow-hidden border border-ink/20 bg-[#180f24] p-5 text-white">
                  <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
                  <div className="flex items-center justify-between">
                    <Badge className="border-fuchsia-300/25 bg-fuchsia-400/10 text-fuchsia-100">
                      Concert
                    </Badge>
                    <span className="font-mono text-[10px] tracking-[0.2em] text-white/55">
                      SP-2048
                    </span>
                  </div>

                  <div className="mt-12">
                    <p className="font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
                      Sat 21 Dec / 20:00
                    </p>
                    <h2 className="mt-2 font-display text-4xl leading-[0.88] text-white">
                      Midnight
                      <br />
                      Frequencies
                    </h2>
                    <p className="mt-4 flex items-center gap-1.5 text-xs text-white/60">
                      <MapPin className="size-3.5" />
                      The Dome, Mumbai
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-3 font-mono text-[9px] tracking-[0.14em] text-white/50 uppercase">
                    <span>Doors 19:00</span>
                    <span>GA / Standing</span>
                  </div>
                </div>

                <div className="relative flex items-center gap-3 px-3">
                  <span className="absolute -left-5 size-6 rounded-full bg-background" />
                  <span className="h-px flex-1 border-t border-dashed border-ink/30" />
                  <Ticket className="size-4 text-primary" />
                  <span className="h-px flex-1 border-t border-dashed border-ink/30" />
                  <span className="absolute -right-5 size-6 rounded-full bg-background" />
                </div>

                <div className="px-4 pt-2 pb-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="font-mono text-[9px] tracking-[0.18em] text-ink/50 uppercase">
                        Admits
                      </p>
                      <p className="mt-0.5 font-display text-2xl leading-none">2 guests</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[9px] tracking-[0.18em] text-ink/50 uppercase">
                        Total
                      </p>
                      <p className="mt-0.5 font-display text-2xl leading-none">₹3,000</p>
                    </div>
                  </div>

                  <div className="mt-5 flex h-9 items-end gap-[3px] opacity-60" aria-hidden="true">
                    {Array.from({ length: 42 }).map((_, index) => (
                      <span
                        key={index}
                        className="bg-ink"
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

            <div className="ticket-cut-sm absolute -bottom-6 -left-4 flex items-center gap-2.5 border border-paper bg-paper px-4 py-3 text-ink shadow-xl shadow-black/30 sm:-left-8">
              <span className="relative grid size-8 place-items-center text-emerald-700">
                <Check className="size-5" />
              </span>
              <div>
                <p className="font-mono text-[9px] font-semibold tracking-[0.14em] uppercase">
                  Seats secured
                </p>
                <p className="mt-0.5 text-[10px] text-ink/55">Confirmation in a blink</p>
              </div>
            </div>

            <div className="absolute -top-5 -right-3 hidden items-center gap-2 border border-white/20 bg-background px-3 py-2 sm:flex">
              <Star className="size-3.5 fill-amber-300 text-amber-300" />
              <span className="font-mono text-[9px] tracking-[0.12em] text-white/75 uppercase">
                Front-row energy
              </span>
            </div>
          </BlurFade>
        </div>
      </section>

      <div className="border-b border-white/12 bg-white/[0.02] py-4">
        <Marquee pauseOnHover className="[--duration:38s] [--gap:3rem]">
          {marqueeItems.map((item) => (
            <span
              key={item}
              className="flex items-center gap-3 font-mono text-[10px] font-semibold tracking-[0.18em] text-white/45 uppercase"
            >
              <span className="text-primary/70">+</span>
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
          <div className="grid gap-5 border-b border-white/12 pb-6 md:grid-cols-[0.8fr_1.2fr] md:items-end">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-primary uppercase">
                01 / Why StagePass
              </p>
              <h2 className="mt-4 font-display text-3xl leading-[0.9] tracking-tight sm:text-4xl">
                Built for the way you <span className="text-primary italic">go out.</span>
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-6 text-muted-foreground md:justify-self-end">
              Less time wrestling with tabs. More time deciding what to wear. Every detail is
              designed to get you from “maybe” to “we’re going.”
            </p>
          </div>
        </BlurFade>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {features.map((feature, index) => (
            <BlurFade key={feature.title} delay={index * 0.06} inView>
              <div className="group relative h-full border border-white/12 bg-[#0f0a17] p-5 transition-colors hover:border-primary/50">
                <div className="flex items-start justify-between gap-4">
                  <span className="grid size-9 place-items-center border border-white/15 text-primary">
                    <feature.icon className="size-4" strokeWidth={1.4} />
                  </span>
                  <span className="font-display text-3xl leading-none text-white/15">
                    0{index + 1}
                  </span>
                </div>
                <div className="stage-rule my-6 h-px" />
                <h3 className="font-display text-2xl leading-none">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {feature.description}
                </p>
                <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.16em] text-primary/70 uppercase opacity-0 transition-opacity group-hover:opacity-100">
                  Built in <ArrowRight className="size-3.5" />
                </span>
              </div>
            </BlurFade>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="border border-white/12 bg-[#0f0a17] p-6 sm:p-8 lg:p-10">
          <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-center lg:gap-12">
            <BlurFade inView>
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-primary uppercase">
                  02 / How it works
                </p>
                <h2 className="mt-4 font-display text-3xl leading-[0.9] tracking-tight sm:text-4xl">
                  Three steps to a <span className="text-primary italic">better night.</span>
                </h2>
                <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
                  No accounts to juggle. No hidden checkout maze. Just a clean path from discovery
                  to doors open.
                </p>
                <Button
                  asChild
                  className="mt-7 h-11 px-5 font-mono text-[10px] tracking-[0.14em] uppercase"
                >
                  <Link to={primaryTo}>
                    Start exploring
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </BlurFade>

            <div className="divide-y divide-white/10 border border-white/12">
              {steps.map((step, index) => (
                <BlurFade key={step.title} delay={index * 0.07} inView>
                  <div className="grid grid-cols-[3.5rem_1fr] gap-4 p-4 sm:p-5">
                    <div className="border-r border-white/10 pr-4 font-display text-3xl leading-none text-primary/70">
                      0{index + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <step.icon className="size-4 text-primary" strokeWidth={1.4} />
                        <h3 className="font-heading font-semibold">{step.title}</h3>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </BlurFade>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="ticket-cut relative overflow-hidden border border-paper bg-paper p-6 text-ink sm:p-10">
            <div className="absolute inset-y-0 right-0 hidden w-28 border-l border-dashed border-ink/25 sm:block">
              <p className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 font-mono text-[10px] font-bold tracking-[0.3em] whitespace-nowrap uppercase opacity-40">
                StagePass / Admit one
              </p>
            </div>
            <div className="relative max-w-2xl">
              <span className="inline-flex items-center gap-1.5 border border-ink/30 px-3 py-1 font-mono text-[9px] tracking-[0.14em] uppercase">
                <CreditCard className="size-3.5" />
                Your next plan is one click away
              </span>
              <h2 className="mt-5 font-display text-4xl leading-[0.86] tracking-tight sm:text-5xl">
                Go make a night <span className="italic">of it.</span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-6 text-ink/65">
                Join StagePass and get first pick of the events everyone will be talking about
                tomorrow.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  className="h-11 border-ink bg-ink px-5 font-mono text-[10px] tracking-[0.14em] text-paper uppercase hover:bg-ink/85 hover:text-paper"
                >
                  <Link to={primaryTo}>
                    {isAuthenticated ? 'Browse events' : 'Create your account'}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                {!isAuthenticated && (
                  <Button
                    asChild
                    variant="outline"
                    className="h-11 border-ink/30 bg-transparent px-5 font-mono text-[10px] tracking-[0.14em] text-ink uppercase hover:border-ink hover:bg-ink/5 hover:text-ink"
                  >
                    <Link to="/login">Sign in</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </BlurFade>
      </section>

      <footer className="border-t border-white/12">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-xs leading-5 text-muted-foreground">
              A calmer way to book the nights you’ll remember. Built for stages, screens, and
              stadiums.
            </p>
          </div>
          <div className="flex items-center gap-6 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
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
