import { CalendarDays, MapPin, Ticket, XCircle } from '@/components/brand/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
    <Card className="gap-0 overflow-hidden rounded-2xl border border-white/8 bg-card/55 py-0 ring-0 backdrop-blur-sm transition-colors hover:border-white/14">
      <div className="flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:gap-5">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-white/8">
            {event ? (
              <EventCover
                category={event.category}
                eventCode={event.eventCode}
                compact
                className="h-full rounded-none"
              />
            ) : (
              <div className="grid h-full place-items-center bg-gradient-to-br from-white/10 to-white/[0.02] text-muted-foreground">
                <Ticket className="size-6" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate font-heading text-base font-semibold">
                {event?.name ?? 'Event no longer available'}
              </h3>
              <Badge
                variant="outline"
                className={cn(
                  'h-5 border-white/10 text-[10px] font-semibold tracking-wider uppercase',
                  confirmed
                    ? 'bg-emerald-400/10 text-emerald-300'
                    : 'bg-white/[0.04] text-muted-foreground',
                )}
              >
                {booking.status}
              </Badge>
            </div>

            <div className="mt-1.5 space-y-1 text-xs text-muted-foreground">
              {event && (
                <>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 shrink-0 text-primary/80" />
                    <span className="truncate">{event.venue}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 shrink-0 text-primary/80" />
                    {formatShortDateTime(event.startsAt)}
                  </p>
                </>
              )}
              <p className="text-[11px] text-muted-foreground/70">
                Booked {formatShortDateTime(booking.bookedAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-5 border-t border-white/8 pt-4 sm:w-56 sm:border-t-0 sm:pt-0">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
            </p>
            <p className="mt-0.5 text-lg font-semibold tracking-tight">
              {formatPrice(booking.totalPrice)}
            </p>
          </div>

          {canCancel ? (
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl border-destructive/20 bg-destructive/5 text-destructive hover:bg-destructive/10 hover:text-destructive"
              disabled={cancelling}
              onClick={() => onCancel(booking)}
            >
              <XCircle className="size-3.5" />
              {cancelling ? 'Cancelling…' : 'Cancel'}
            </Button>
          ) : (
            <span className="text-right text-xs text-muted-foreground">
              {booking.status === 'cancelled'
                ? 'Cancelled'
                : event && !isUpcoming(event.startsAt)
                  ? 'Event passed'
                  : 'Unavailable'}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
