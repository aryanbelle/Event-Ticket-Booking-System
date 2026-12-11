import { cn } from '@/lib/utils';
import type { IconComponent } from '@/components/brand/icons';

interface IconSpotlightProps {
  icon: IconComponent;
  tone?: 'primary' | 'destructive';
  className?: string;
}

export function IconSpotlight({ icon: Icon, tone = 'primary', className }: IconSpotlightProps) {
  return (
    <div
      className={cn(
        'relative mx-auto h-32 w-48',
        tone === 'destructive' ? 'text-destructive' : 'text-primary',
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 192 128" fill="none" className="absolute inset-0 size-full">
        <path d="M12 120V58a84 84 0 0 1 168 0v62" stroke="currentColor" strokeOpacity=".18" />
        <path d="M32 120V62a64 64 0 0 1 128 0v58" stroke="currentColor" strokeOpacity=".1" />
        <path
          d="M56 120V66a40 40 0 0 1 80 0v54"
          stroke="currentColor"
          strokeOpacity=".07"
          strokeDasharray="2 5"
        />
        <path
          d="M96 6v12M20 66h12M160 66h12M40 20l8 8M152 20l-8 8M40 110l8-8M152 110l-8-8"
          stroke="currentColor"
          strokeOpacity=".28"
        />
        <path
          d="M96 28l3.5 10.5L110 42l-10.5 3.5L96 56l-3.5-10.5L82 42l10.5-3.5L96 28Z"
          fill="currentColor"
          fillOpacity=".16"
        />
        <path d="M52 104h88M66 110h60" stroke="currentColor" strokeOpacity=".22" />
        <path d="M0 120h192" stroke="currentColor" strokeOpacity=".24" />
      </svg>
      <div className="absolute inset-x-0 top-1/2 grid -translate-y-[42%] place-items-center">
        <Icon className="size-7" />
      </div>
    </div>
  );
}
