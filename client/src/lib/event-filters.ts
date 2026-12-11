import type { EventCategory, SearchFilters } from './types';

export interface EventFilterState {
  name: string;
  venue: string;
  category: EventCategory | 'all';
  from: string;
  to: string;
  minPrice: string;
  maxPrice: string;
}

export const emptyEventFilters: EventFilterState = {
  name: '',
  venue: '',
  category: 'all',
  from: '',
  to: '',
  minPrice: '',
  maxPrice: '',
};

const dateBoundary = (value: string, endOfDay: boolean): string | undefined => {
  if (!value) {
    return undefined;
  }

  const date = new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

export const toSearchFilters = (filters: EventFilterState): SearchFilters => {
  const searchFilters: SearchFilters = {};
  const name = filters.name.trim();
  const venue = filters.venue.trim();
  const minPrice = Number(filters.minPrice);
  const maxPrice = Number(filters.maxPrice);

  if (name) {
    searchFilters.name = name;
  }

  if (venue) {
    searchFilters.venue = venue;
  }

  if (filters.category !== 'all') {
    searchFilters.category = filters.category;
  }

  const from = dateBoundary(filters.from, false);
  const to = dateBoundary(filters.to, true);

  if (from) {
    searchFilters.from = from;
  }

  if (to) {
    searchFilters.to = to;
  }

  if (filters.minPrice.trim() && !Number.isNaN(minPrice)) {
    searchFilters.minPrice = minPrice;
  }

  if (filters.maxPrice.trim() && !Number.isNaN(maxPrice)) {
    searchFilters.maxPrice = maxPrice;
  }

  return searchFilters;
};

export const countActiveFilters = (filters: EventFilterState): number => {
  let count = 0;

  if (filters.venue.trim()) count += 1;
  if (filters.category !== 'all') count += 1;
  if (filters.from) count += 1;
  if (filters.to) count += 1;
  if (filters.minPrice.trim()) count += 1;
  if (filters.maxPrice.trim()) count += 1;

  return count;
};
