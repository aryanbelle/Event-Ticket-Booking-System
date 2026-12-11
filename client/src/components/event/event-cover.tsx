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
      <div className="absolute inset-0 opacity-20 [background-image:repeating-linear-gradient(135deg,white_0,white_1px,transparent_1px,transparent_10px)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />
      <Icon
        className="absolute -right-4 -bottom-6 size-36 rotate-[-8deg] text-white/15 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[-4deg]"
        strokeWidth={0.8}
      />
      <span className="absolute -bottom-2 left-2 font-display text-[3.4rem] leading-none tracking-tight text-white/[0.08] italic select-none">
        {meta.label}
      </span>
      <span className="absolute top-2 left-2 size-3 border-t border-l border-white/35" />
      <span className="absolute right-2 bottom-2 size-3 border-r border-b border-white/35" />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-3.5">
        <Badge className={cn('border', meta.soft)}>{meta.label}</Badge>
        <span className="border border-white/20 bg-black/35 px-2 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] text-white/75">
          {eventCode}
        </span>
      </div>
      {!compact && startsAt && (
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 border-t border-white/20 p-3.5 pt-2.5">
          <div>
            <p className="font-mono text-[9px] font-semibold tracking-[0.18em] text-white/60 uppercase">
              Doors open
            </p>
            <p className="mt-0.5 font-display text-xl leading-none text-white">
              {formatEventDate(startsAt)}
            </p>
          </div>
          <span className="border border-white/20 bg-black/35 px-2 py-1 font-mono text-[10px] font-semibold tracking-[0.12em] text-white/80">
            {formatEventTime(startsAt)}
          </span>
        </div>
      )}
    </div>
  );
}
