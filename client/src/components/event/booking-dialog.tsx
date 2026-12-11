import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Loader2, MapPin, Minus, Plus, Ticket, X } from '@/components/brand/icons';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EventCover } from '@/components/event/event-cover';
import { Separator } from '@/components/ui/separator';
import { bookTickets, getErrorMessage } from '@/lib/api';
import { formatFullDateTime, formatPrice } from '@/lib/format';
import type { EventItem } from '@/lib/types';

interface BookingDialogProps {
  event: EventItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BookingDialog({ event, open, onOpenChange }: BookingDialogProps) {
  const queryClient = useQueryClient();
  const [tickets, setTickets] = useState(1);
  const maxTickets = Math.max(1, Math.min(10, event.seatsAvailable));
  const total = event.ticketPrice * tickets;

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setTickets(1);
    }

    onOpenChange(nextOpen);
  };

  const mutation = useMutation({
    mutationFn: (quantity: number) => bookTickets(event.id, quantity),
    onSuccess: (booking) => {
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Booking confirmed', {
        description: `${booking.tickets} ticket${booking.tickets > 1 ? 's' : ''} secured for ${event.name}.`,
      });
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error('Could not complete booking', { description: getErrorMessage(error) });
    },
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-md" showCloseButton={false}>
        <EventCover category={event.category} eventCode={event.eventCode} compact />
        <div className="space-y-5 p-5">
          <div className="flex items-start justify-between gap-4">
            <DialogHeader className="gap-2">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-primary uppercase">
                Reserve your spot
              </p>
              <DialogTitle className="font-heading text-xl leading-tight font-semibold">
                {event.name}
              </DialogTitle>
              <DialogDescription className="space-y-1">
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-primary/80" />
                  {event.venue}
                </span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 text-primary/80" />
                  {formatFullDateTime(event.startsAt)}
                </span>
              </DialogDescription>
            </DialogHeader>
            <DialogClose asChild>
              <Button variant="ghost" size="icon-sm" className="shrink-0">
                <X />
                <span className="sr-only">Close</span>
              </Button>
            </DialogClose>
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-foreground">How many seats?</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Up to {maxTickets} per booking • {event.seatsAvailable} available
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Remove a ticket"
                disabled={tickets <= 1 || mutation.isPending}
                onClick={() => setTickets((current) => Math.max(1, current - 1))}
              >
                <Minus />
              </Button>
              <span className="w-7 text-center text-lg font-semibold tabular-nums">{tickets}</span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Add a ticket"
                disabled={tickets >= maxTickets || mutation.isPending}
                onClick={() => setTickets((current) => Math.min(maxTickets, current + 1))}
              >
                <Plus />
              </Button>
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-white/8 bg-white/[0.03] p-4 text-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>
                {formatPrice(event.ticketPrice)} × {tickets} ticket{tickets > 1 ? 's' : ''}
              </span>
              <span className="font-medium text-foreground">{formatPrice(total)}</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Booking fee</span>
              <span className="font-medium text-emerald-300">Included</span>
            </div>
            <Separator className="my-2" />
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">Total</span>
              <span className="text-xl font-semibold tracking-tight text-foreground">
                {formatPrice(total)}
              </span>
            </div>
          </div>

          <Button
            className="h-11 w-full rounded-xl font-semibold shadow-lg shadow-violet-500/15"
            disabled={mutation.isPending || event.seatsAvailable < 1}
            onClick={() => mutation.mutate(tickets)}
          >
            {mutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Ticket className="size-4" />
            )}
            {mutation.isPending
              ? 'Securing your seats…'
              : `Confirm ${tickets} ticket${tickets > 1 ? 's' : ''}`}
          </Button>
          <p className="text-center text-[11px] text-muted-foreground">
            You can cancel any time before the event starts.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
