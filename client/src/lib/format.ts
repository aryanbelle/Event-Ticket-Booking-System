import { format, isValid } from 'date-fns';
import type { EventCategory } from './types';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

export const formatPrice = (value: number): string => currencyFormatter.format(value);

export const formatEventDate = (value: string): string => {
  const date = new Date(value);
  return isValid(date) ? format(date, 'EEE, d MMM') : 'Date TBA';
};

export const formatEventTime = (value: string): string => {
  const date = new Date(value);
  return isValid(date) ? format(date, 'h:mm a') : '';
};

export const formatFullDateTime = (value: string): string => {
  const date = new Date(value);
  return isValid(date) ? format(date, 'EEEE, d MMMM yyyy • h:mm a') : 'Date TBA';
};

export const formatShortDateTime = (value: string): string => {
  const date = new Date(value);
  return isValid(date) ? format(date, 'd MMM yyyy • h:mm a') : 'Date TBA';
};

export const formatDateOnly = (value: string): string => {
  const date = new Date(value);
  return isValid(date) ? format(date, 'd MMM yyyy') : 'Date TBA';
};

export const toDateTimeLocal = (value: string | Date): string => {
  const date = value instanceof Date ? value : new Date(value);

  if (!isValid(date)) {
    return '';
  }

  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
};

export const toDateInput = (value: string | Date): string => {
  const date = value instanceof Date ? value : new Date(value);
  return isValid(date) ? format(date, 'yyyy-MM-dd') : '';
};

export const getInitials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'SP';

export const isUpcoming = (value: string): boolean => {
  const date = new Date(value);
  return isValid(date) && date.getTime() > Date.now();
};

export const categoryLabel: Record<EventCategory, string> = {
  concert: 'Concert',
  conference: 'Conference',
  sports: 'Sports',
  theatre: 'Theatre',
};

export const categoryGradient: Record<EventCategory, string> = {
  concert: 'from-fuchsia-500 via-purple-700 to-indigo-950',
  conference: 'from-sky-400 via-blue-600 to-slate-950',
  sports: 'from-emerald-400 via-teal-600 to-slate-950',
  theatre: 'from-amber-300 via-orange-600 to-rose-950',
};
