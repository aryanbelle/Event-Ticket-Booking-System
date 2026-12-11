import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Plus, SearchX, Sparkles } from '@/components/brand/icons';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { EventCard } from '@/components/event/event-card';
import { EventFilters } from '@/components/event/event-filters';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BlurFade } from '@/components/ui/blur-fade';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { getErrorMessage, getEvents, searchEvents } from '@/lib/api';
import { countActiveFilters, emptyEventFilters, toSearchFilters } from '@/lib/event-filters';
import type { EventFilterState } from '@/lib/event-filters';
import { useAuth } from '@/providers/auth-provider';

function EventGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card
          key={index}
          className="h-[24rem] gap-0 overflow-hidden border border-white/12 bg-[#0f0a17] py-0 ring-0"
        >
          <Skeleton className="h-40 rounded-none bg-white/[0.06]" />
          <CardContent className="space-y-4 p-5">
            <Skeleton className="h-6 w-4/5 bg-white/[0.06]" />
            <Skeleton className="h-4 w-3/5 bg-white/[0.05]" />
            <Skeleton className="h-4 w-2/3 bg-white/[0.05]" />
            <div className="flex items-end justify-between pt-4">
              <Skeleton className="h-8 w-24 bg-white/[0.06]" />
              <Skeleton className="h-4 w-20 bg-white/[0.05]" />
            </div>
            <Skeleton className="h-11 w-full bg-white/[0.06]" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function EventsPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<EventFilterState>(emptyEventFilters);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const debouncedName = useDebouncedValue(filters.name, 350);

  const searchFilters = useMemo(
    () => toSearchFilters({ ...filters, name: debouncedName }),
    [filters, debouncedName],
  );
  const hasFilters = Object.keys(searchFilters).length > 0;
  const activeFilterCount = countActiveFilters(filters);

  const filterError = useMemo(() => {
    if (filters.from && filters.to && filters.from > filters.to) {
      return 'From date must be on or before the to date.';
    }

    const min = Number(filters.minPrice);
    const max = Number(filters.maxPrice);

    if (
      filters.minPrice.trim() &&
      filters.maxPrice.trim() &&
      !Number.isNaN(min) &&
      !Number.isNaN(max) &&
      min > max
    ) {
      return 'Minimum price cannot be greater than maximum price.';
    }

    return null;
  }, [filters.from, filters.to, filters.maxPrice, filters.minPrice]);

  const eventsQuery = useQuery({
    queryKey: ['events', hasFilters ? searchFilters : 'upcoming'],
    queryFn: () => (hasFilters ? searchEvents(searchFilters) : getEvents()),
    enabled: !filterError,
    staleTime: 30_000,
  });

  const handleFilterChange = (patch: Partial<EventFilterState>) => {
    setFilters((current) => ({ ...current, ...patch }));
  };

  const handleClear = () => {
    setFilters(emptyEventFilters);
  };

  return (
    <div className="space-y-8">
      <BlurFade>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-[9px] font-semibold tracking-[0.18em] text-foreground uppercase">
              <Sparkles className="size-3.5 text-primary" />
              Discover / Live inventory
            </div>
            <h1 className="mt-4 font-display text-3xl leading-[0.9] tracking-tight sm:text-5xl">
              Find your next <span className="text-primary italic">escape.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Good seats, great stories, zero guesswork. Browse what’s coming up and claim your spot
              before someone else does.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="h-8 gap-1.5 border-emerald-300/30 px-3 text-emerald-200"
            >
              <span className="size-1.5 bg-emerald-400" />
              Live inventory
            </Badge>
            {user?.role === 'admin' && (
              <Button
                asChild
                variant="outline"
                className="h-9 px-4 font-mono text-[10px] tracking-[0.14em] uppercase"
              >
                <Link to="/manage">
                  <Plus className="size-4" />
                  New event
                </Link>
              </Button>
            )}
          </div>
        </div>
      </BlurFade>

      <BlurFade delay={0.05}>
        <div className="border border-white/12 bg-[#0f0a17] p-4 sm:p-5">
          <EventFilters
            filters={filters}
            advancedOpen={advancedOpen}
            activeFilterCount={activeFilterCount}
            resultCount={filterError ? undefined : eventsQuery.data?.length}
            isFetching={eventsQuery.isFetching}
            onChange={handleFilterChange}
            onAdvancedOpenChange={setAdvancedOpen}
            onClear={handleClear}
          />
          {filterError && (
            <p className="mt-3 text-xs text-destructive" role="alert">
              {filterError}
            </p>
          )}
        </div>
      </BlurFade>

      {filterError ? (
        <ErrorState
          title="Those filters don’t quite line up"
          message={filterError}
          onRetry={handleClear}
        />
      ) : eventsQuery.isPending ? (
        <EventGridSkeleton />
      ) : eventsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(eventsQuery.error)}
          onRetry={() => void eventsQuery.refetch()}
        />
      ) : eventsQuery.data.length === 0 ? (
        hasFilters || filters.name ? (
          <EmptyState
            icon={SearchX}
            title="No events matched that search"
            description="Try a different name, venue, or budget. The right night is out there."
            action={
              <Button variant="outline" className="h-10" onClick={handleClear}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={CalendarDays}
            title="The stage is quiet… for now"
            description="No upcoming events have been announced yet. Check back soon — or create the first one if you’re an admin."
            action={
              user?.role === 'admin' ? (
                <Button asChild className="h-10">
                  <Link to="/manage">
                    <Plus className="size-4" />
                    Create an event
                  </Link>
                </Button>
              ) : undefined
            }
          />
        )
      ) : (
        <div>
          <div className="mb-4 flex items-end justify-between gap-3 border-b border-white/12 pb-3">
            <div>
              <p className="font-mono text-[9px] tracking-[0.16em] text-primary uppercase">
                Dispatch / {hasFilters || filters.name ? 'Filtered' : 'Upcoming'}
              </p>
              <h2 className="mt-1 font-display text-2xl leading-none">
                {hasFilters || filters.name ? 'Search results' : 'On the bill'}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {hasFilters || filters.name
                  ? 'Sorted by the soonest start time.'
                  : 'Your next great night, sorted by date.'}
              </p>
            </div>
            <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              {eventsQuery.data.length} {eventsQuery.data.length === 1 ? 'event' : 'events'}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {eventsQuery.data.map((event, index) => (
              <BlurFade key={event.id} delay={Math.min(index, 8) * 0.04}>
                <EventCard event={event} featured={index === 0 && !hasFilters} />
              </BlurFade>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
