import { ResilientImage } from './ResilientImage';

export const BAND_LOGO_IMAGE = '/src/assets/images/amanah_logo_transparent.png';

interface AnimatedBandLogoProps {
  bandName: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AnimatedBandLogoProps['size']>, string> = {
  sm: 'w-16 h-8',
  md: 'w-32 h-16',
  lg: 'w-44 h-22 sm:w-48 sm:h-24',
};

export function AnimatedBandLogo({
  bandName,
  size = 'md',
  className = '',
}: AnimatedBandLogoProps) {
  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 group ${className}`}>
      {/* Ambient dual-tone stage glow matching cyan & orange logo palette */}
      <div
        aria-hidden="true"
        className="animate-band-logo-aura pointer-events-none absolute -inset-1.5 rounded-full bg-gradient-to-r from-sky-400/35 via-white/25 to-orange-500/35 blur-lg"
      />

      {/* Floating transparent emblem */}
      <div
        className={`animate-band-logo-float relative flex items-center justify-center transition-transform duration-200 ease-out group-hover:scale-105 ${SIZE_CLASSES[size]}`}
      >
        <ResilientImage
          src={BAND_LOGO_IMAGE}
          alt={`Logo ${bandName}`}
          className="w-full h-full object-contain select-none drop-shadow-[0_2px_6px_rgba(255,255,255,0.45)] dark:drop-shadow-[0_2px_10px_rgba(255,255,255,0.35)]"
          fallbackLabel={bandName}
        />
      </div>
    </div>
  );
}
