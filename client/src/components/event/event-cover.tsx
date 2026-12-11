import { DotPattern } from '@/components/ui/dot-pattern';
import { Badge } from '@/components/ui/badge';
import { categoryMeta } from '@/lib/categories';
import { formatEventDate, formatEventTime } from '@/lib/format';
import type { EventCategory } from '@/lib/types';
import { cn } from '@/lib/utils';

interface EventCoverProps {
  category: EventCategory;
  eventCode: string;
  startsAt?: string;
  className?: string;
  compact?: boolean;
}

export function EventCover({
  category,
  eventCode,
  startsAt,
  className,
  compact = false,
}: EventCoverProps) {
  const meta = categoryMeta[category];
  const Icon = meta.icon;

  return (
    <div
      className={cn(
        'relative isolate overflow-hidden bg-gradient-to-br',
        meta.gradient,
        compact ? 'h-24' : 'h-40',
        className,
      )}
    >
      <DotPattern className="text-white/25" width={20} height={20} cr={1} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-white/10" />
      <Icon
        className="absolute -top-5 -right-4 size-32 rotate-12 text-white/15 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6"
        strokeWidth={1}
      />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-3.5">
        <Badge className={cn('border backdrop-blur-md', meta.soft)}>{meta.label}</Badge>
        <span className="rounded-full bg-black/25 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] text-white/75 backdrop-blur-md">
          {eventCode}
        </span>
      </div>
      {!compact && startsAt && (
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-white/60 uppercase">
              Doors open
            </p>
            <p className="mt-0.5 font-display text-xl leading-none text-white">
              {formatEventDate(startsAt)}
            </p>
          </div>
          <span className="rounded-full bg-black/25 px-2.5 py-1 text-xs font-medium text-white/80 backdrop-blur-md">
            {formatEventTime(startsAt)}
          </span>
        </div>
      )}
    </div>
  );
}
