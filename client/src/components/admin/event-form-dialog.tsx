import { useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarDays, Loader2, MapPin, Ticket, Users } from '@/components/brand/icons';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FieldError, FormAlert } from '@/components/auth/field-error';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { createEvent, getErrorMessage, updateEvent } from '@/lib/api';
import { toDateTimeLocal } from '@/lib/format';
import { categoryMeta } from '@/lib/categories';
import { EVENT_CATEGORIES } from '@/lib/types';
import type { EventCategory, EventItem, EventPayload } from '@/lib/types';

const eventFormSchema = z.object({
  eventCode: z
    .string()
    .trim()
    .min(1, 'Event code is required')
    .max(40, 'Event code must be at most 40 characters'),
  name: z
    .string()
    .trim()
    .min(1, 'Event name is required')
    .max(120, 'Event name must be at most 120 characters'),
  venue: z
    .string()
    .trim()
    .min(1, 'Venue is required')
    .max(160, 'Venue must be at most 160 characters'),
  category: z.enum(EVENT_CATEGORIES),
  startsAt: z.string().min(1, 'Start date and time is required'),
  ticketPrice: z
    .string()
    .trim()
    .min(1, 'Ticket price is required')
    .refine((value) => Number.isFinite(Number(value)) && Number(value) >= 0, {
      message: 'Enter a valid price of 0 or more',
    }),
  seatsAvailable: z
    .string()
    .trim()
    .min(1, 'Seats are required')
    .refine(
      (value) => Number.isInteger(Number(value)) && Number(value) >= 0,
      'Enter a whole number of seats (0 or more)',
    ),
});

type EventFormValues = z.infer<typeof eventFormSchema>;

interface EventFormDialogProps {
  mode: 'create' | 'edit';
  event: EventItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const defaultStart = (): string => {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  date.setHours(19, 0, 0, 0);
  return toDateTimeLocal(date);
};

const toFormValues = (event: EventItem | null): EventFormValues => ({
  eventCode: event?.eventCode ?? '',
  name: event?.name ?? '',
  venue: event?.venue ?? '',
  category: event?.category ?? 'concert',
  startsAt: event ? toDateTimeLocal(event.startsAt) : defaultStart(),
  ticketPrice: event ? String(event.ticketPrice) : '',
  seatsAvailable: event ? String(event.seatsAvailable) : '',
});

export function EventFormDialog({ mode, event, open, onOpenChange }: EventFormDialogProps) {
  const queryClient = useQueryClient();
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: toFormValues(event),
  });

  useEffect(() => {
    if (open) {
      form.reset(toFormValues(event));
    }
  }, [event, form, open]);

  const mutation = useMutation({
    mutationFn: (payload: EventPayload) =>
      mode === 'create' ? createEvent(payload) : updateEvent(event?.id ?? '', payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success(mode === 'create' ? 'Event created' : 'Event updated', {
        description: mode === 'create' ? 'Your new event is now live.' : 'Changes are live.',
      });
      onOpenChange(false);
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      form.setError('root', { message });
      toast.error(mode === 'create' ? 'Could not create event' : 'Could not update event', {
        description: message,
      });
    },
  });

  const onSubmit = (values: EventFormValues) => {
    const startsAt = new Date(values.startsAt);

    if (Number.isNaN(startsAt.getTime())) {
      form.setError('startsAt', { message: 'Enter a valid date and time' });
      return;
    }

    mutation.mutate({
      eventCode: values.eventCode.trim().toUpperCase(),
      name: values.name.trim(),
      venue: values.venue.trim(),
      category: values.category,
      startsAt: startsAt.toISOString(),
      ticketPrice: Number(values.ticketPrice),
      seatsAvailable: Number(values.seatsAvailable),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            {mode === 'create' ? 'Create a new event' : 'Edit event'}
          </DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? 'Set the stage. Event codes are unique and shown on every ticket.'
              : 'Update the details. Changes are reflected instantly for attendees.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormAlert message={form.formState.errors.root?.message} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="event-code">Event code</Label>
              <Input
                id="event-code"
                placeholder="SP-2048"
                className="h-10 rounded-xl border-white/10 bg-white/[0.035] font-mono uppercase"
                aria-invalid={Boolean(form.formState.errors.eventCode)}
                {...form.register('eventCode')}
              />
              <FieldError message={form.formState.errors.eventCode?.message} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-category">Category</Label>
              <Controller
                control={form.control}
                name="category"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => field.onChange(value as EventCategory)}
                  >
                    <SelectTrigger
                      id="event-category"
                      className="h-10 w-full rounded-xl border-white/10 bg-white/[0.035]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EVENT_CATEGORIES.map((category) => {
                        const meta = categoryMeta[category];
                        const Icon = meta.icon;

                        return (
                          <SelectItem key={category} value={category}>
                            <Icon className="size-3.5" />
                            {meta.label}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError message={form.formState.errors.category?.message} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="event-name">Event name</Label>
            <Input
              id="event-name"
              placeholder="Midnight Frequencies"
              className="h-10 rounded-xl border-white/10 bg-white/[0.035]"
              aria-invalid={Boolean(form.formState.errors.name)}
              {...form.register('name')}
            />
            <FieldError message={form.formState.errors.name?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="event-venue">Venue</Label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="event-venue"
                placeholder="The Dome, Mumbai"
                className="h-10 rounded-xl border-white/10 bg-white/[0.035] pl-9"
                aria-invalid={Boolean(form.formState.errors.venue)}
                {...form.register('venue')}
              />
            </div>
            <FieldError message={form.formState.errors.venue?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="event-starts-at">Date and time</Label>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="event-starts-at"
                type="datetime-local"
                className="h-10 rounded-xl border-white/10 bg-white/[0.035] pl-9"
                aria-invalid={Boolean(form.formState.errors.startsAt)}
                {...form.register('startsAt')}
              />
            </div>
            <FieldError message={form.formState.errors.startsAt?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="event-price">Ticket price (₹)</Label>
              <div className="relative">
                <Ticket className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="event-price"
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="1500"
                  className="h-10 rounded-xl border-white/10 bg-white/[0.035] pl-9"
                  aria-invalid={Boolean(form.formState.errors.ticketPrice)}
                  {...form.register('ticketPrice')}
                />
              </div>
              <FieldError message={form.formState.errors.ticketPrice?.message} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-seats">Seats available</Label>
              <div className="relative">
                <Users className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="event-seats"
                  type="number"
                  min={0}
                  step={1}
                  placeholder="120"
                  className="h-10 rounded-xl border-white/10 bg-white/[0.035] pl-9"
                  aria-invalid={Boolean(form.formState.errors.seatsAvailable)}
                  {...form.register('seatsAvailable')}
                />
              </div>
              <FieldError message={form.formState.errors.seatsAvailable?.message} />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" className="h-10 rounded-xl">
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              className="h-10 rounded-xl font-semibold"
              disabled={mutation.isPending}
            >
              {mutation.isPending && <Loader2 className="size-4 animate-spin" />}
              {mutation.isPending ? 'Saving…' : mode === 'create' ? 'Create event' : 'Save changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
