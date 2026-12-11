import { AnimatePresence, motion } from 'motion/react';
import { Loader2, Search, SlidersHorizontal, X } from '@/components/brand/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { categoryMeta } from '@/lib/categories';
import type { EventFilterState } from '@/lib/event-filters';
import { EVENT_CATEGORIES } from '@/lib/types';
import { cn } from '@/lib/utils';

interface EventFiltersProps {
  filters: EventFilterState;
  advancedOpen: boolean;
  activeFilterCount: number;
  resultCount?: number;
  isFetching: boolean;
  onChange: (patch: Partial<EventFilterState>) => void;
  onAdvancedOpenChange: (open: boolean) => void;
  onClear: () => void;
}

export function EventFilters({
  filters,
  advancedOpen,
  activeFilterCount,
  resultCount,
  isFetching,
  onChange,
  onAdvancedOpenChange,
  onClear,
}: EventFiltersProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filters.name}
            onChange={(event) => onChange({ name: event.target.value })}
            placeholder="Search events by name…"
            aria-label="Search events by name"
            className="h-12 border-white/15 bg-black/25 pr-10 pl-11 text-base focus-visible:bg-black/40"
          />
          {filters.name && (
            <button
              type="button"
              onClick={() => onChange({ name: '' })}
              className="absolute top-1/2 right-3 grid size-6 -translate-y-1/2 place-items-center text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-12 px-4 font-mono text-[10px] tracking-[0.16em] uppercase"
          onClick={() => onAdvancedOpenChange(!advancedOpen)}
          aria-expanded={advancedOpen}
        >
          <SlidersHorizontal className="size-4" />
          Filters
          {activeFilterCount > 0 && (
            <Badge className="ml-1 border-paper bg-paper text-ink">{activeFilterCount}</Badge>
          )}
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => onChange({ category: 'all' })}
          className={cn(
            'inline-flex h-9 shrink-0 items-center gap-2 border px-3 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-all',
            filters.category === 'all'
              ? 'border-paper bg-paper text-ink'
              : 'border-white/12 text-muted-foreground hover:border-white/30 hover:text-foreground',
          )}
        >
          All events
        </button>
        {EVENT_CATEGORIES.map((category) => {
          const meta = categoryMeta[category];
          const Icon = meta.icon;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onChange({ category })}
              className={cn(
                'inline-flex h-9 shrink-0 items-center gap-2 border px-3 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-all',
                filters.category === category
                  ? 'border-paper bg-paper text-ink'
                  : 'border-white/12 text-muted-foreground hover:border-white/30 hover:text-foreground',
              )}
            >
              <Icon className="size-3.5" />
              {meta.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence initial={false}>
        {advancedOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="grid gap-4 border border-white/12 bg-black/20 p-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="filter-venue" className="data-label">
                  Venue
                </Label>
                <Input
                  id="filter-venue"
                  value={filters.venue}
                  onChange={(event) => onChange({ venue: event.target.value })}
                  placeholder="Any venue"
                  className="h-10 border-white/15 bg-black/25"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="filter-from" className="data-label">
                  From date
                </Label>
                <Input
                  id="filter-from"
                  type="date"
                  value={filters.from}
                  onChange={(event) => onChange({ from: event.target.value })}
                  className="h-10 border-white/15 bg-black/25"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="filter-to" className="data-label">
                  To date
                </Label>
                <Input
                  id="filter-to"
                  type="date"
                  value={filters.to}
                  onChange={(event) => onChange({ to: event.target.value })}
                  className="h-10 border-white/15 bg-black/25"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="filter-min-price" className="data-label">
                  Min price (₹)
                </Label>
                <Input
                  id="filter-min-price"
                  type="number"
                  min={0}
                  value={filters.minPrice}
                  onChange={(event) => onChange({ minPrice: event.target.value })}
                  placeholder="0"
                  className="h-10 border-white/15 bg-black/25"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="filter-max-price" className="data-label">
                  Max price (₹)
                </Label>
                <Input
                  id="filter-max-price"
                  type="number"
                  min={0}
                  value={filters.maxPrice}
                  onChange={(event) => onChange({ maxPrice: event.target.value })}
                  placeholder="Any"
                  className="h-10 border-white/15 bg-black/25"
                />
              </div>
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="ghost"
                  className="h-10 w-full justify-start text-muted-foreground hover:text-foreground"
                  onClick={onClear}
                >
                  <X className="size-4" />
                  Clear all filters
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-h-5 items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
        {typeof resultCount === 'number' && (
          <span>
            {resultCount} {resultCount === 1 ? 'event' : 'events'} found
          </span>
        )}
        {isFetching && <Loader2 className="size-3.5 animate-spin text-primary" />}
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="ml-auto text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
          >
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
