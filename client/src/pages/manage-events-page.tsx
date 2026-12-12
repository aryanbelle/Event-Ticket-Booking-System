import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Armchair,
  CalendarDays,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Ticket,
  Trash2,
  Users,
  XCircle,
} from '@/components/brand/icons';
import { toast } from 'sonner';
import { AddSeatsDialog } from '@/components/admin/add-seats-dialog';
import { EventFormDialog } from '@/components/admin/event-form-dialog';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { BlurFade } from '@/components/ui/blur-fade';
import { deleteEvent, getBookingStats, getErrorMessage, getEvents } from '@/lib/api';
import { categoryMeta } from '@/lib/categories';
import { formatEventDate, formatEventTime, formatPrice } from '@/lib/format';
import type { EventItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

interface EventActionsProps {
  event: EventItem;
  onEdit: (event: EventItem) => void;
  onAddSeats: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
}

function EventActions({ event, onEdit, onAddSeats, onDelete }: EventActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${event.name}`}>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="border-white/20 bg-popover">
        <DropdownMenuItem onSelect={() => onEdit(event)}>
          <Pencil className="size-4" />
          Edit event
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onAddSeats(event)}>
          <Armchair className="size-4" />
          Add seats
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(event)}>
          <Trash2 className="size-4" />
          Delete event
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ManageEventsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [formTarget, setFormTarget] = useState<{
    mode: 'create' | 'edit';
    event: EventItem | null;
  } | null>(null);
  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);

  const eventsQuery = useQuery({
    queryKey: ['events', 'upcoming'],
    queryFn: getEvents,
    staleTime: 30_000,
  });

  const statsQuery = useQuery({
    queryKey: ['bookings', 'stats'],
    queryFn: getBookingStats,
    staleTime: 30_000,
    enabled: user?.role === 'admin',
  });

  const events = eventsQuery.data ?? [];
  const term = search.trim().toLowerCase();
  const filteredEvents = term
    ? events.filter((event) =>
        [event.name, event.venue, event.eventCode].some((value) =>
          value.toLowerCase().includes(term),
        ),
      )
    : events;

  const totalSeats = events.reduce((total, event) => total + event.seatsAvailable, 0);
  const soldOutCount = events.filter((event) => event.seatsAvailable === 0).length;

  const deleteMutation = useMutation({
    mutationFn: (eventId: string) => deleteEvent(eventId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success('Event deleted', { description: 'The event has been removed from StagePass.' });
      setDeleteTarget(null);
    },
    onError: (error) => {
      toast.error('Could not delete event', { description: getErrorMessage(error) });
    },
  });

  if (user?.role !== 'admin') {
    return <Navigate to="/events" replace />;
  }

  const stats = [
    { label: 'Upcoming events', value: String(events.length), icon: CalendarDays },
    { label: 'Seats available', value: String(totalSeats), icon: Users },
    {
      label: 'Tickets sold',
      value: statsQuery.data ? String(statsQuery.data.ticketsSold) : '—',
      icon: Ticket,
    },
    { label: 'Sold-out events', value: String(soldOutCount), icon: XCircle },
  ];

  return (
    <div className="space-y-8">
      <BlurFade>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-[9px] font-semibold tracking-[0.18em] text-foreground uppercase">
              <Ticket className="size-3.5 text-primary" />
              Admin / Control room
            </div>
            <h1 className="mt-4 font-display text-3xl leading-[0.9] tracking-tight sm:text-5xl">
              Manage <span className="text-primary italic">events.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Create events, fine-tune details, release more seats, or take an event off the
              calendar.
            </p>
          </div>
          <Button
            className="h-11 px-5 font-mono text-[10px] tracking-[0.14em] uppercase"
            onClick={() => setFormTarget({ mode: 'create', event: null })}
          >
            <Plus className="size-4" />
            Create event
          </Button>
        </div>
      </BlurFade>

      <BlurFade delay={0.05}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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

      <BlurFade delay={0.1}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, venue, or code…"
              className="h-10 border-white/15 bg-black/25 pl-10"
            />
          </div>
          <p className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
            {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
            {term ? ' matching' : ''}
          </p>
        </div>
      </BlurFade>

      {eventsQuery.isPending ? (
        <Card className="gap-0 border border-white/12 bg-[#0f0a17] py-0 ring-0">
          <CardContent className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="size-11 bg-white/[0.06]" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3 bg-white/[0.06]" />
                  <Skeleton className="h-3 w-1/2 bg-white/[0.05]" />
                </div>
                <Skeleton className="h-8 w-16 bg-white/[0.06]" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : eventsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(eventsQuery.error)}
          onRetry={() => void eventsQuery.refetch()}
        />
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No events on the calendar"
          description="Create your first event and give people something to look forward to."
          action={
            <Button className="h-10" onClick={() => setFormTarget({ mode: 'create', event: null })}>
              <Plus className="size-4" />
              Create event
            </Button>
          }
        />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No events match your search"
          description="Try a different name, venue, or event code."
          action={
            <Button variant="outline" className="h-10" onClick={() => setSearch('')}>
              Clear search
            </Button>
          }
        />
      ) : (
        <>
          <Card className="hidden gap-0 overflow-hidden border border-white/12 bg-[#0f0a17] py-0 ring-0 lg:block">
            <Table>
              <TableHeader>
                <TableRow className="border-white/12 bg-white/[0.02] hover:bg-white/[0.02]">
                  <TableHead className="pl-4 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                    Event
                  </TableHead>
                  <TableHead className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                    Category
                  </TableHead>
                  <TableHead className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                    Starts
                  </TableHead>
                  <TableHead className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                    Price
                  </TableHead>
                  <TableHead className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                    Seats
                  </TableHead>
                  <TableHead className="pr-4 text-right font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEvents.map((event) => {
                  const meta = categoryMeta[event.category];
                  const Icon = meta.icon;

                  return (
                    <TableRow key={event.id} className="border-white/8 hover:bg-white/[0.03]">
                      <TableCell className="py-3 pl-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'grid size-10 shrink-0 place-items-center bg-gradient-to-br text-white/90 [clip-path:polygon(0_0,calc(100%_-_9px)_0,100%_9px,100%_100%,9px_100%,0_calc(100%_-_9px))]',
                              meta.gradient,
                            )}
                          >
                            <Icon className="size-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-52 truncate font-medium text-foreground">
                              {event.name}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {event.eventCode} · {event.venue}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn('border text-[10px] font-semibold uppercase', meta.soft)}
                        >
                          {meta.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm">{formatEventDate(event.startsAt)}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatEventTime(event.startsAt)}
                        </p>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatPrice(event.ticketPrice)}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] font-medium',
                            event.seatsAvailable === 0
                              ? 'border-destructive/30 text-destructive'
                              : event.seatsAvailable <= 10
                                ? 'border-amber-300/30 text-amber-200'
                                : 'border-emerald-300/30 text-emerald-300',
                          )}
                        >
                          <Users className="size-3" />
                          {event.seatsAvailable}
                        </span>
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <EventActions
                          event={event}
                          onEdit={(target) => setFormTarget({ mode: 'edit', event: target })}
                          onAddSeats={setSeatsTarget}
                          onDelete={setDeleteTarget}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

          <div className="space-y-3 lg:hidden">
            {filteredEvents.map((event) => {
              const meta = categoryMeta[event.category];
              const Icon = meta.icon;

              return (
                <Card
                  key={event.id}
                  className="gap-0 border border-white/12 bg-[#0f0a17] py-0 ring-0"
                >
                  <CardContent className="space-y-4 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={cn(
                            'grid size-10 shrink-0 place-items-center bg-gradient-to-br text-white/90 [clip-path:polygon(0_0,calc(100%_-_9px)_0,100%_9px,100%_100%,9px_100%,0_calc(100%_-_9px))]',
                            meta.gradient,
                          )}
                        >
                          <Icon className="size-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{event.name}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {event.eventCode} · {event.venue}
                          </p>
                        </div>
                      </div>
                      <EventActions
                        event={event}
                        onEdit={(target) => setFormTarget({ mode: 'edit', event: target })}
                        onAddSeats={setSeatsTarget}
                        onDelete={setDeleteTarget}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2 border border-dashed border-white/20 bg-white/[0.02] p-3 text-xs">
                      <div>
                        <p className="font-mono text-[8px] tracking-[0.12em] text-muted-foreground uppercase">
                          Starts
                        </p>
                        <p className="mt-1">{formatEventDate(event.startsAt)}</p>
                      </div>
                      <div>
                        <p className="font-mono text-[8px] tracking-[0.12em] text-muted-foreground uppercase">
                          Price
                        </p>
                        <p className="mt-1">{formatPrice(event.ticketPrice)}</p>
                      </div>
                      <div>
                        <p className="font-mono text-[8px] tracking-[0.12em] text-muted-foreground uppercase">
                          Seats
                        </p>
                        <p className="mt-1">{event.seatsAvailable}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      <EventFormDialog
        mode={formTarget?.mode ?? 'create'}
        event={formTarget?.event ?? null}
        open={Boolean(formTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setFormTarget(null);
          }
        }}
      />

      <AddSeatsDialog
        event={seatsTarget}
        open={Boolean(seatsTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setSeatsTarget(null);
          }
        }}
      />

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setDeleteTarget(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash2 className="size-5" />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete this event?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleteTarget?.name}” will disappear from the calendar. Existing bookings will remain
              but will no longer show event details. This can’t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Keep event</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={(event) => {
                event.preventDefault();

                if (deleteTarget) {
                  deleteMutation.mutate(deleteTarget.id);
                }
              }}
            >
              {deleteMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
              {deleteMutation.isPending ? 'Deleting…' : 'Delete event'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="text-center">
        <Link
          to="/events"
          className="text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          Back to discovering events
        </Link>
      </div>
    </div>
  );
}
