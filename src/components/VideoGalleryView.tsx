import { User } from 'firebase/auth';
import {
  Edit2,
  ExternalLink,
  FileVideo,
  Film,
  Lock,
  LogIn,
  Play,
  Search,
  Trash2,
  Upload,
  Video,
  X,
  Youtube,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DocumentationCategory, VideoItem, VideoSourceType } from '../types/band';
import { formatDateId } from '../utils/formatters';
import { getVideoFileUrl, saveVideoFile } from '../utils/videoStorage';
import { parseYoutubeUrl } from '../utils/youtube';
import { ResilientImage } from './ResilientImage';

interface VideoGalleryViewProps {
  videos: VideoItem[];
  onAddVideo: (video: VideoItem, sessionObjectUrl?: string) => void;
  onUpdateVideo: (video: VideoItem, sessionObjectUrl?: string) => void;
  onDeleteVideo: (video: VideoItem) => void;
  sessionVideoUrls: Record<string, string>;
  modalTriggerCount: number;
  currentUser: User | null;
  isAuthorized: boolean;
  isSigningIn: boolean;
  onSignIn: () => void;
}

const CATEGORY_LABELS: Record<'all' | DocumentationCategory, string> = {
  all: 'Semua',
  gig: 'Manggung',
  rehearsal: 'Latihan',
  backstage: 'Backstage',
  promo: 'Promo & Studio',
};

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function stripFileExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
}

function useResolvedVideoUrl(
  item: VideoItem,
  sessionVideoUrls: Record<string, string>,
): string | null {
  const cached = sessionVideoUrls[item.id] || item.fileUrl || null;
  const [storedUrl, setStoredUrl] = useState<string | null>(null);

  useEffect(() => {
    if (item.sourceType !== 'file' || cached || !item.storageKey) {
      setStoredUrl(null);
      return;
    }
    let cancelled = false;
    let createdUrl: string | null = null;
    getVideoFileUrl(item.storageKey).then((url) => {
      if (cancelled) {
        if (url) URL.revokeObjectURL(url);
        return;
      }
      createdUrl = url;
      setStoredUrl(url);
    });
    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [item.id, item.sourceType, item.storageKey, cached]);

  return cached || storedUrl;
}

export function VideoGalleryView({
  videos,
  onAddVideo,
  onUpdateVideo,
  onDeleteVideo,
  sessionVideoUrls,
  modalTriggerCount,
  currentUser,
  isAuthorized,
  isSigningIn,
  onSignIn,
}: VideoGalleryViewProps) {
  const [filterCat, setFilterCat] = useState<'all' | DocumentationCategory>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | VideoSourceType>('all');
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [lastTrigger, setLastTrigger] = useState(modalTriggerCount);

  if (modalTriggerCount !== lastTrigger) {
    setLastTrigger(modalTriggerCount);
    if (isAuthorized) {
      setEditingVideo(null);
      setIsFormOpen(true);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...videos]
      .filter((item) => (filterCat === 'all' ? true : item.category === filterCat))
      .filter((item) => (sourceFilter === 'all' ? true : item.sourceType === sourceFilter))
      .filter((item) => {
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.notes.toLowerCase().includes(q) ||
          (item.fileName || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [videos, filterCat, sourceFilter, search]);

  const activeVideo = useMemo(
    () => (activeVideoId ? videos.find((v) => v.id === activeVideoId) || null : null),
    [videos, activeVideoId],
  );

  useEffect(() => {
    if (!activeVideo) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideoId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeVideo]);

  return (
    <div className="space-y-5">
      {/* Header Summary Bar */}
      <section className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Upload & Galeri Video
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              · {videos.length} video tersimpan
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Upload rekaman manggung, latihan, atau konten band melalui link YouTube maupun file video dari perangkat.
          </p>
        </div>

        {isAuthorized ? (
          <button
            type="button"
            onClick={() => {
              setEditingVideo(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 backdrop-blur-sm text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Upload Video</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            disabled={isSigningIn}
            title="Hanya email terdaftar (ponco.hadi@gmail.com) yang dapat upload, edit, atau hapus video"
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/55 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-white/80 dark:hover:bg-white/20 backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Lock className="w-4 h-4 shrink-0 text-slate-600 dark:text-slate-300" aria-hidden="true" />
            <span>
              {isSigningIn
                ? 'Masuk...'
                : currentUser
                  ? 'Upload Khusus Email Terdaftar'
                  : 'Login untuk Upload Video'}
            </span>
          </button>
        )}
      </section>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-white/40 dark:bg-slate-900/45 backdrop-blur-lg rounded-lg border border-white/55 dark:border-white/12 shadow-xs overflow-x-auto max-w-full">
          {(['all', 'gig', 'rehearsal', 'backstage', 'promo'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filterCat === cat
                  ? 'bg-white/80 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 border border-white/60 dark:border-white/15 shadow-xs backdrop-blur-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/35 dark:hover:bg-white/8 hover:text-slate-900 dark:hover:text-white border border-transparent'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as 'all' | VideoSourceType)}
            aria-label="Filter sumber video"
            className="px-3 py-2 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/55 dark:bg-slate-950/45 backdrop-blur-md text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">Semua Sumber</option>
            <option value="youtube">Link YouTube</option>
            <option value="file">File Video</option>
          </select>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul, lokasi, atau catatan..."
              aria-label="Cari video"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/55 dark:bg-slate-950/45 backdrop-blur-md text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Video Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl p-10 text-center space-y-3">
          <div className="w-11 h-11 mx-auto rounded-xl bg-white/50 dark:bg-white/8 border border-white/55 dark:border-white/12 flex items-center justify-center text-slate-600 dark:text-slate-300">
            <Video className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            {videos.length === 0
              ? 'Belum ada video yang diupload. Tambahkan link video dari kanal YouTube atau upload file video langsung dari perangkat Anda.'
              : 'Belum ada video yang sesuai dengan filter pencarian.'}
          </p>
          {isAuthorized ? (
            <button
              type="button"
              onClick={() => {
                setEditingVideo(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 backdrop-blur-sm text-white transition-colors whitespace-nowrap"
            >
              <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Upload Video Sekarang</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap disabled:opacity-60"
            >
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isSigningIn
                  ? 'Masuk...'
                  : currentUser
                    ? 'Masuk dengan Email Terdaftar'
                    : 'Login untuk Upload Video'}
              </span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <VideoCard
              key={item.id}
              item={item}
              sessionVideoUrls={sessionVideoUrls}
              canManage={isAuthorized}
              onPlay={() => setActiveVideoId(item.id)}
              onEdit={() => {
                setEditingVideo(item);
                setIsFormOpen(true);
              }}
              onDelete={() => {
                onDeleteVideo(item);
                if (activeVideoId === item.id) setActiveVideoId(null);
              }}
            />
          ))}
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideo && (
        <VideoPlayerModal
          item={activeVideo}
          sessionVideoUrls={sessionVideoUrls}
          onClose={() => setActiveVideoId(null)}
        />
      )}

      {/* Upload / Edit Video Modal */}
      {isFormOpen && isAuthorized && (
        <VideoFormModal
          initial={editingVideo}
          onClose={() => {
            setIsFormOpen(false);
            setEditingVideo(null);
          }}
          onSave={(video, sessionObjectUrl) => {
            if (editingVideo) {
              onUpdateVideo(video, sessionObjectUrl);
            } else {
              onAddVideo(video, sessionObjectUrl);
            }
            setIsFormOpen(false);
            setEditingVideo(null);
          }}
        />
      )}
    </div>
  );
}

function VideoCard({
  item,
  sessionVideoUrls,
  canManage,
  onPlay,
  onEdit,
  onDelete,
}: {
  item: VideoItem;
  sessionVideoUrls: Record<string, string>;
  canManage: boolean;
  onPlay: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const localUrl = useResolvedVideoUrl(item, sessionVideoUrls);
  const ytParsed = useMemo(
    () => (item.sourceType === 'youtube' ? parseYoutubeUrl(item.youtubeUrl) : null),
    [item.sourceType, item.youtubeUrl],
  );
  const ytThumb = ytParsed?.videoId
    ? `https://i.ytimg.com/vi/${ytParsed.videoId}/hqdefault.jpg`
    : '';

  return (
    <article className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl overflow-hidden flex flex-col">
      <button
        type="button"
        onClick={onPlay}
        className="relative aspect-video w-full bg-slate-900 overflow-hidden group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        aria-label={`Putar video ${item.title}`}
      >
        {item.sourceType === 'youtube' ? (
          ytThumb ? (
            <ResilientImage
              src={ytThumb}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
              fallbackLabel={item.title}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-slate-900 text-slate-200 p-4 text-center">
              <Youtube className="w-8 h-8 text-red-500" aria-hidden="true" />
              <span className="text-xs font-medium text-slate-300 line-clamp-1">
                {ytParsed?.kind === 'playlist' ? 'Playlist YouTube' : 'Kanal / Link YouTube'}
              </span>
            </div>
          )
        ) : localUrl ? (
          <video
            src={localUrl}
            preload="metadata"
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-slate-900 text-slate-300 p-4 text-center">
            <Film className="w-8 h-8 text-slate-400" aria-hidden="true" />
            <span className="text-xs text-slate-400 line-clamp-1">
              {item.fileName || 'File Video'}
            </span>
          </div>
        )}

        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="w-11 h-11 rounded-full bg-slate-950/75 group-hover:bg-blue-600/90 border border-white/25 backdrop-blur-sm text-white flex items-center justify-center transition-colors">
            <Play className="w-5 h-5 ml-0.5" />
          </span>
        </div>
      </button>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
            <span className="font-sans">{CATEGORY_LABELS[item.category]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-sans">
              {item.sourceType === 'youtube' ? 'Link YouTube' : 'File Video'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatDateId(item.date)}</span>
          </div>
          <h3 className="text-base font-semibold text-[#EA580C] dark:text-[#FF7A38] mt-1 line-clamp-1">
            {item.title}
          </h3>
          {(item.location || item.fileSize) && (
            <div className="text-xs text-slate-700 dark:text-slate-200 mt-0.5 truncate">
              {[item.location, item.fileSize ? formatFileSize(item.fileSize) : '']
                .filter(Boolean)
                .join(' · ')}
            </div>
          )}
          {item.notes && (
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
              {item.notes}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-white/45 dark:border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onPlay}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              Putar Video
            </button>
            {item.sourceType === 'youtube' && ytParsed?.valid && ytParsed.normalizedUrl && (
              <a
                href={ytParsed.normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 hover:underline whitespace-nowrap"
              >
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                <span>YouTube</span>
              </a>
            )}
          </div>

          {canManage && (
            <div className="inline-flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onEdit}
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                aria-label={`Edit ${item.title}`}
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                aria-label={`Hapus ${item.title}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function VideoPlayerModal({
  item,
  sessionVideoUrls,
  onClose,
}: {
  item: VideoItem;
  sessionVideoUrls: Record<string, string>;
  onClose: () => void;
}) {
  const localUrl = useResolvedVideoUrl(item, sessionVideoUrls);
  const ytParsed = useMemo(
    () => (item.sourceType === 'youtube' ? parseYoutubeUrl(item.youtubeUrl) : null),
    [item.sourceType, item.youtubeUrl],
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-white/45 dark:border-white/10 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums truncate">
              <span className="font-sans">{CATEGORY_LABELS[item.category]}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-sans">
                {item.sourceType === 'youtube' ? 'Link YouTube' : 'File Video'}
              </span>
              <span aria-hidden="true"> · </span>
              <span>{formatDateId(item.date)}</span>
              {item.location ? ` · ${item.location}` : ''}
            </div>
            <h3 className="text-base font-semibold text-[#EA580C] dark:text-[#FF7A38] truncate mt-0.5">
              {item.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {item.sourceType === 'youtube' && ytParsed?.valid && ytParsed.normalizedUrl && (
              <a
                href={ytParsed.normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-red-600/90 hover:bg-red-600 border border-white/25 backdrop-blur-sm text-white transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Buka YouTube</span>
              </a>
            )}
            {item.sourceType === 'file' && localUrl && (
              <a
                href={localUrl}
                download={item.fileName || `${item.title}.mp4`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors whitespace-nowrap"
              >
                <span>Unduh File</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
              aria-label="Tutup pemutar video"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-black flex items-center justify-center aspect-video w-full">
          {item.sourceType === 'youtube' ? (
            ytParsed?.embedUrl ? (
              <iframe
                src={ytParsed.embedUrl}
                title={item.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="p-8 text-center space-y-3 text-slate-200">
                <Youtube className="w-10 h-10 text-red-500 mx-auto" aria-hidden="true" />
                <p className="text-sm text-slate-300">
                  Tautan kanal YouTube tidak mendukung pemutaran langsung di halaman ini.
                </p>
                {ytParsed?.normalizedUrl && (
                  <a
                    href={ytParsed.normalizedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-red-600/90 hover:bg-red-600 border border-white/25 text-white transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buka Halaman Kanal di YouTube</span>
                  </a>
                )}
              </div>
            )
          ) : localUrl ? (
            <video
              src={localUrl}
              controls
              autoPlay
              playsInline
              className="w-full h-full max-h-[70vh]"
            />
          ) : (
            <div className="p-8 text-center space-y-2 text-slate-300">
              <FileVideo className="w-10 h-10 text-slate-400 mx-auto" aria-hidden="true" />
              <p className="text-sm">
                File video tidak ditemukan di penyimpanan browser ini. Silakan upload ulang file jika dibuka dari perangkat berbeda.
              </p>
            </div>
          )}
        </div>

        {item.notes && (
          <div className="px-5 py-3.5 border-t border-white/45 dark:border-white/10 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {item.notes}
          </div>
        )}
      </div>
    </div>
  );
}

function VideoFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial: VideoItem | null;
  onClose: () => void;
  onSave: (video: VideoItem, sessionObjectUrl?: string) => void;
}) {
  const [sourceType, setSourceType] = useState<VideoSourceType>(initial?.sourceType ?? 'youtube');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<DocumentationCategory>(initial?.category ?? 'gig');
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState(initial?.location ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [youtubeUrl, setYoutubeUrl] = useState(initial?.youtubeUrl ?? '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [existingFileName, setExistingFileName] = useState(initial?.fileName ?? '');
  const [existingFileSize, setExistingFileSize] = useState(initial?.fileSize);
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const parsedYoutube = useMemo(() => parseYoutubeUrl(youtubeUrl), [youtubeUrl]);

  const handleSelectedFile = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    if (!file.type.startsWith('video/')) {
      setError('Pilih file video yang valid (MP4, WebM, MOV, MKV).');
      return;
    }
    setError('');
    setSelectedFile(file);
    setExistingFileName(file.name);
    setExistingFileSize(file.size);
    if (!title.trim()) {
      setTitle(stripFileExtension(file.name) || 'Video Dokumentasi');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (sourceType === 'youtube') {
      const parsed = parseYoutubeUrl(youtubeUrl);
      if (!parsed.valid || !parsed.normalizedUrl) {
        setError(parsed.error || 'Masukkan tautan YouTube yang valid.');
        return;
      }
      const item: VideoItem = {
        id: initial?.id ?? `vid-${Date.now()}`,
        title: title.trim() || 'Video YouTube Amanah Band',
        category,
        date,
        location: location.trim(),
        notes: notes.trim(),
        sourceType: 'youtube',
        youtubeUrl: parsed.normalizedUrl,
      };
      onSave(item);
      return;
    }

    // Local video file mode
    if (!selectedFile && !(initial?.sourceType === 'file' && (initial?.storageKey || initial?.fileUrl))) {
      setError('Silakan pilih file video dari perangkat terlebih dahulu.');
      return;
    }

    const id = initial?.id ?? `vid-${Date.now()}`;
    const storageKey = selectedFile ? `video-${id}` : initial?.storageKey;
    const fileUrl = selectedFile ? undefined : initial?.fileUrl;
    let sessionObjectUrl: string | undefined;

    setIsSaving(true);
    try {
      if (selectedFile && storageKey) {
        sessionObjectUrl = URL.createObjectURL(selectedFile);
        try {
          await saveVideoFile(storageKey, selectedFile);
        } catch {
          // Keep sessionObjectUrl even if IndexedDB storage quota/availability fails
        }
      }

      const item: VideoItem = {
        id,
        title: title.trim() || stripFileExtension(existingFileName) || 'Video Dokumentasi',
        category,
        date,
        location: location.trim(),
        notes: notes.trim(),
        sourceType: 'file',
        fileName: selectedFile?.name ?? existingFileName,
        fileSize: selectedFile?.size ?? existingFileSize,
        mimeType: selectedFile?.type ?? initial?.mimeType,
        storageKey,
        fileUrl,
      };
      onSave(item, sessionObjectUrl);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {initial ? 'Edit Video' : 'Upload Video'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
          >
            Tutup
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* Source Type Segmented Switcher */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Sumber Video
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-white/40 dark:bg-slate-900/45 backdrop-blur-lg rounded-lg border border-white/55 dark:border-white/12 shadow-xs">
              <button
                type="button"
                onClick={() => {
                  setSourceType('youtube');
                  setError('');
                }}
                className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  sourceType === 'youtube'
                    ? 'bg-white/80 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 border border-white/60 dark:border-white/15 shadow-xs backdrop-blur-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/35 dark:hover:bg-white/8 hover:text-slate-900 dark:hover:text-white border border-transparent'
                }`}
              >
                <Youtube className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
                <span>Link YouTube</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceType('file');
                  setError('');
                }}
                className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  sourceType === 'file'
                    ? 'bg-white/80 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 border border-white/60 dark:border-white/15 shadow-xs backdrop-blur-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/35 dark:hover:bg-white/8 hover:text-slate-900 dark:hover:text-white border border-transparent'
                }`}
              >
                <FileVideo className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span>File Video</span>
              </button>
            </div>
          </div>

          {sourceType === 'youtube' ? (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Link Video, Playlist, atau Kanal YouTube
                </label>
                <input
                  type="text"
                  value={youtubeUrl}
                  onChange={(e) => {
                    setYoutubeUrl(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {youtubeUrl.trim() && parsedYoutube.valid && parsedYoutube.embedUrl && (
                <div className="aspect-video w-full overflow-hidden rounded-lg border border-white/55 dark:border-white/15 bg-black">
                  <iframe
                    src={parsedYoutube.embedUrl}
                    title="Preview Video YouTube"
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Pilih atau Tarik File Video (MP4, WebM, MOV)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={(e) => {
                  handleSelectedFile(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleSelectedFile(e.dataTransfer.files);
                }}
                className={`rounded-xl border border-dashed p-5 text-center space-y-2.5 backdrop-blur-sm transition-colors ${
                  isDragging
                    ? 'border-blue-500/80 bg-blue-500/15'
                    : 'border-white/60 dark:border-white/18 bg-white/40 dark:bg-white/6'
                }`}
              >
                <div className="w-10 h-10 mx-auto rounded-lg bg-white/55 dark:bg-white/10 border border-white/55 dark:border-white/12 flex items-center justify-center text-slate-700 dark:text-slate-200">
                  <FileVideo className="w-5 h-5" aria-hidden="true" />
                </div>
                {existingFileName ? (
                  <div className="space-y-0.5">
                    <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate max-w-xs mx-auto">
                      {existingFileName}
                    </div>
                    {existingFileSize && (
                      <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {formatFileSize(existingFileSize)}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Pilih file video langsung dari komputer atau HP Anda.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900/85 dark:bg-white/85 text-white dark:text-slate-950 border border-white/20 dark:border-white/40 hover:bg-slate-900 dark:hover:bg-white backdrop-blur-sm transition-colors whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{existingFileName ? 'Ganti File Video' : 'Pilih File Video'}</span>
                </button>
              </div>
            </div>
          )}

          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

          <div>
            <label className="block text-xs font-medium text-[#EA580C] dark:text-[#FF7A38] mb-1">
              Judul Video
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Live Panggung Pentas Seni HUT RI ke-81"
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentationCategory)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="gig">Manggung</option>
                <option value="rehearsal">Latihan</option>
                <option value="backstage">Backstage</option>
                <option value="promo">Promo & Studio</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Tanggal
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Lokasi / Nama Acara (Opsional)
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Contoh: Grand Permata Residence Blok M8"
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Catatan (Opsional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan momen, kualitas audio, atau detail penampilan..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="pt-4 border-t border-white/45 dark:border-white/10 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 backdrop-blur-sm disabled:opacity-50 text-white transition-colors"
            >
              {isSaving ? 'Menyimpan...' : initial ? 'Simpan Perubahan' : 'Simpan Video'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
