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
import { deleteEvent, getErrorMessage, getEvents } from '@/lib/api';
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
      <DropdownMenuContent align="end" className="border-white/10 bg-popover/95">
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
    { label: 'Sold out', value: String(soldOutCount), icon: Ticket },
  ];

  return (
    <div className="space-y-8">
      <BlurFade>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-primary uppercase">
              <Ticket className="size-3.5" />
              Admin
            </div>
            <h1 className="mt-2 font-display text-2xl leading-none tracking-tight sm:text-4xl">
              Manage <span className="text-primary italic">events.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Create events, fine-tune details, release more seats, or take an event off the
              calendar.
            </p>
          </div>
          <Button
            className="h-11 rounded-xl px-5 font-semibold"
            onClick={() => setFormTarget({ mode: 'create', event: null })}
          >
            <Plus className="size-4" />
            Create event
          </Button>
        </div>
      </BlurFade>

      <BlurFade delay={0.05}>
        <div className="grid gap-3 sm:grid-cols-3">
          {stats.map((stat) => (
            <Card
              key={stat.label}
              className="gap-0 rounded-2xl border border-white/8 bg-white/[0.025] py-0 ring-0"
            >
              <CardContent className="relative overflow-hidden p-4">
                <stat.icon
                  className="pointer-events-none absolute -right-3 -bottom-4 size-20 text-primary/[0.07]"
                  strokeWidth={1.2}
                />
                <div className="relative">
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-lg font-semibold tracking-tight">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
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
              className="h-10 rounded-xl border-white/10 bg-white/[0.035] pl-10"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
            {term ? ' matching' : ''}
          </p>
        </div>
      </BlurFade>

      {eventsQuery.isPending ? (
        <Card className="gap-0 rounded-2xl border border-white/8 bg-card/50 py-0 ring-0">
          <CardContent className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="size-11 rounded-xl bg-white/[0.06]" />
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
            <Button
              className="h-10 rounded-xl"
              onClick={() => setFormTarget({ mode: 'create', event: null })}
            >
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
            <Button variant="outline" className="h-10 rounded-xl" onClick={() => setSearch('')}>
              Clear search
            </Button>
          }
        />
      ) : (
        <>
          <Card className="hidden gap-0 overflow-hidden rounded-2xl border border-white/8 bg-card/45 py-0 ring-0 lg:block">
            <Table>
              <TableHeader>
                <TableRow className="border-white/8 hover:bg-transparent">
                  <TableHead className="pl-4 text-xs text-muted-foreground">Event</TableHead>
                  <TableHead className="text-xs text-muted-foreground">Category</TableHead>
                  <TableHead className="text-xs text-muted-foreground">Starts</TableHead>
                  <TableHead className="text-xs text-muted-foreground">Price</TableHead>
                  <TableHead className="text-xs text-muted-foreground">Seats</TableHead>
                  <TableHead className="pr-4 text-right text-xs text-muted-foreground">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEvents.map((event) => {
                  const meta = categoryMeta[event.category];
                  const Icon = meta.icon;

                  return (
                    <TableRow key={event.id} className="border-white/6 hover:bg-white/[0.03]">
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
                            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
                            event.seatsAvailable === 0
                              ? 'bg-destructive/10 text-destructive'
                              : event.seatsAvailable <= 10
                                ? 'bg-amber-400/10 text-amber-200'
                                : 'bg-emerald-400/10 text-emerald-300',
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
                  className="gap-0 rounded-2xl border border-white/8 bg-card/55 py-0 ring-0"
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
                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/8 bg-white/[0.025] p-3 text-xs">
                      <div>
                        <p className="text-[9px] tracking-wider text-muted-foreground uppercase">
                          Starts
                        </p>
                        <p className="mt-0.5">{formatEventDate(event.startsAt)}</p>
                      </div>
                      <div>
                        <p className="text-[9px] tracking-wider text-muted-foreground uppercase">
                          Price
                        </p>
                        <p className="mt-0.5">{formatPrice(event.ticketPrice)}</p>
                      </div>
                      <div>
                        <p className="text-[9px] tracking-wider text-muted-foreground uppercase">
                          Seats
                        </p>
                        <p className="mt-0.5">{event.seatsAvailable}</p>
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
