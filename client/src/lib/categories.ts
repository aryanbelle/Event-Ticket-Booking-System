import { Drama, Music2, Presentation, Trophy } from '@/components/brand/icons';
import type { IconComponent } from '@/components/brand/icons';
import type { EventCategory } from './types';

interface CategoryMeta {
  label: string;
  icon: IconComponent;
  gradient: string;
  soft: string;
}

export const categoryMeta: Record<EventCategory, CategoryMeta> = {
  concert: {
    label: 'Concert',
    icon: Music2,
    gradient: 'from-fuchsia-500 via-purple-700 to-indigo-950',
    soft: 'border-fuchsia-300/20 bg-fuchsia-400/15 text-fuchsia-100',
  },
  conference: {
    label: 'Conference',
    icon: Presentation,
    gradient: 'from-sky-400 via-blue-600 to-slate-950',
    soft: 'border-sky-300/20 bg-sky-400/15 text-sky-100',
  },
  sports: {
    label: 'Sports',
    icon: Trophy,
    gradient: 'from-emerald-400 via-teal-600 to-slate-950',
    soft: 'border-emerald-300/20 bg-emerald-400/15 text-emerald-100',
  },
  theatre: {
    label: 'Theatre',
    icon: Drama,
    gradient: 'from-amber-300 via-orange-600 to-rose-950',
    soft: 'border-amber-300/20 bg-amber-400/15 text-amber-100',
  },
};
