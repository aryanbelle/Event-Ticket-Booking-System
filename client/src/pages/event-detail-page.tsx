import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  MapPin,
  Share2,
  Ticket,
  Users,
} from '@/components/brand/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { BlurFade } from '@/components/ui/blur-fade';
import { toast } from 'sonner';
import { EventCard } from '@/components/event/event-card';
import { EventCover } from '@/components/event/event-cover';
import { BookingDialog } from '@/components/event/booking-dialog';
import { ErrorState } from '@/components/common/error-state';
import { getErrorMessage, getEvent, getEvents } from '@/lib/api';
import { categoryMeta } from '@/lib/categories';
import {
  formatEventDate,
  formatEventTime,
  formatFullDateTime,
  formatPrice,
  isUpcoming,
} from '@/lib/format';
import { cn } from '@/lib/utils';

function EventDetailSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-10 w-32 bg-white/[0.06]" />
      <Skeleton className="h-72 w-full bg-white/[0.06] sm:h-96" />
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <Skeleton className="h-5 w-28 bg-white/[0.06]" />
          <Skeleton className="h-16 w-4/5 bg-white/[0.06]" />
          <Skeleton className="h-4 w-3/5 bg-white/[0.05]" />
          <Skeleton className="h-24 w-full bg-white/[0.04]" />
        </div>
        <Skeleton className="h-96 w-full bg-white/[0.06]" />
      </div>
    </div>
  );
}

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [bookingOpen, setBookingOpen] = useState(false);

  const eventQuery = useQuery({
    queryKey: ['events', id],
    queryFn: () => getEvent(id ?? ''),
    enabled: Boolean(id),
    staleTime: 30_000,
  });

  const event = eventQuery.data;
  const relatedQuery = useQuery({
    queryKey: ['events', 'upcoming'],
    queryFn: getEvents,
    staleTime: 30_000,
    enabled: Boolean(event),
  });

  if (eventQuery.isPending) {
    return <EventDetailSkeleton />;
  }

  if (eventQuery.isError) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 py-10">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          All events
        </Link>
        <ErrorState
          title="This event slipped backstage"
          message={getErrorMessage(eventQuery.error)}
          onRetry={() => void eventQuery.refetch()}
        />
      </div>
    );
  }

  if (!event) {
    return null;
  }

  const meta = categoryMeta[event.category];
  const Icon = meta.icon;
  const soldOut = event.seatsAvailable < 1;
  const started = !isUpcoming(event.startsAt);
  const almostFull = !soldOut && event.seatsAvailable <= 10;
  const status = started
    ? 'Doors closed'
    : soldOut
      ? 'Sold out'
      : almostFull
        ? 'Almost full'
        : 'On sale';
  const relatedEvents = (relatedQuery.data ?? [])
    .filter((item) => item.id !== event.id && item.category === event.category)
    .slice(0, 3);

  const handleShare = async () => {
    const shareData = {
      title: `${event.name} · StagePass`,
      text: `${event.name} at ${event.venue} on ${formatEventDate(event.startsAt)}.`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      await navigator.clipboard.writeText(shareData.url);
      toast.success('Event link copied', { description: 'Send it to your people.' });
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return;
      }

      toast.error('Could not share this event');
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          All events
        </Link>
        <Button
          variant="outline"
          className="h-9 px-4 font-mono text-[10px] tracking-[0.14em] uppercase"
          onClick={() => void handleShare()}
        >
          <Share2 className="size-4" />
          Share
        </Button>
      </div>

      <BlurFade>
        <div className="ticket-cut relative overflow-hidden border border-white/15 bg-[#0f0a17]">
          <EventCover
            category={event.category}
            eventCode={event.eventCode}
            startsAt={event.startsAt}
            className="h-72 sm:h-96"
          />
        </div>
      </BlurFade>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="outline" className={cn('border', meta.soft)}>
                <Icon className="size-3" />
                {meta.label}
              </Badge>
              <span className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground">
                {event.eventCode}
              </span>
              <span
                className={cn(
                  'border px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.14em] uppercase',
                  started || soldOut
                    ? 'border-white/20 text-muted-foreground'
                    : almostFull
                      ? 'border-amber-300/40 text-amber-200'
                      : 'border-emerald-300/40 text-emerald-300',
                )}
              >
                {status}
              </span>
            </div>

            <h1 className="mt-4 max-w-3xl font-display text-4xl leading-[0.88] tracking-tight sm:text-6xl">
              {event.name}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
              One night. One room. {event.name} takes over {event.venue} on{' '}
              {formatEventDate(event.startsAt)}. Secure your spot before the house fills up.
            </p>
          </div>

          <div className="grid border-y border-white/12 sm:grid-cols-2">
            <div className="flex items-start gap-3 p-5">
              <CalendarDays className="mt-0.5 size-5 shrink-0 text-primary" strokeWidth={1.3} />
              <div>
                <p className="data-label">Date and time</p>
                <p className="mt-1.5 text-sm font-medium">{formatFullDateTime(event.startsAt)}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 border-t border-white/12 p-5 sm:border-t-0 sm:border-l">
              <MapPin className="mt-0.5 size-5 shrink-0 text-primary" strokeWidth={1.3} />
              <div>
                <p className="data-label">Venue</p>
                <p className="mt-1.5 text-sm font-medium">{event.venue}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="border border-white/12 bg-[#0f0a17] p-4">
              <Ticket className="size-4 text-primary" strokeWidth={1.3} />
              <p className="data-label mt-4">Tickets from</p>
              <p className="mt-1 font-display text-2xl leading-none">
                {formatPrice(event.ticketPrice)}
              </p>
            </div>
            <div className="border border-white/12 bg-[#0f0a17] p-4">
              <Users className="size-4 text-primary" strokeWidth={1.3} />
              <p className="data-label mt-4">Seats remaining</p>
              <p className="mt-1 font-display text-2xl leading-none">
                {soldOut ? 'Sold out' : event.seatsAvailable}
              </p>
            </div>
            <div className="border border-white/12 bg-[#0f0a17] p-4">
              <Check className="size-4 text-primary" strokeWidth={1.3} />
              <p className="data-label mt-4">Showtime</p>
              <p className="mt-1 font-display text-2xl leading-none">
                {formatEventTime(event.startsAt)}
              </p>
            </div>
          </div>

          <div className="border border-white/12 bg-[#0f0a17] p-5">
            <p className="font-mono text-[9px] tracking-[0.2em] text-primary uppercase">
              House policy
            </p>
            <h2 className="mt-2 font-display text-2xl leading-none">Know before you go.</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {[
                [
                  '01',
                  'Arrive early',
                  'Doors open 60 minutes before showtime. Give yourself room.',
                ],
                [
                  '02',
                  'Keep it digital',
                  'Your booking lives in My tickets. No printing required.',
                ],
                ['03', 'Plans change', 'Cancel before the event starts and release your seats.'],
              ].map(([number, title, description]) => (
                <div key={number} className="border-t border-white/12 pt-3">
                  <p className="font-mono text-[9px] tracking-[0.14em] text-primary/70 uppercase">
                    {number}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold">{title}</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside>
          <div className="ticket-cut sticky top-24 border border-white/18 bg-[#0f0a17]">
            <div className="p-5">
              <div className="flex items-center justify-between">
                <p className="data-label">Admission</p>
                <span
                  className={cn(
                    'font-mono text-[9px] font-semibold tracking-[0.14em] uppercase',
                    started || soldOut
                      ? 'text-muted-foreground'
                      : almostFull
                        ? 'text-amber-200'
                        : 'text-emerald-300',
                  )}
                >
                  {status}
                </span>
              </div>
              <p className="mt-3 font-display text-4xl leading-none">
                {formatPrice(event.ticketPrice)}
              </p>
              <p className="mt-1 font-mono text-[9px] tracking-[0.1em] text-muted-foreground uppercase">
                Per ticket / fees included
              </p>

              <div className="stage-rule my-5 h-px" />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="data-label">Availability</p>
                  <p className="mt-1 text-sm font-semibold">
                    {soldOut ? 'Sold out' : `${event.seatsAvailable} seats`}
                  </p>
                </div>
                <div>
                  <p className="data-label">Showtime</p>
                  <p className="mt-1 text-sm font-semibold">{formatEventTime(event.startsAt)}</p>
                </div>
              </div>

              <Button
                className="mt-5 h-12 w-full justify-between px-4 font-mono text-[10px] tracking-[0.14em] uppercase"
                disabled={started || soldOut}
                onClick={() => setBookingOpen(true)}
              >
                <span>{started ? 'Event started' : soldOut ? 'Sold out' : 'Claim seats'}</span>
                <ArrowRight className="size-4" />
              </Button>
              <p className="mt-3 text-center font-mono text-[8px] tracking-[0.1em] text-muted-foreground uppercase">
                Free cancellation before doors open
              </p>
            </div>

            <div className="border-t border-dashed border-white/20 p-5">
              <div className="space-y-2 font-mono text-[9px] tracking-[0.1em] uppercase">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Event code</span>
                  <span className="text-foreground">{event.eventCode}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Category</span>
                  <span className="text-foreground">{meta.label}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Ticket</span>
                  <span className="text-foreground">General admission</span>
                </div>
              </div>
              <div className="mt-5 flex h-8 items-end gap-[3px] opacity-45" aria-hidden="true">
                {Array.from({ length: 38 }).map((_, index) => (
                  <span
                    key={index}
                    className="bg-white"
                    style={{
                      width: index % 4 === 0 ? 3 : 1,
                      height: `${55 + ((index * 17) % 45)}%`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {relatedEvents.length > 0 && (
        <section className="border-t border-white/12 pt-8">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[9px] tracking-[0.16em] text-primary uppercase">
                More like this
              </p>
              <h2 className="mt-1 font-display text-3xl leading-none">
                More {meta.label.toLowerCase()} nights.
              </h2>
            </div>
            <Link
              to="/events"
              className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:text-foreground"
            >
              View all
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedEvents.map((related) => (
              <EventCard key={related.id} event={related} />
            ))}
          </div>
        </section>
      )}

      <BookingDialog event={event} open={bookingOpen} onOpenChange={setBookingOpen} />
    </div>
  );
}
