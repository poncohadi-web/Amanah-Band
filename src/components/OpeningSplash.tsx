import { ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { type MouseEvent as ReactMouseEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  AMANAH_LOGO_END_TIP,
  AMANAH_LOGO_SRC,
  AMANAH_LOGO_START_TIP,
  AMANAH_LOGO_VIEWBOX,
  AMANAH_OUTLINE_BAND_LETTERS,
  AMANAH_OUTLINE_COUNTERS,
  AMANAH_OUTLINE_MAIN_CCW,
  AMANAH_OUTLINE_MAIN_CW,
} from '../data/amanahLogoOutline';
import { OpeningAudioState, OpeningSoundPlayer } from '../utils/openingSound';

interface OpeningSplashProps {
  bandName: string;
  slogan?: string;
  onComplete: () => void;
}

const BAND_LETTER_ORDER = [
  { key: 'B', delayClass: 'opening-letter-delay-0' },
  { key: 'A', delayClass: 'opening-letter-delay-1' },
  { key: 'N', delayClass: 'opening-letter-delay-2' },
  { key: 'D', delayClass: 'opening-letter-delay-3' },
] as const;

const HOLD_DURATION_MS = 2950;
const EXIT_DURATION_MS = 680;
const REDUCED_HOLD_MS = 700;
const REDUCED_EXIT_MS = 180;

export function OpeningSplash({ bandName, slogan, onComplete }: OpeningSplashProps) {
  const [isExiting, setIsExiting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [audioState, setAudioState] = useState<OpeningAudioState>('idle');
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const exitingRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const doneTimerRef = useRef<number | null>(null);
  const soundRef = useRef<OpeningSoundPlayer | null>(null);
  const mountedAtRef = useRef<number>(typeof performance !== 'undefined' ? performance.now() : 0);

  const reducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scheduleExitIn = useCallback(
    (delayMs: number, exitFn: () => void) => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      exitTimerRef.current = window.setTimeout(exitFn, delayMs);
    },
    [],
  );

  const triggerExit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setIsExiting(true);

    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }

    soundRef.current?.fadeOut(reducedMotion ? 0.14 : 0.48);

    doneTimerRef.current = window.setTimeout(
      () => onCompleteRef.current(),
      reducedMotion ? REDUCED_EXIT_MS : EXIT_DURATION_MS,
    );
  }, [reducedMotion]);

  const handleUnlockIfBlocked = useCallback(() => {
    if (exitingRef.current || !soundRef.current) return;
    const triggeredLate = soundRef.current.unlockFromGesture();
    if (triggeredLate && !reducedMotion) {
      const elapsed = performance.now() - mountedAtRef.current;
      const remaining = HOLD_DURATION_MS - elapsed;
      if (remaining < 1650) {
        scheduleExitIn(1650, triggerExit);
      }
    }
  }, [reducedMotion, scheduleExitIn, triggerExit]);

  const handleToggleAudio = useCallback(
    (event: ReactMouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      if (exitingRef.current || !soundRef.current) return;
      if (audioState === 'blocked' || audioState === 'idle') {
        handleUnlockIfBlocked();
      } else if (audioState === 'playing') {
        soundRef.current.setMuted(true);
      } else if (audioState === 'muted') {
        soundRef.current.setMuted(false);
      }
    },
    [audioState, handleUnlockIfBlocked],
  );

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const player = new OpeningSoundPlayer({
      startPerfMs: mountedAtRef.current,
      reducedMotion,
      onStateChange: setAudioState,
    });
    soundRef.current = player;
    player.tryAutoplay();

    scheduleExitIn(reducedMotion ? REDUCED_HOLD_MS : HOLD_DURATION_MS, triggerExit);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        triggerExit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      if (doneTimerRef.current !== null) window.clearTimeout(doneTimerRef.current);
      player.dispose();
      soundRef.current = null;
    };
  }, [reducedMotion, scheduleExitIn, triggerExit]);

  const trimmedSlogan = slogan?.trim() || 'Alunan Melodi Autentik, Nuansa Akhlak & Hati';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Animasi pembuka ${bandName}`}
      onPointerDown={
        audioState === 'blocked' || audioState === 'idle' ? handleUnlockIfBlocked : undefined
      }
      className={`opening-splash-root fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#05070D] px-6 select-none ${
        isExiting ? 'opening-splash-exiting pointer-events-none' : ''
      }`}
    >
      {/* Subtle radial stage depth and neutral white backlight behind the logo */}
      <div aria-hidden="true" className="opening-stage-vignette pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="opening-stage-halo pointer-events-none absolute left-1/2 top-1/2" />

      {/* Centered Logo Stage */}
      <div className="opening-logo-stage relative z-10 flex flex-col items-center justify-center w-full">
        <div className="relative w-[min(90vw,740px,112vh)] aspect-[1181/591]">
          {/* Back-layer SVG: soft wide white outline bloom + B A N D luminous outer cradle */}
          <svg
            viewBox={AMANAH_LOGO_VIEWBOX}
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <filter
                id="amanah-bloom-wide"
                filterUnits="userSpaceOnUse"
                x="-80"
                y="-80"
                width="1341"
                height="751"
              >
                <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="blurWide" />
                <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blurMid" />
                <feMerge>
                  <feMergeNode in="blurWide" />
                  <feMergeNode in="blurMid" />
                </feMerge>
              </filter>

              <filter
                id="amanah-bloom-back-tight"
                filterUnits="userSpaceOnUse"
                x="-40"
                y="-40"
                width="1261"
                height="671"
              >
                <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blurSoft" />
                <feMerge>
                  <feMergeNode in="blurSoft" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Ambient white bloom emitted strictly along the traced outer perimeter */}
            <g filter="url(#amanah-bloom-wide)" className="opening-bloom-group">
              <path
                d={AMANAH_OUTLINE_MAIN_CW}
                pathLength={1000}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={11}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opening-draw-cw"
              />
              <path
                d={AMANAH_OUTLINE_MAIN_CCW}
                pathLength={1000}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={11}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opening-draw-ccw"
              />
            </g>

            {/* Steady soft white glow cradle behind "B A N D" so dark glyphs read sharply */}
            <g filter="url(#amanah-bloom-back-tight)" className="opening-band-cradle">
              {BAND_LETTER_ORDER.map(({ key, delayClass }) => {
                const outerPath = AMANAH_OUTLINE_BAND_LETTERS[key][0];
                return (
                  <path
                    key={`cradle-${key}`}
                    d={outerPath}
                    pathLength={100}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={3.6}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    className={`opening-draw-detail ${delayClass}`}
                  />
                );
              })}
            </g>
          </svg>

          {/* Original transparent Amanah Band PNG illuminating inside the white outline */}
          {!imgFailed ? (
            <img
              src={AMANAH_LOGO_SRC}
              alt={`Logo ${bandName}`}
              width={1181}
              height={591}
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="opening-logo-img pointer-events-none absolute inset-0 h-full w-full object-contain"
            />
          ) : (
            <div className="opening-logo-img pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="font-[var(--font-cinzel)] text-3xl sm:text-5xl font-bold tracking-tight text-white">
                {bandName}
              </span>
            </div>
          )}

          {/* Crisp diagonal white specular sheen masked strictly to the logo silhouette */}
          {!imgFailed && (
            <div aria-hidden="true" className="opening-logo-sheen-mask pointer-events-none absolute inset-0 overflow-hidden">
              <div className="opening-logo-sheen-beam absolute -inset-y-8 -left-1/2 w-[55%]" />
            </div>
          )}

          {/* Front-layer SVG: razor-sharp white outline trace, leading comets, flash, and chasing orbit */}
          <svg
            viewBox={AMANAH_LOGO_VIEWBOX}
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible mix-blend-screen"
          >
            <defs>
              <filter
                id="amanah-bloom-tight"
                filterUnits="userSpaceOnUse"
                x="-40"
                y="-40"
                width="1261"
                height="671"
              >
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blurSoft" />
                <feMerge>
                  <feMergeNode in="blurSoft" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <radialGradient id="amanah-spark-grad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.88" />
                <stop offset="62%" stopColor="#E2E8F0" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Primary crisp white outline drawing in twin streams from left tip */}
            <g filter="url(#amanah-bloom-tight)" className="opening-outline-core">
              <path
                d={AMANAH_OUTLINE_MAIN_CW}
                pathLength={1000}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={3.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opening-draw-cw"
              />
              <path
                d={AMANAH_OUTLINE_MAIN_CCW}
                pathLength={1000}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={3.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opening-draw-ccw"
              />

              {/* Inner counters of the two 'a' letters */}
              {AMANAH_OUTLINE_COUNTERS.map((d, index) => (
                <path
                  key={`counter-${index}`}
                  d={d}
                  pathLength={100}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`opening-draw-detail ${
                    index === 0 ? 'opening-counter-delay-0' : 'opening-counter-delay-1'
                  }`}
                />
              ))}

              {/* Staggered crisp white outline on "B A N D" */}
              {BAND_LETTER_ORDER.map(({ key, delayClass }) =>
                AMANAH_OUTLINE_BAND_LETTERS[key].map((d, subIndex) => (
                  <path
                    key={`band-${key}-${subIndex}`}
                    d={d}
                    pathLength={100}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={subIndex === 0 ? 1.85 : 1.05}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`opening-draw-detail ${delayClass}`}
                  />
                )),
              )}
            </g>

            {/* Bright leading white light comets locked to the draw tips */}
            <g filter="url(#amanah-bloom-tight)">
              <path
                d={AMANAH_OUTLINE_MAIN_CW}
                pathLength={1000}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={8.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opening-comet-cw"
              />
              <path
                d={AMANAH_OUTLINE_MAIN_CCW}
                pathLength={1000}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={8.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opening-comet-ccw"
              />
            </g>

            {/* Continuous orbiting pure-white highlight glints gliding around the closed outline */}
            <g filter="url(#amanah-bloom-tight)">
              <path
                d={AMANAH_OUTLINE_MAIN_CW}
                pathLength={1000}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={5.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opening-outline-orbit"
              />
            </g>

            {/* Subtle pure-white ignition spark at leftmost tip */}
            <g transform={`translate(${AMANAH_LOGO_START_TIP.x} ${AMANAH_LOGO_START_TIP.y})`}>
              <circle cx={0} cy={0} r={44} fill="url(#amanah-spark-grad)" className="opening-spark-start" />
            </g>

            {/* Subtle convergence flare where upper and lower beams join at rightmost tip */}
            <g transform={`translate(${AMANAH_LOGO_END_TIP.x} ${AMANAH_LOGO_END_TIP.y})`}>
              <circle cx={0} cy={0} r={56} fill="url(#amanah-spark-grad)" className="opening-spark-end" />
            </g>
          </svg>
        </div>

        {/* Minimal hairline & band slogan */}
        <div className="mt-4 sm:mt-6 flex flex-col items-center gap-3 text-center px-4">
          <div
            aria-hidden="true"
            className="opening-divider-line h-px w-20 bg-gradient-to-r from-transparent via-white/60 to-transparent"
          />
          <p className="opening-slogan-text font-cinzel text-xs sm:text-sm font-bold tracking-[0.04em] leading-relaxed text-white/85 max-w-xl text-balance">
            {trimmedSlogan}
          </p>
        </div>
      </div>

      {/* Discreet audio toggle (handles browser autoplay block gracefully) */}
      {audioState !== 'unsupported' && audioState !== 'idle' && (
        <button
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={handleToggleAudio}
          aria-pressed={audioState === 'playing'}
          aria-label={
            audioState === 'playing'
              ? 'Matikan efek suara pembuka'
              : 'Aktifkan efek suara pembuka'
          }
          className={`opening-skip-btn absolute bottom-5 left-5 sm:bottom-8 sm:left-8 z-20 inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
            audioState === 'blocked'
              ? 'border border-white/25 bg-white/10 text-white hover:bg-white/18'
              : 'text-white/70 hover:text-white hover:bg-white/8'
          }`}
        >
          {audioState === 'playing' ? (
            <>
              <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Bisukan</span>
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Aktifkan suara</span>
            </>
          )}
        </button>
      )}

      {/* Discreet skip control */}
      <button
        type="button"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={triggerExit}
        className="opening-skip-btn absolute bottom-5 right-5 sm:bottom-8 sm:right-8 z-20 inline-flex min-h-[44px] items-center gap-1 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium text-white/70 hover:text-white hover:bg-white/8 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        <span>Lewati</span>
        <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>
    </div>
  );
}
