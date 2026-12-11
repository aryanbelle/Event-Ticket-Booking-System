import { IconSpotlight } from '@/components/brand/icon-spotlight';
import type { IconComponent } from '@/components/brand/icons';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: IconComponent;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-3xl border border-dashed border-white/12 bg-white/[0.025] px-6 py-12 text-center',
        className,
      )}
    >
      <IconSpotlight icon={Icon} className="mb-1" />
      <h3 className="font-heading text-lg font-semibold text-foreground">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
