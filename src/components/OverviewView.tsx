import { User } from 'firebase/auth';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  Edit3,
  ImagePlus,
  Lock,
  LogIn,
  Maximize2,
  Play,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  BandMember,
  BandProfile,
  FinanceEntry,
  GearItem,
  NavSection,
  ScheduleEvent,
  Setlist,
  Song,
} from '../types/band';
import { formatDateId, formatDuration, formatRupiah } from '../utils/formatters';
import { AnimatedBandLogo } from './AnimatedBandLogo';
import { BandNameText } from './BandNameText';
import { ResilientImage } from './ResilientImage';
import { EventStatusText } from './StatusLabel';

interface OverviewViewProps {
  bandProfile: BandProfile;
  onUpdateBandProfile: (next: BandProfile) => void;
  agendaPosterUrl: string;
  onUpdateAgendaPoster: (nextUrl: string) => void;
  schedules: ScheduleEvent[];
  songs: Song[];
  setlists: Setlist[];
  gear: GearItem[];
  members: BandMember[];
  finance: FinanceEntry[];
  onNavigate: (section: NavSection) => void;
  onCreateSchedule: () => void;
  onOpenStageMode: (setlistId: string) => void;
  currentUser: User | null;
  isSigningIn: boolean;
  onSignIn: () => void;
}

const CATEGORY_TEXT: Record<ScheduleEvent['category'], string> = {
  gig: 'Manggung',
  rehearsal: 'Latihan',
  recording: 'Rekaman / Promo',
};

const SLOGAN_ACCENT_CLASS =
  'font-cinzel text-[11px] sm:text-[12px] font-bold text-[#60A5FA] slogan-thin-gray-outline';

function renderPunctuationWithWhiteParens(text: string) {
  if (!text || (!text.includes('(') && !text.includes(')') && !text.includes('<') && !text.includes('>'))) {
    return text;
  }
  return text.split(/([()<>])/).map((chunk, i) =>
    chunk === '(' || chunk === ')' || chunk === '<' || chunk === '>' ? (
      <span key={i} className="text-white">
        {chunk}
      </span>
    ) : (
      chunk
    ),
  );
}

function renderFormattedSlogan(slogan: string) {
  return slogan.split(/(\s+)/).map((part, idx) => {
    if (!part || /^\s+$/.test(part)) return part;
    const match = part.match(/^([^A-Za-z]*)([A-Za-z]+)(.*)$/);
    if (!match) return <span key={idx}>{renderPunctuationWithWhiteParens(part)}</span>;
    const [, prefix, word, suffix] = match;
    if (word === 'AMANAH') {
      return (
        <span key={idx}>
          {renderPunctuationWithWhiteParens(prefix)}
          <span className={SLOGAN_ACCENT_CLASS}>{word}</span>
          {renderPunctuationWithWhiteParens(suffix)}
        </span>
      );
    }
    if (/^[A-Z]/.test(word)) {
      return (
        <span key={idx}>
          {renderPunctuationWithWhiteParens(prefix)}
          <span className={SLOGAN_ACCENT_CLASS}>{word[0]}</span>
          {word.slice(1)}
          {renderPunctuationWithWhiteParens(suffix)}
        </span>
      );
    }
    return <span key={idx}>{renderPunctuationWithWhiteParens(part)}</span>;
  });
}

function SloganFivePointStar({ reverse = false }: { reverse?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${
        reverse ? 'slogan-star-spin-reverse' : 'slogan-star-spin'
      }`}
    >
      <defs>
        <linearGradient id="slogan-star-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FF8A4C" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.8l3.09 6.26 6.91 1-5 4.87 1.18 6.88L12 17.56l-6.18 3.25L7 13.93 2 9.06l6.91-1L12 1.8z"
        fill="url(#slogan-star-grad)"
        stroke="rgba(255, 255, 255, 0.85)"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function resizePosterImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Gagal membaca file ${file.name}`));
    reader.onload = () => {
      const result = String(reader.result);
      if (file.type === 'image/png' && file.size <= 450 * 1024) {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error(`Format gambar ${file.name} tidak didukung`));
      img.onload = () => {
        const maxDim = 1400;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

function isVideoPosterUrl(url: string): boolean {
  return (
    url.startsWith('data:video/') ||
    /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url.trim())
  );
}

function readVideoAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 4 * 1024 * 1024) {
      reject(new Error('Ukuran video upload langsung maksimal 4 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Gagal membaca file ${file.name}`));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

function getPosterDownloadFilename(url: string, eventTitle?: string): string {
  const baseName = (eventTitle ? `Poster-${eventTitle}` : 'Poster-Amanah-Band')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (url.startsWith('data:')) {
    const match = url.match(/^data:(?:image|video)\/([a-z0-9+.-]+);/i);
    const ext = match ? match[1].replace('jpeg', 'jpg') : isVideoPosterUrl(url) ? 'mp4' : 'png';
    return `${baseName}.${ext}`;
  }
  const cleanUrl = url.split('?')[0].split('#')[0];
  const extMatch = cleanUrl.match(/\.([a-z0-9]+)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : isVideoPosterUrl(url) ? 'mp4' : 'jpg';
  return `${baseName}.${ext}`;
}

export function OverviewView({
  bandProfile,
  onUpdateBandProfile,
  agendaPosterUrl,
  onUpdateAgendaPoster,
  schedules,
  songs,
  setlists,
  gear,
  members,
  finance,
  onNavigate,
  onCreateSchedule,
  onOpenStageMode,
  currentUser,
  isSigningIn,
  onSignIn,
}: OverviewViewProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftProfile, setDraftProfile] = useState<BandProfile>(bandProfile);
  const [isDraggingPoster, setIsDraggingPoster] = useState(false);
  const [isProcessingPoster, setIsProcessingPoster] = useState(false);
  const [posterError, setPosterError] = useState('');
  const [posterPreviewOpen, setPosterPreviewOpen] = useState(false);
  const posterInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!posterPreviewOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPosterPreviewOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [posterPreviewOpen]);

  const handlePosterFile = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const file = Array.from(fileList).find(
      (f) => f.type.startsWith('image/') || f.type.startsWith('video/'),
    );
    if (!file) {
      setPosterError('Pilih file gambar atau video yang valid (JPG, PNG, WebP, MP4).');
      return;
    }
    setPosterError('');
    setIsProcessingPoster(true);
    try {
      const dataUrl = file.type.startsWith('video/')
        ? await readVideoAsDataUrl(file)
        : await resizePosterImage(file);
      onUpdateAgendaPoster(dataUrl);
    } catch (err) {
      setPosterError(err instanceof Error ? err.message : 'Gagal memproses file poster.');
    } finally {
      setIsProcessingPoster(false);
    }
  };

  const upcomingEvents = [...schedules]
    .filter((ev) => ev.status !== 'completed' && ev.status !== 'cancelled')
    .sort((a, b) =>
      `${a.date}T${a.startTime || '00:00'}`.localeCompare(`${b.date}T${b.startTime || '00:00'}`),
    );

  const nextGig = upcomingEvents.find((ev) => ev.category === 'gig') || upcomingEvents[0];
  const rehearsalCount = schedules.filter(
    (ev) => ev.category === 'rehearsal' && ev.status !== 'cancelled',
  ).length;
  const readySongsCount = songs.filter((s) => s.readiness === 'ready').length;
  const packedCount = gear.filter((g) => g.packed).length;

  const totalBalance = finance.reduce(
    (sum, item) => (item.type === 'income' ? sum + item.amount : sum - item.amount),
    0,
  );

  const primarySetlist = setlists[0];
  const songsById = Object.fromEntries(songs.map((s) => [s.id, s]));
  const primarySetlistSongs = primarySetlist
    ? primarySetlist.songIds.map((id) => songsById[id]).filter(Boolean)
    : [];
  const primarySetlistSec = primarySetlistSongs.reduce((acc, s) => acc + s.durationSec, 0);
  const posterDownloadFilename = agendaPosterUrl
    ? getPosterDownloadFilename(agendaPosterUrl, nextGig?.title)
    : '';

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateBandProfile(draftProfile);
    setEditingProfile(false);
  };

  return (
    <div className="space-y-6">
      {/* Studio Split Showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 relative overflow-hidden rounded-xl border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45)] bg-slate-900/80 backdrop-blur-xl min-h-[260px] lg:min-h-[300px]">
          <ResilientImage
            src="/src/assets/images/amanah_band_profile_1796394400821.jpg"
            alt={`Foto ${bandProfile.name}`}
            className="w-full h-full object-cover lg:h-full"
            fallbackLabel={bandProfile.name}
          />
          {/* Alternating stage lights aligned 1:1 with the composite stage photo */}
          <svg
            viewBox="0 0 1280 720"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <defs>
              <radialGradient id="stage-amber-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="28%" stopColor="#FEF08A" stopOpacity="0.95" />
                <stop offset="62%" stopColor="#F59E0B" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="stage-purple-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="30%" stopColor="#E9D5FF" stopOpacity="0.92" />
                <stop offset="65%" stopColor="#A855F7" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#7E22CE" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="stage-cyan-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="32%" stopColor="#BAE6FD" stopOpacity="0.95" />
                <stop offset="68%" stopColor="#38BDF8" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="stage-cyan-beam" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.46" />
                <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="stage-amber-beam" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.34" />
                <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Dimming layer when each group is in its OFF half-cycle */}
            <g className="stage-light-off-a">
              <circle cx="317" cy="14" r="32" fill="rgba(8,10,20,0.88)" />
              <circle cx="812" cy="14" r="32" fill="rgba(8,10,20,0.88)" />
              <circle cx="377" cy="86" r="22" fill="rgba(8,10,20,0.82)" />
              <circle cx="586" cy="85" r="22" fill="rgba(8,10,20,0.82)" />
              <circle cx="870" cy="86" r="22" fill="rgba(8,10,20,0.82)" />
              <circle cx="246" cy="94" r="22" fill="rgba(8,10,20,0.82)" />
              <circle cx="806" cy="95" r="22" fill="rgba(8,10,20,0.82)" />
              <circle cx="403" cy="139" r="18" fill="rgba(8,10,20,0.78)" />
              <circle cx="605" cy="152" r="14" fill="rgba(8,10,20,0.82)" />
              <circle cx="748" cy="139" r="18" fill="rgba(8,10,20,0.78)" />
              <circle cx="804" cy="152" r="14" fill="rgba(8,10,20,0.82)" />
            </g>

            <g className="stage-light-off-b">
              <circle cx="468" cy="14" r="32" fill="rgba(8,10,20,0.88)" />
              <circle cx="961" cy="14" r="32" fill="rgba(8,10,20,0.88)" />
              <circle cx="498" cy="86" r="22" fill="rgba(8,10,20,0.82)" />
              <circle cx="700" cy="86" r="22" fill="rgba(8,10,20,0.82)" />
              <circle cx="974" cy="80" r="22" fill="rgba(8,10,20,0.82)" />
              <circle cx="439" cy="95" r="22" fill="rgba(8,10,20,0.82)" />
              <circle cx="1031" cy="95" r="22" fill="rgba(8,10,20,0.82)" />
              <circle cx="440" cy="152" r="14" fill="rgba(8,10,20,0.82)" />
              <circle cx="557" cy="140" r="18" fill="rgba(8,10,20,0.78)" />
              <circle cx="683" cy="152" r="13" fill="rgba(8,10,20,0.82)" />
              <circle cx="844" cy="139" r="18" fill="rgba(8,10,20,0.78)" />
            </g>

            {/* Glowing ON bursts + stage beams (Group A) */}
            <g className="stage-light-on-a mix-blend-screen">
              <polygon points="300,16 334,16 390,260 245,260" fill="url(#stage-amber-beam)" />
              <polygon points="795,16 829,16 885,260 740,260" fill="url(#stage-amber-beam)" />
              <polygon points="234,94 258,94 165,330 85,310" fill="url(#stage-cyan-beam)" />
              <polygon points="794,95 818,95 895,320 770,320" fill="url(#stage-cyan-beam)" />
              <polygon points="598,152 612,152 628,242 582,242" fill="url(#stage-cyan-beam)" />
              <polygon points="797,152 811,152 827,242 781,242" fill="url(#stage-cyan-beam)" />
              <circle cx="317" cy="14" r="64" fill="url(#stage-amber-glow)" />
              <circle cx="812" cy="14" r="64" fill="url(#stage-amber-glow)" />
              <circle cx="377" cy="86" r="46" fill="url(#stage-purple-glow)" />
              <circle cx="586" cy="85" r="46" fill="url(#stage-purple-glow)" />
              <circle cx="870" cy="86" r="46" fill="url(#stage-purple-glow)" />
              <circle cx="246" cy="94" r="46" fill="url(#stage-cyan-glow)" />
              <circle cx="806" cy="95" r="46" fill="url(#stage-cyan-glow)" />
              <circle cx="403" cy="139" r="32" fill="url(#stage-cyan-glow)" />
              <circle cx="605" cy="152" r="24" fill="url(#stage-cyan-glow)" />
              <circle cx="748" cy="139" r="32" fill="url(#stage-cyan-glow)" />
              <circle cx="804" cy="152" r="24" fill="url(#stage-cyan-glow)" />
            </g>

            {/* Glowing ON bursts + stage beams (Group B) */}
            <g className="stage-light-on-b mix-blend-screen">
              <polygon points="451,16 485,16 540,260 395,260" fill="url(#stage-amber-beam)" />
              <polygon points="944,16 978,16 1035,260 890,260" fill="url(#stage-amber-beam)" />
              <polygon points="427,95 451,95 505,320 385,320" fill="url(#stage-cyan-beam)" />
              <polygon points="1019,95 1043,95 1185,310 1095,330" fill="url(#stage-cyan-beam)" />
              <polygon points="433,152 447,152 462,242 418,242" fill="url(#stage-cyan-beam)" />
              <circle cx="468" cy="14" r="64" fill="url(#stage-amber-glow)" />
              <circle cx="961" cy="14" r="64" fill="url(#stage-amber-glow)" />
              <circle cx="498" cy="86" r="46" fill="url(#stage-purple-glow)" />
              <circle cx="700" cy="86" r="46" fill="url(#stage-purple-glow)" />
              <circle cx="974" cy="80" r="46" fill="url(#stage-purple-glow)" />
              <circle cx="439" cy="95" r="46" fill="url(#stage-cyan-glow)" />
              <circle cx="1031" cy="95" r="46" fill="url(#stage-cyan-glow)" />
              <circle cx="440" cy="152" r="24" fill="url(#stage-cyan-glow)" />
              <circle cx="557" cy="140" r="32" fill="url(#stage-cyan-glow)" />
              <circle cx="683" cy="152" r="21" fill="url(#stage-cyan-glow)" />
              <circle cx="844" cy="139" r="32" fill="url(#stage-cyan-glow)" />
            </g>
          </svg>
          <div
            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute bottom-0 inset-x-0 p-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-300">
                {bandProfile.genre} · Aktif sejak {bandProfile.formedYear}
              </p>
              <div className="inline-flex flex-col items-center text-center max-w-full">
                <h2 className="inline-block text-2xl sm:text-3xl font-bold tracking-[-0.03em] mt-1.5 pt-0.5 text-balance band-hero-cinzel-light">
                  <BandNameText name={bandProfile.name} />
                </h2>
                <div className="text-[9.5px] sm:text-[10.5px] text-slate-200 mt-1 leading-snug max-w-xl inline-flex items-center justify-center gap-1.5">
                  <SloganFivePointStar />
                  <div className="relative inline-block max-w-full align-bottom">
                    <div className="font-medium text-[#FF7A38] slogan-thin-gray-outline slogan-wipe-ltr">
                      {renderFormattedSlogan(
                        bandProfile.slogan || 'Alunan Melodi Autentik, Nuansa Akhlak & Hati',
                      )}
                    </div>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-x-3 -inset-y-1.5 slogan-flash-glow"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-x-2 inset-y-0 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_14%,black_86%,transparent)]"
                    >
                      <span className="block h-full w-full slogan-flash-streak" />
                    </span>
                  </div>
                  <SloganFivePointStar reverse />
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setDraftProfile(bandProfile);
                setEditingProfile(true);
              }}
              aria-label={`Edit profil ${bandProfile.name}`}
              className="self-start sm:self-end rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <AnimatedBandLogo bandName={bandProfile.name} size="md" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Agenda Terdekat
              </h3>
              <button
                type="button"
                onClick={() => {
                  setDraftProfile(bandProfile);
                  setEditingProfile(true);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border border-white/55 dark:border-white/12 bg-white/35 dark:bg-white/6 text-slate-700 dark:text-slate-200 hover:bg-white/65 dark:hover:bg-white/14 hover:text-slate-900 dark:hover:text-white backdrop-blur-sm transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Profil Band</span>
              </button>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row sm:items-stretch gap-4">
              {/* Info Agenda Terdekat */}
              <div className="flex-1 min-w-0 flex flex-col justify-center">
                {nextGig ? (
                  <div className="space-y-2.5">
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {CATEGORY_TEXT[nextGig.category]} · {formatDateId(nextGig.date)}
                    </div>
                    <div className="text-lg font-semibold text-[#EA580C] dark:text-[#FF7A38] leading-snug">
                      {nextGig.title}
                    </div>
                    <div className="text-sm text-slate-700 dark:text-slate-200">
                      Lokasi: {nextGig.venue}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 pt-0.5">
                      <span>
                        {nextGig.startTime
                          ? `Mulai: ${nextGig.startTime} WIB${nextGig.endTimeLabel ? ` s/d ${nextGig.endTimeLabel}` : ''}`
                          : 'Jam belum ditentukan'}
                      </span>
                      {nextGig.soundcheckTime && (
                        <span>Soundcheck: {nextGig.soundcheckTime} WIB</span>
                      )}
                    </div>
                    <div className="pt-0.5">
                      <EventStatusText status={nextGig.status} />
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-slate-600 dark:text-slate-300">
                    Belum ada agenda mendatang. Tambahkan jadwal latihan atau panggung baru.
                  </div>
                )}
              </div>

              {/* Poster / Iklan Image Upload Slot disamping Info Agenda */}
              <div className="w-full sm:w-40 xl:w-44 shrink-0 flex flex-col justify-between gap-2">
                <input
                  ref={posterInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={async (e) => {
                    await handlePosterFile(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />

                {agendaPosterUrl ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setPosterPreviewOpen(true)}
                      className="group relative flex-1 min-h-[140px] w-full overflow-hidden rounded-lg border border-white/60 dark:border-white/15 bg-slate-950/15 dark:bg-slate-950/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      aria-label="Lihat ukuran penuh poster atau iklan"
                    >
                      {isVideoPosterUrl(agendaPosterUrl) ? (
                        <video
                          src={agendaPosterUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          aria-label={nextGig ? `Poster ${nextGig.title}` : 'Poster atau Iklan Acara'}
                          className="w-full h-48 object-contain mx-auto transition-transform duration-200 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <ResilientImage
                          src={agendaPosterUrl}
                          alt={nextGig ? `Poster ${nextGig.title}` : 'Poster atau Iklan Acara'}
                          className="w-full h-48 object-contain mx-auto transition-transform duration-200 group-hover:scale-[1.02]"
                          fallbackLabel="Poster / Iklan"
                        />
                      )}
                    </button>
                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => setPosterPreviewOpen(true)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-white/55 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors whitespace-nowrap"
                      >
                        <Maximize2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>Lihat</span>
                      </button>
                      <button
                        type="button"
                        disabled={isProcessingPoster}
                        onClick={() => posterInputRef.current?.click()}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-white/55 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors disabled:opacity-50 whitespace-nowrap"
                      >
                        <Upload className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{isProcessingPoster ? '...' : 'Ganti'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateAgendaPoster('');
                          setPosterError('');
                        }}
                        className="p-1 rounded-md text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-white/60 dark:hover:bg-white/12 transition-colors shrink-0"
                        aria-label="Hapus gambar poster atau iklan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <a
                      href={agendaPosterUrl}
                      download={posterDownloadFilename}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-md bg-blue-600/90 hover:bg-blue-600 border border-white/25 text-white backdrop-blur-sm transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Download</span>
                    </a>
                  </>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingPoster(true);
                    }}
                    onDragLeave={() => setIsDraggingPoster(false)}
                    onDrop={async (e) => {
                      e.preventDefault();
                      setIsDraggingPoster(false);
                      await handlePosterFile(e.dataTransfer.files);
                    }}
                    onClick={() => !isProcessingPoster && posterInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (!isProcessingPoster) posterInputRef.current?.click();
                      }
                    }}
                    className={`flex-1 min-h-[140px] rounded-lg border border-dashed p-3 flex flex-col items-center justify-center text-center cursor-pointer transition-colors backdrop-blur-sm ${
                      isDraggingPoster
                        ? 'border-blue-500/80 bg-blue-500/15'
                        : 'border-white/60 dark:border-white/20 bg-white/32 dark:bg-white/6 hover:bg-white/50 dark:hover:bg-white/10'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/55 dark:bg-white/10 border border-white/60 dark:border-white/15 flex items-center justify-center text-slate-700 dark:text-slate-200 mb-2">
                      <ImagePlus className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="text-xs font-medium text-slate-800 dark:text-slate-100 leading-snug">
                      {isProcessingPoster ? 'Memproses...' : 'Upload Poster / Iklan'}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                      JPG, PNG, WebP, MP4
                    </p>
                  </div>
                )}

                {posterError && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 leading-tight">
                    {posterError}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-white/45 dark:border-white/10">
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors whitespace-nowrap"
            >
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Kelola Semua Jadwal</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column Operational KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Agenda Mendatang
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {upcomingEvents.length}
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            {rehearsalCount} sesi latihan terjadwal
          </div>
        </div>

        <div className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Repertoar Lagu
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {readySongsCount} / {songs.length}
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Lagu berstatus siap panggung
          </div>
        </div>

        <div className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Kesiapan Load-Out Alat
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {packedCount} / {gear.length}
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Perlengkapan sudah dikemas
          </div>
        </div>

        <div className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Saldo Kas Band</span>
            {!currentUser && <Lock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />}
          </div>
          {currentUser ? (
            <>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {formatRupiah(totalBalance)}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Akumulasi buku kas band
              </div>
            </>
          ) : (
            <div className="mt-2 space-y-2">
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Khusus Personel Login (gmail.com)
              </div>
              <button
                type="button"
                onClick={onSignIn}
                disabled={isSigningIn}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md bg-blue-600/90 hover:bg-blue-600 text-white transition-colors disabled:opacity-60"
              >
                <LogIn className="w-3 h-3" aria-hidden="true" />
                <span>{isSigningIn ? 'Masuk...' : 'Masuk gmail.com'}</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Operational Lists */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Schedule List */}
        <div className="lg:col-span-7 bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-center justify-between gap-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Jadwal Kegiatan Terbaru
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              Lihat Semua
            </button>
          </div>
          {upcomingEvents.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Belum ada jadwal kegiatan. Buat jadwal pertama secara manual apabila ada agenda.
              </p>
              <button
                type="button"
                onClick={onCreateSchedule}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 text-white border border-white/25 backdrop-blur-sm transition-colors"
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>Buat Jadwal Pertama</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/40 dark:divide-white/10">
              {upcomingEvents.slice(0, 4).map((ev) => (
                <div
                  key={ev.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/40 dark:hover:bg-white/8 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                      {formatDateId(ev.date)}
                      {ev.startTime
                        ? ` · ${ev.startTime} WIB${ev.endTimeLabel ? ` – ${ev.endTimeLabel}` : ''}`
                        : ''}{' '}
                      · {CATEGORY_TEXT[ev.category]}
                    </div>
                    <div className="text-sm font-semibold text-[#EA580C] dark:text-[#FF7A38] mt-0.5 truncate">
                      {ev.title}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                      {ev.venue}
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <EventStatusText status={ev.status} />
                    {ev.amount !== 0 && (
                      <span className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {formatRupiah(ev.amount)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Setlist & Quick Stage Launch */}
        <div className="lg:col-span-5 bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-center justify-between gap-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
              {primarySetlist ? primarySetlist.name : 'Setlist Utama'}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('setlist')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              Atur Setlist
            </button>
          </div>

          {primarySetlist && primarySetlistSongs.length > 0 ? (
            <>
              <div className="divide-y divide-white/40 dark:divide-white/10 flex-1">
                {primarySetlistSongs.map((song, idx) => (
                  <div
                    key={`${primarySetlist.id}-${song.id}-${idx}`}
                    className="px-6 py-3 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {song.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                      <span>{song.musicalKey}</span>
                      <span aria-hidden="true">·</span>
                      <span>{song.bpm} BPM</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-6 py-4 bg-white/32 dark:bg-white/5 border-t border-white/45 dark:border-white/10 flex items-center justify-between gap-3">
                <span className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200">
                  {primarySetlistSongs.length} lagu · Total {formatDuration(primarySetlistSec)}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenStageMode(primarySetlist.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900/85 dark:bg-white/85 text-white dark:text-slate-950 border border-white/20 dark:border-white/40 hover:bg-slate-900 dark:hover:bg-white backdrop-blur-sm transition-colors whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Buka Mode Panggung</span>
                </button>
              </div>
            </>
          ) : (
            <div className="p-6 text-sm text-slate-600 dark:text-slate-300">
              Belum ada lagu di dalam setlist utama.
            </div>
          )}
        </div>
      </section>

      {/* Edit Band Profile Modal */}
      {editingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Profil Band
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="px-2 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
              >
                Tutup
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              {currentUser ? (
                <div className="px-3 py-2.5 rounded-lg border border-emerald-500/35 bg-emerald-50/75 dark:bg-emerald-950/35 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span className="truncate">
                    Sudah masuk sebagai{' '}
                    <strong className="font-semibold">
                      {currentUser.displayName || currentUser.email || 'Personil Band'}
                    </strong>
                  </span>
                </div>
              ) : (
                <div className="p-3 rounded-lg border border-blue-500/30 bg-blue-50/75 dark:bg-blue-950/35 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    Masuk dengan akun gmail.com agar perubahan profil band tersinkron ke semua personil.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    disabled={isSigningIn}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0 transition-colors disabled:opacity-60"
                  >
                    <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isSigningIn ? 'Masuk...' : 'Masuk gmail.com'}</span>
                  </button>
                </div>
              )}
              <div className="flex flex-col items-center justify-center py-2">
                <AnimatedBandLogo
                  bandName={draftProfile.name || bandProfile.name}
                  size="lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Nama Band
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={draftProfile.name}
                  onChange={(e) => setDraftProfile({ ...draftProfile, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Genre Musik
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={draftProfile.genre}
                    onChange={(e) => setDraftProfile({ ...draftProfile, genre: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Kota Domisili
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={draftProfile.city}
                    onChange={(e) => setDraftProfile({ ...draftProfile, city: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Slogan Band
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={draftProfile.slogan ?? 'Alunan Melodi Autentik, Nuansa Akhlak & Hati'}
                  onChange={(e) => setDraftProfile({ ...draftProfile, slogan: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Studio Basecamp
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={300}
                  value={draftProfile.basecamp}
                  onChange={(e) => setDraftProfile({ ...draftProfile, basecamp: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div className="pt-4 border-t border-white/45 dark:border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 text-white backdrop-blur-sm transition-colors"
                >
                  Simpan Profil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Poster / Iklan Lightbox Modal */}
      {posterPreviewOpen && agendaPosterUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm"
          onClick={() => setPosterPreviewOpen(false)}
        >
          <div
            className="w-full max-w-3xl bg-white/75 dark:bg-slate-900/80 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.35),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.75),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-white/45 dark:border-white/10 flex items-center justify-between gap-4">
              <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                {nextGig ? `Poster / Iklan — ${nextGig.title}` : 'Poster / Iklan Acara'}
              </h3>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={agendaPosterUrl}
                  download={posterDownloadFilename}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 text-white backdrop-blur-sm transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPosterPreviewOpen(false)}
                  className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                  aria-label="Tutup pratinjau poster"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="bg-slate-950 flex items-center justify-center overflow-hidden p-2 sm:p-4 flex-1 min-h-[260px]">
              {isVideoPosterUrl(agendaPosterUrl) ? (
                <video
                  src={agendaPosterUrl}
                  controls
                  autoPlay
                  loop
                  playsInline
                  aria-label={nextGig ? `Poster ${nextGig.title}` : 'Poster atau Iklan Acara'}
                  className="max-w-full max-h-[75vh] object-contain"
                />
              ) : (
                <ResilientImage
                  src={agendaPosterUrl}
                  alt={nextGig ? `Poster ${nextGig.title}` : 'Poster atau Iklan Acara'}
                  className="max-w-full max-h-[75vh] object-contain"
                  fallbackLabel="Poster / Iklan"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
