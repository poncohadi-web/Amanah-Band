import { ResilientImage } from './ResilientImage';

export const BAND_LOGO_IMAGE = '/src/assets/images/amanah_logo_transparent.png';

interface AnimatedBandLogoProps {
  bandName: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  alternatingColorGlow?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<AnimatedBandLogoProps['size']>, string> = {
  sm: 'w-16 h-8',
  md: 'w-32 h-16',
  lg: 'w-44 h-22 sm:w-48 sm:h-24',
};

const GLOW_FRAME_CLASSES: Record<NonNullable<AnimatedBandLogoProps['size']>, string> = {
  sm: 'w-14 h-14',
  md: 'w-28 h-28',
  lg: 'w-40 h-40 sm:w-44 sm:h-44',
};

const PARTICLE_SIZE_CLASSES: Record<NonNullable<AnimatedBandLogoProps['size']>, { major: string; minor: string }> = {
  sm: { major: 'w-1 h-1', minor: 'w-0.5 h-0.5' },
  md: { major: 'w-1.5 h-1.5', minor: 'w-1 h-1' },
  lg: { major: 'w-2 h-2', minor: 'w-1.5 h-1.5' },
};

export function AnimatedBandLogo({
  bandName,
  size = 'md',
  className = '',
  alternatingColorGlow = false,
}: AnimatedBandLogoProps) {
  const particleSizes = PARTICLE_SIZE_CLASSES[size];

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 group ${className}`}>
      {/* Soft luminous core + bright orbiting light particles around the logo */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${GLOW_FRAME_CLASSES[size]}`}
      >
        <div className="band-logo-bright-core absolute inset-2 rounded-full blur-md" />

        {/* Outer clockwise particle orbit */}
        <div className="band-logo-orbit-cw absolute inset-0">
          <span
            className={`band-logo-particle-white absolute top-0 left-1/2 -translate-x-1/2 rounded-full ${particleSizes.major}`}
          />
          <span
            className={`band-logo-particle-blue absolute top-[15%] right-[14%] rounded-full ${particleSizes.minor}`}
          />
          <span
            className={`band-logo-particle-orange absolute top-1/2 right-0 -translate-y-1/2 rounded-full ${particleSizes.major}`}
          />
          <span
            className={`band-logo-particle-white absolute bottom-[14%] right-[15%] rounded-full ${particleSizes.minor}`}
          />
          <span
            className={`band-logo-particle-blue absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full ${particleSizes.major}`}
          />
          <span
            className={`band-logo-particle-orange absolute top-[16%] left-[14%] rounded-full ${particleSizes.minor}`}
          />
        </div>

        {/* Inner counter-clockwise particle orbit */}
        <div className="band-logo-orbit-ccw absolute inset-2">
          <span
            className={`band-logo-particle-orange absolute top-[8%] left-[18%] rounded-full ${particleSizes.minor}`}
          />
          <span
            className={`band-logo-particle-white absolute bottom-[10%] right-[18%] rounded-full ${particleSizes.major}`}
          />
          <span
            className={`band-logo-particle-blue absolute top-1/2 left-0 -translate-y-1/2 rounded-full ${particleSizes.minor}`}
          />
          <span
            className={`band-logo-particle-white absolute bottom-[12%] left-[20%] rounded-full ${particleSizes.minor}`}
          />
        </div>
      </div>

      {/* Floating transparent emblem */}
      <div
        className={`animate-band-logo-float relative flex items-center justify-center transition-transform duration-200 ease-out group-hover:scale-105 ${SIZE_CLASSES[size]}`}
      >
        {alternatingColorGlow && (
          <>
            <span
              aria-hidden="true"
              className="band-logo-zone-cyan pointer-events-none absolute -left-2 top-0 bottom-0 w-3/5 rounded-full blur-lg"
            />
            <span
              aria-hidden="true"
              className="band-logo-zone-orange pointer-events-none absolute -right-2 top-1 bottom-1 w-3/5 rounded-full blur-lg"
            />
          </>
        )}
        <ResilientImage
          src={BAND_LOGO_IMAGE}
          alt={`Logo ${bandName}`}
          className={`relative w-full h-full object-contain select-none ${
            alternatingColorGlow
              ? 'band-logo-alternate-emblem'
              : 'drop-shadow-[0_0_10px_rgba(255,255,255,0.75)] dark:drop-shadow-[0_0_14px_rgba(186,230,253,0.7)]'
          }`}
          fallbackLabel={bandName}
        />
      </div>
    </div>
  );
}
