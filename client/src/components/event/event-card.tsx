import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, MapPin, Ticket, Users } from '@/components/brand/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookingDialog } from '@/components/event/booking-dialog';
import { EventCover } from '@/components/event/event-cover';
import { formatFullDateTime, formatPrice, isUpcoming } from '@/lib/format';
import type { EventItem } from '@/lib/types';
import { cn } from '@/lib/utils';

interface EventCardProps {
  event: EventItem;
  featured?: boolean;
}

export function EventCard({ event, featured = false }: EventCardProps) {
  const [bookingOpen, setBookingOpen] = useState(false);
  const soldOut = event.seatsAvailable === 0;
  const started = !isUpcoming(event.startsAt);
  const almostFull = !soldOut && event.seatsAvailable <= 10;

  return (
    <>
      <div className="ticket-cut group relative h-full bg-white/15 p-px transition-transform duration-300 hover:-translate-y-1 hover:bg-primary/45">
        <div className="ticket-cut relative flex h-full flex-col overflow-hidden bg-[#0f0a17]">
          {featured && (
            <span className="absolute top-0 right-0 z-20 bg-paper px-2.5 py-1 font-mono text-[9px] font-bold tracking-[0.2em] text-ink uppercase">
              Featured
            </span>
          )}

          <Link
            to={`/events/${event.id}`}
            className="block outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`View ${event.name}`}
          >
            <EventCover
              category={event.category}
              eventCode={event.eventCode}
              startsAt={event.startsAt}
            />
          </Link>

          <div className="relative flex flex-1 flex-col p-4 pt-5">
            <span className="absolute top-0 -left-2.5 size-5 -translate-y-1/2 rounded-full bg-background" />
            <span className="absolute top-0 -right-2.5 size-5 -translate-y-1/2 rounded-full bg-background" />

            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-2xl leading-[0.95] tracking-tight text-foreground">
                <Link
                  to={`/events/${event.id}`}
                  className="line-clamp-2 transition-colors hover:text-primary"
                >
                  {event.name}
                </Link>
              </h3>
              <Badge
                variant="outline"
                className={cn(
                  'shrink-0 text-[9px]',
                  soldOut && 'border-destructive/40 text-destructive',
                  almostFull && 'border-amber-300/40 text-amber-200',
                )}
              >
                {soldOut ? 'Sold out' : almostFull ? 'Almost full' : 'On sale'}
              </Badge>
            </div>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0 text-primary/80" />
                <span className="line-clamp-1">{event.venue}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CalendarDays className="size-3.5 shrink-0 text-primary/80" />
                <span>{formatFullDateTime(event.startsAt)}</span>
              </div>
            </div>

            <div className="mt-auto grid grid-cols-[1fr_auto] items-end gap-4 border-t border-dashed border-white/20 pt-4">
              <div>
                <p className="data-label">Admission from</p>
                <p className="mt-1 font-display text-2xl leading-none text-foreground">
                  {formatPrice(event.ticketPrice)}
                </p>
              </div>
              <div className="text-right">
                <p className="data-label">Capacity</p>
                <p className="mt-1 flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
                  <Users className="size-3.5 text-primary/80" />
                  {soldOut ? 'No seats' : `${event.seatsAvailable} left`}
                </p>
              </div>
            </div>

            <Button
              className="mt-4 h-10 w-full justify-between px-3 font-mono text-[10px] tracking-[0.16em] uppercase"
              disabled={soldOut || started}
              onClick={() => setBookingOpen(true)}
            >
              <span className="flex items-center gap-2">
                <Ticket className="size-4" />
                {soldOut ? 'Sold out' : started ? 'Event started' : 'Claim seats'}
              </span>
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <BookingDialog event={event} open={bookingOpen} onOpenChange={setBookingOpen} />
    </>
  );
}
