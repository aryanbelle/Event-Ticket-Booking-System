import { useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { Armchair, Loader2, Plus } from '@/components/brand/icons';
import { useForm, useWatch } from 'react-hook-form';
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
import { Separator } from '@/components/ui/separator';
import { addSeats, getErrorMessage } from '@/lib/api';
import type { EventItem } from '@/lib/types';

const addSeatsSchema = z.object({
  seats: z
    .string()
    .trim()
    .min(1, 'Number of seats is required')
    .refine(
      (value) => Number.isInteger(Number(value)) && Number(value) >= 1,
      'Enter a whole number of at least 1',
    ),
});

type AddSeatsValues = z.infer<typeof addSeatsSchema>;

interface AddSeatsDialogProps {
  event: EventItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddSeatsDialog({ event, open, onOpenChange }: AddSeatsDialogProps) {
  const queryClient = useQueryClient();
  const form = useForm<AddSeatsValues>({
    resolver: zodResolver(addSeatsSchema),
    defaultValues: { seats: '10' },
  });
  const seatValue = useWatch({ control: form.control, name: 'seats' });
  const seatCount = Number(seatValue) || 0;
  const newTotal = (event?.seatsAvailable ?? 0) + (Number.isFinite(seatCount) ? seatCount : 0);

  useEffect(() => {
    if (open) {
      form.reset({ seats: '10' });
    }
  }, [form, open]);

  const mutation = useMutation({
    mutationFn: (seats: number) => addSeats(event?.id ?? '', seats),
    onSuccess: (updatedEvent) => {
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success('Seats added', {
        description: `${updatedEvent.name} now has ${updatedEvent.seatsAvailable} seats available.`,
      });
      onOpenChange(false);
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      form.setError('root', { message });
      toast.error('Could not add seats', { description: message });
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Add seats</DialogTitle>
          <DialogDescription>
            Release more inventory for {event?.name ?? 'this event'}.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit((values) => mutation.mutate(Number(values.seats)))}
          className="space-y-4"
        >
          <FormAlert message={form.formState.errors.root?.message} />

          <div className="flex items-center justify-between rounded-none border border-white/8 bg-white/[0.03] p-4">
            <div className="flex items-center gap-3">
              <Armchair className="size-5 shrink-0 text-primary" strokeWidth={1.4} />
              <div>
                <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Currently available
                </p>
                <p className="text-lg font-semibold">{event?.seatsAvailable ?? 0} seats</p>
              </div>
            </div>
            <Plus className="size-4 text-muted-foreground" />
            <div className="text-right">
              <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                New total
              </p>
              <p className="text-lg font-semibold text-primary">{newTotal} seats</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="seats-to-add">Seats to add</Label>
            <Input
              id="seats-to-add"
              type="number"
              min={1}
              step={1}
              className="h-11 border-white/15 bg-black/25"
              aria-invalid={Boolean(form.formState.errors.seats)}
              {...form.register('seats')}
            />
            <FieldError message={form.formState.errors.seats?.message} />
          </div>

          <Separator />

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" className="h-10 rounded-none">
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              className="h-10 font-mono text-[10px] tracking-[0.14em] uppercase"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              {mutation.isPending ? 'Adding…' : 'Add seats'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
