import type { ComponentType, ReactNode, SVGProps } from 'react';
import { cn } from '@/lib/utils';

export type IconProps = SVGProps<SVGSVGElement>;

export type IconComponent = ComponentType<IconProps>;

interface IconBaseProps extends IconProps {
  children: ReactNode;
}

const IconBase = ({ children, className, ...props }: IconBaseProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="square"
    strokeLinejoin="miter"
    aria-hidden="true"
    className={cn('size-4 shrink-0', className)}
    {...props}
  >
    {children}
  </svg>
);

export const Sparkles = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M10 3.5l1.5 4.5 4.5 1.5-4.5 1.5L10 15.5l-1.5-4.5L4 9.5l4.5-1.5L10 3.5Z" />
    <path
      d="M17.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"
      fill="currentColor"
      stroke="none"
    />
  </IconBase>
);

export const Star = (props: IconProps) => (
  <IconBase {...props}>
    <path
      d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"
      fill="currentColor"
      stroke="none"
    />
  </IconBase>
);

export const ArrowRight = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 12h15M13 6l6 6-6 6M4 9v6" />
  </IconBase>
);

export const ArrowLeft = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M20 12H5M11 6l-6 6 6 6M20 9v6" />
  </IconBase>
);

export const Menu = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 7h16M4 12h10M4 17h16" />
  </IconBase>
);

export const X = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M5 5l14 14M19 5 5 19" />
  </IconBase>
);

export const Check = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m4 12.5 5 5L20 6" />
  </IconBase>
);

export const Share2 = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="18" cy="5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="19" r="2.5" />
    <path d="m8.3 10.8 7.4-4.3M8.3 13.2l7.4 4.3" />
  </IconBase>
);

export const ChevronDown = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m5 9 7 7 7-7" />
  </IconBase>
);

export const ChevronUp = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m5 15 7-7 7 7" />
  </IconBase>
);

export const ChevronRight = (props: IconProps) => (
  <IconBase {...props}>
    <path d="m9 5 7 7-7 7" />
  </IconBase>
);

export const Search = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="10.5" cy="10.5" r="5.5" />
    <path d="M14.5 14.5 20 20" />
    <path
      d="M10.5 8l.65 1.85L13 10.5l-1.85.65L10.5 13l-.65-1.85L8 10.5l1.85-.65L10.5 8Z"
      fill="currentColor"
      stroke="none"
    />
  </IconBase>
);

export const SearchX = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="10.5" cy="10.5" r="5.5" />
    <path d="M14.5 14.5 20 20M8.5 8.5l4 4m0-4-4 4" />
  </IconBase>
);

export const SlidersHorizontal = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M6 4v6M6 14v6M12 4v10M12 18v2M18 4v3M18 11v9" />
    <path
      d="m6 9 2 2-2 2-2-2 2-2Zm6 4 2 2-2 2-2-2 2-2Zm6-7 2 2-2 2-2-2 2-2Z"
      fill="currentColor"
      stroke="none"
    />
  </IconBase>
);

export const CalendarDays = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 8h16M7 4v3M17 4v3M5 6h14v14H5V6Z" />
    <path d="M8 12h3v3H8v-3Z" fill="currentColor" stroke="none" />
    <path d="M14 12h2M14 15h2" />
  </IconBase>
);

export const CalendarCheck = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 8h16M7 4v3M17 4v3M5 6h14v14H5V6Z" />
    <path d="m8 14 2.5 2.5L16 11" />
  </IconBase>
);

export const MapPin = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Z" />
    <path
      d="M12 6l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9.9-2.4Z"
      fill="currentColor"
      stroke="none"
    />
  </IconBase>
);

export const Ticket = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M5 5h14v4.5a3 3 0 0 0 0 5V19H5v-4.5a3 3 0 0 0 0-5V5Z" />
    <path d="M14 5v14" strokeDasharray="2 3" />
    <path
      d="M9 9.5l.8 2.2 2.2.8-2.2.8L9 15.5l-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"
      fill="currentColor"
      stroke="none"
    />
  </IconBase>
);

export const Users = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="9" cy="8" r="3" />
    <path d="M3.5 19c0-3 2.2-5.2 5.5-5.2s5.5 2.2 5.5 5.2M15 5.5a2.8 2.8 0 0 1 0 5.4M16.5 13.8c2.4.5 4 2.4 4 5.2" />
  </IconBase>
);

export const CreditCard = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 6h16v12H4V6Z" />
    <path d="M4 10h16M7 14h4M15 14h2" />
  </IconBase>
);

export const Zap = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M13 2 5 13h6l-1 9 8-12h-6l1-8Z" />
  </IconBase>
);

export const ShieldCheck = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z" />
    <path d="m8.5 11.5 2.5 2.5 4.5-4.5" />
  </IconBase>
);

export const Loader2 = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 3a9 9 0 1 0 9 9" />
  </IconBase>
);

export const AlertCircle = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 7.5v5.5M12 16.5v.5" />
  </IconBase>
);

export const XCircle = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="12" cy="12" r="8" />
    <path d="m9 9 6 6m0-6-6 6" />
  </IconBase>
);

export const RotateCcw = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" />
  </IconBase>
);

export const Plus = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 4v16M4 12h16" />
  </IconBase>
);

export const Minus = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 12h16" />
  </IconBase>
);

export const LayoutDashboard = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
  </IconBase>
);

export const LogOut = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M9 4H4v16h5M13 8l4 4-4 4M8 12h9" />
  </IconBase>
);

export const UserRound = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M4 21c0-4 3-7 8-7s8 3 8 7" />
  </IconBase>
);

export const Mail = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M3 6h18v12H3V6Z" />
    <path d="m3 7 9 6 9-6" />
  </IconBase>
);

export const Lock = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M6 10h12v10H6V10Z" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" />
  </IconBase>
);

export const Eye = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
    <circle cx="12" cy="12" r="2.5" />
  </IconBase>
);

export const EyeOff = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M3 3l18 18" />
    <path d="M10.6 6.2A10.8 10.8 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.1 3.8M6.6 6.6C3.8 8.6 2 12 2 12s3.5 6 10 6a10 10 0 0 0 4.2-.9" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </IconBase>
);

export const Compass = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="12" cy="12" r="8" />
    <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" fill="currentColor" stroke="none" />
  </IconBase>
);

export const Music2 = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 14v-4M8 17V7M12 20V4M16 17V7M20 14v-4" />
    <path
      d="M18.5 3.5l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6.6-1.7Z"
      fill="currentColor"
      stroke="none"
    />
  </IconBase>
);

export const Presentation = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M9 4h6v6a3 3 0 0 1-6 0V4Z" />
    <path d="M6 10a6 6 0 0 0 12 0M12 16v5M8 21h8" />
  </IconBase>
);

export const Trophy = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
    <path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4M12 14v4M8 21h8M9 18h6v3H9z" />
  </IconBase>
);

export const Drama = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 20V9a8 8 0 0 1 16 0v11M4 20h16" />
    <path d="M8 20V10a4 4 0 0 1 8 0v10" opacity=".35" />
    <path d="M12 6.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" fill="currentColor" stroke="none" />
  </IconBase>
);

export const Armchair = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M6 12V7h12v5M4 12h16v5H4zM6 17v3M18 17v3" />
  </IconBase>
);

export const Pencil = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 20l4-1 11-11-3-3L5 16l-1 4ZM13 6l3 3" />
  </IconBase>
);

export const Trash2 = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
  </IconBase>
);

export const MoreHorizontal = (props: IconProps) => (
  <IconBase {...props}>
    <path
      d="M5 12l1.5 1.5L8 12l-1.5-1.5L5 12ZM11 12l1.5 1.5L14 12l-1.5-1.5L11 12ZM17 12l1.5 1.5L20 12l-1.5-1.5L17 12Z"
      fill="currentColor"
      stroke="none"
    />
  </IconBase>
);

export const Quote = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M5 13h5v5H5v-5Zm0 0c0-3 2-5 5-6M14 13h5v5h-5v-5Zm0 0c0-3 2-5 5-6" />
  </IconBase>
);

export const CircleCheckIcon = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="12" cy="12" r="8" />
    <path d="m8 12 2.5 2.5L16 9" />
  </IconBase>
);

export const InfoIcon = (props: IconProps) => (
  <IconBase {...props}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 11v5M12 8v.5" />
  </IconBase>
);

export const TriangleAlertIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M12 3 2.5 20h19L12 3Z" />
    <path d="M12 9v5M12 17v.5" />
  </IconBase>
);

export const OctagonXIcon = (props: IconProps) => (
  <IconBase {...props}>
    <path d="M8 3h8l5 5v8l-5 5H8l-5-5V8l5-5Z" />
    <path d="m9 9 6 6m0-6-6 6" />
  </IconBase>
);

export const Loader2Icon = Loader2;
export const XIcon = X;
export const CheckIcon = Check;
export const ChevronDownIcon = ChevronDown;
export const ChevronUpIcon = ChevronUp;
export const ChevronRightIcon = ChevronRight;
