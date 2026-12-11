import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Ticket, XCircle } from '@/components/brand/icons';
import { Button } from '@/components/ui/button';
import { EventCover } from '@/components/event/event-cover';
import { formatPrice, formatShortDateTime, isUpcoming } from '@/lib/format';
import type { BookingItem } from '@/lib/types';
import { cn } from '@/lib/utils';

interface BookingCardProps {
  booking: BookingItem;
  cancelling: boolean;
  onCancel: (booking: BookingItem) => void;
}

export function BookingCard({ booking, cancelling, onCancel }: BookingCardProps) {
  const { event } = booking;
  const confirmed = booking.status === 'confirmed';
  const canCancel = confirmed && Boolean(event) && isUpcoming(event?.startsAt ?? '');

  return (
    <div className="group relative border border-white/15 bg-[#0f0a17] transition-colors hover:border-white/30">
      <div className="flex flex-col sm:flex-row">
        <div className="relative w-full shrink-0 border-b border-dashed border-white/20 sm:w-36 sm:border-r sm:border-b-0">
          {event ? (
            <Link
              to={`/events/${event.id}`}
              className="block h-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`View ${event.name}`}
            >
              <EventCover
                category={event.category}
                eventCode={event.eventCode}
                compact
                className="h-full min-h-32"
              />
            </Link>
          ) : (
            <div className="grid h-full min-h-32 place-items-center bg-white/[0.04] text-muted-foreground">
              <Ticket className="size-6" />
            </div>
          )}
          <span className="absolute bottom-2 left-2 border border-white/20 bg-black/40 px-1.5 py-0.5 font-mono text-[8px] tracking-[0.18em] text-white/65 uppercase">
            Admit
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="data-label">Booking / {booking.id.slice(-6).toUpperCase()}</p>
              <h3 className="mt-1 truncate font-display text-xl leading-none">
                {event ? (
                  <Link to={`/events/${event.id}`} className="transition-colors hover:text-primary">
                    {event.name}
                  </Link>
                ) : (
                  'Event no longer available'
                )}
              </h3>
            </div>
            <span
              className={cn(
                'rotate-[-2deg] border px-2 py-1 font-mono text-[9px] font-semibold tracking-[0.18em] uppercase',
                confirmed
                  ? 'border-emerald-300/40 text-emerald-300'
                  : 'border-white/20 text-muted-foreground',
              )}
            >
              {booking.status}
            </span>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            {event && (
              <>
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 shrink-0 text-primary/80" />
                  <span className="max-w-52 truncate">{event.venue}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 shrink-0 text-primary/80" />
                  {formatShortDateTime(event.startsAt)}
                </span>
              </>
            )}
            <span className="text-muted-foreground/60">
              Booked {formatShortDateTime(booking.bookedAt)}
            </span>
          </div>
        </div>

        <div className="relative flex items-center justify-between gap-4 border-t border-dashed border-white/20 p-4 sm:w-48 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:border-l">
          <span className="absolute -top-2.5 -left-2.5 size-5 rounded-full bg-background sm:top-1/2 sm:-left-2.5 sm:-translate-y-1/2" />
          <div className="text-left sm:text-right">
            <p className="data-label">
              Total / {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
            </p>
            <p className="mt-1 font-display text-2xl leading-none">
              {formatPrice(booking.totalPrice)}
            </p>
          </div>

          {canCancel ? (
            <Button
              variant="outline"
              size="sm"
              className="h-8 border-destructive/30 font-mono text-[9px] tracking-[0.12em] text-destructive uppercase hover:bg-destructive/10 hover:text-destructive"
              disabled={cancelling}
              onClick={() => onCancel(booking)}
            >
              <XCircle className="size-3.5" />
              {cancelling ? 'Cancelling…' : 'Cancel'}
            </Button>
          ) : (
            <span className="text-right font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
              {booking.status === 'cancelled'
                ? 'Cancelled'
                : event && !isUpcoming(event.startsAt)
                  ? 'Event passed'
                  : 'Unavailable'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
