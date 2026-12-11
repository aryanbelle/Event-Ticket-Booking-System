import { useState } from 'react';
import { CalendarDays, MapPin, Ticket, Users } from '@/components/brand/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BorderBeam } from '@/components/ui/border-beam';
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
      <Card className="group relative h-full gap-0 overflow-hidden rounded-3xl border border-white/10 bg-card/65 py-0 ring-0 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-2xl hover:shadow-black/40">
        {featured && (
          <BorderBeam
            size={110}
            duration={10}
            colorFrom="#e879f9"
            colorTo="#fbbf24"
            borderWidth={1}
          />
        )}
        <EventCover
          category={event.category}
          eventCode={event.eventCode}
          startsAt={event.startsAt}
        />
        <CardContent className="flex flex-1 flex-col gap-3.5 p-4">
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-heading text-lg leading-tight font-semibold tracking-tight text-foreground">
                {event.name}
              </h3>
              <Badge
                variant="outline"
                className={cn(
                  'shrink-0 border-white/10 bg-white/[0.04] text-[10px] font-semibold tracking-wider uppercase',
                  soldOut && 'border-destructive/20 bg-destructive/10 text-destructive',
                  almostFull && 'border-amber-300/20 bg-amber-300/10 text-amber-200',
                )}
              >
                {soldOut ? 'Sold out' : almostFull ? 'Almost full' : 'On sale'}
              </Badge>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-3.5 shrink-0 text-primary/80" />
              <span className="line-clamp-1">{event.venue}</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <CalendarDays className="size-3.5 shrink-0 text-primary/80" />
              <span>{formatFullDateTime(event.startsAt)}</span>
            </div>
          </div>

          <div className="mt-auto flex items-end justify-between gap-3 border-t border-white/8 pt-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                From
              </p>
              <p className="mt-0.5 text-xl font-semibold tracking-tight text-foreground">
                {formatPrice(event.ticketPrice)}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Users className="size-3.5 text-primary/80" />
              {soldOut ? 'No seats left' : `${event.seatsAvailable} seats left`}
            </div>
          </div>

          <Button
            className="h-10 w-full rounded-xl text-sm font-semibold shadow-lg shadow-violet-500/10"
            disabled={soldOut || started}
            onClick={() => setBookingOpen(true)}
          >
            <Ticket className="size-4" />
            {soldOut ? 'Sold out' : started ? 'Event started' : 'Book seats'}
          </Button>
        </CardContent>
      </Card>

      <BookingDialog event={event} open={bookingOpen} onOpenChange={setBookingOpen} />
    </>
  );
}
