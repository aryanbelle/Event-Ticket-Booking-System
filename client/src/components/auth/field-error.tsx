import { AlertCircle } from '@/components/brand/icons';

export function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-xs text-destructive">{message}</p>;
}

export function FormAlert({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <div className="flex items-start gap-2.5 rounded-none border border-destructive/20 bg-destructive/8 p-3 text-sm text-destructive">
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <p>{message}</p>
    </div>
  );
}
