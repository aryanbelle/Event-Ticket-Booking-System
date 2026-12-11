import { IconSpotlight } from '@/components/brand/icon-spotlight';
import { AlertCircle, RotateCcw } from '@/components/brand/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Something went off-script',
  message,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-destructive/20 bg-destructive/5 px-6 py-12 text-center',
        className,
      )}
    >
      <IconSpotlight icon={AlertCircle} tone="destructive" className="mb-1" />
      <h3 className="font-heading text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{message}</p>
      {onRetry && (
        <Button variant="outline" className="mt-6 h-10 rounded-xl" onClick={onRetry}>
          <RotateCcw className="size-4" />
          Try again
        </Button>
      )}
    </div>
  );
}
