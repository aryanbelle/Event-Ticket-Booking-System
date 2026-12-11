import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CalendarDays,
  CreditCard,
  Loader2,
  Sparkles,
  Ticket,
  XCircle,
} from '@/components/brand/icons';
import { toast } from 'sonner';
import { BookingCard } from '@/components/booking/booking-card';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BlurFade } from '@/components/ui/blur-fade';
import { cancelBooking, getErrorMessage, getMyBookings } from '@/lib/api';
import { formatPrice, isUpcoming } from '@/lib/format';
import type { BookingItem } from '@/lib/types';

type BookingTab = 'upcoming' | 'past' | 'cancelled';

export function BookingsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<BookingTab>('upcoming');
  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);

  const bookingsQuery = useQuery({
    queryKey: ['bookings'],
    queryFn: getMyBookings,
    staleTime: 15_000,
  });

  const bookings = useMemo(() => bookingsQuery.data ?? [], [bookingsQuery.data]);

  const groups = useMemo(() => {
    const upcoming: BookingItem[] = [];
    const past: BookingItem[] = [];
    const cancelled: BookingItem[] = [];

    bookings.forEach((booking) => {
      if (booking.status === 'cancelled') {
        cancelled.push(booking);
      } else if (booking.event && isUpcoming(booking.event.startsAt)) {
        upcoming.push(booking);
      } else {
        past.push(booking);
      }
    });

    return { upcoming, past, cancelled };
  }, [bookings]);

  const confirmedBookings = useMemo(
    () => bookings.filter((booking) => booking.status === 'confirmed'),
    [bookings],
  );
  const totalSpend = confirmedBookings.reduce((total, booking) => total + booking.totalPrice, 0);

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => cancelBooking(bookingId),
    onSuccess: (booking) => {
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success('Booking cancelled', {
        description: `${booking.tickets} seat${booking.tickets > 1 ? 's' : ''} returned to the pool.`,
      });
      setCancelTarget(null);
    },
    onError: (error) => {
      toast.error('Could not cancel booking', { description: getErrorMessage(error) });
    },
  });

  const stats = [
    { label: 'Confirmed bookings', value: String(confirmedBookings.length), icon: Ticket },
    { label: 'Upcoming nights', value: String(groups.upcoming.length), icon: CalendarDays },
    { label: 'Total spent', value: formatPrice(totalSpend), icon: CreditCard },
  ];

  return (
    <div className="space-y-8">
      <BlurFade>
        <div>
          <div className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-[9px] font-semibold tracking-[0.18em] text-foreground uppercase">
            <Sparkles className="size-3.5 text-primary" />
            Your plans / Ticket wallet
          </div>
          <h1 className="mt-4 font-display text-3xl leading-[0.9] tracking-tight sm:text-5xl">
            My <span className="text-primary italic">tickets.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            Every night you’ve claimed, all in one place. Cancel before the doors open if plans
            change — your seats go back to the pool.
          </p>
        </div>
      </BlurFade>

      {!bookingsQuery.isPending && !bookingsQuery.isError && (
        <BlurFade delay={0.06}>
          <div className="grid gap-3 sm:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="relative overflow-hidden border border-white/12 bg-[#0f0a17] p-4"
              >
                <stat.icon
                  className="pointer-events-none absolute -right-3 -bottom-4 size-20 text-primary/[0.07]"
                  strokeWidth={1.2}
                />
                <div className="relative">
                  <p className="font-mono text-[9px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-display text-3xl leading-none tracking-tight">
                    {stat.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </BlurFade>
      )}

      {bookingsQuery.isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} className="gap-0 border border-white/12 bg-[#0f0a17] py-0 ring-0">
              <CardContent className="flex items-center gap-4 p-4">
                <Skeleton className="h-20 w-24 bg-white/[0.06]" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-2/5 bg-white/[0.06]" />
                  <Skeleton className="h-3.5 w-3/5 bg-white/[0.05]" />
                  <Skeleton className="h-3.5 w-1/3 bg-white/[0.05]" />
                </div>
                <Skeleton className="h-9 w-20 bg-white/[0.06]" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : bookingsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(bookingsQuery.error)}
          onRetry={() => void bookingsQuery.refetch()}
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No tickets in your pocket yet"
          description="When you book an event, it’ll live right here with everything you need to know."
          action={
            <Button asChild className="h-10">
              <Link to="/events">Find an event</Link>
            </Button>
          }
        />
      ) : (
        <Tabs value={tab} onValueChange={(value) => setTab(value as BookingTab)}>
          <TabsList
            variant="line"
            className="h-10 w-full justify-start gap-5 border-b border-white/12 p-0 sm:w-auto"
          >
            <TabsTrigger
              value="upcoming"
              className="flex-1 rounded-none px-0 font-mono text-[10px] tracking-[0.12em] uppercase after:bg-primary sm:flex-none"
            >
              Upcoming
              <span className="text-xs text-muted-foreground">{groups.upcoming.length}</span>
            </TabsTrigger>
            <TabsTrigger
              value="past"
              className="flex-1 rounded-none px-0 font-mono text-[10px] tracking-[0.12em] uppercase after:bg-primary sm:flex-none"
            >
              Past
              <span className="text-xs text-muted-foreground">{groups.past.length}</span>
            </TabsTrigger>
            <TabsTrigger
              value="cancelled"
              className="flex-1 rounded-none px-0 font-mono text-[10px] tracking-[0.12em] uppercase after:bg-primary sm:flex-none"
            >
              Cancelled
              <span className="text-xs text-muted-foreground">{groups.cancelled.length}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="mt-4 space-y-3">
            {groups.upcoming.length > 0 ? (
              groups.upcoming.map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  cancelling={cancelMutation.isPending && cancelTarget?.id === booking.id}
                  onCancel={setCancelTarget}
                />
              ))
            ) : (
              <EmptyState
                icon={CalendarDays}
                title="No upcoming plans"
                description="Your calendar is wide open. Let’s fix that with a night worth looking forward to."
                action={
                  <Button asChild className="h-10">
                    <Link to="/events">Discover events</Link>
                  </Button>
                }
              />
            )}
          </TabsContent>

          <TabsContent value="past" className="mt-4 space-y-3">
            {groups.past.length > 0 ? (
              groups.past.map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  cancelling={false}
                  onCancel={setCancelTarget}
                />
              ))
            ) : (
              <EmptyState
                icon={CalendarDays}
                title="No past nights yet"
                description="Once an event wraps, your booking will move here for the memories."
              />
            )}
          </TabsContent>

          <TabsContent value="cancelled" className="mt-4 space-y-3">
            {groups.cancelled.length > 0 ? (
              groups.cancelled.map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  cancelling={false}
                  onCancel={setCancelTarget}
                />
              ))
            ) : (
              <EmptyState
                icon={XCircle}
                title="Nothing cancelled"
                description="Good news — you haven’t had to back out of anything yet."
              />
            )}
          </TabsContent>
        </Tabs>
      )}

      <AlertDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !cancelMutation.isPending) {
            setCancelTarget(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <XCircle className="size-5" />
            </AlertDialogMedia>
            <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelTarget?.event?.name ?? 'This booking'} · {cancelTarget?.tickets}{' '}
              {cancelTarget?.tickets === 1 ? 'ticket' : 'tickets'}. Your seats will be released
              immediately and this can’t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancelMutation.isPending}>Keep booking</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={cancelMutation.isPending}
              onClick={(event) => {
                event.preventDefault();

                if (cancelTarget) {
                  cancelMutation.mutate(cancelTarget.id);
                }
              }}
            >
              {cancelMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <XCircle className="size-4" />
              )}
              {cancelMutation.isPending ? 'Cancelling…' : 'Yes, cancel it'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
