import { User } from 'firebase/auth';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Edit2,
  ImagePlus,
  Lock,
  LogIn,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DocumentationCategory, DocumentationPhoto } from '../types/band';
import { formatDateId } from '../utils/formatters';
import { ResilientImage } from './ResilientImage';

interface DocumentationViewProps {
  photos: DocumentationPhoto[];
  onAddPhotos: (items: Omit<DocumentationPhoto, 'id'>[]) => void;
  onUpdatePhoto: (item: DocumentationPhoto) => void;
  onDeletePhoto: (id: string) => void;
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

export function DocumentationView({
  photos,
  onAddPhotos,
  onUpdatePhoto,
  onDeletePhoto,
  modalTriggerCount,
  currentUser,
  isAuthorized,
  isSigningIn,
  onSignIn,
}: DocumentationViewProps) {
  const [filterCat, setFilterCat] = useState<'all' | DocumentationCategory>('all');
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<DocumentationPhoto | null>(null);
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [lastTrigger, setLastTrigger] = useState(modalTriggerCount);

  if (modalTriggerCount !== lastTrigger) {
    setLastTrigger(modalTriggerCount);
    if (isAuthorized) {
      setEditingPhoto(null);
      setIsFormOpen(true);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...photos]
      .filter((item) => (filterCat === 'all' ? true : item.category === filterCat))
      .filter((item) => {
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.caption.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [photos, filterCat, search]);

  const lightboxIndex = useMemo(
    () => (lightboxId ? filtered.findIndex((item) => item.id === lightboxId) : -1),
    [filtered, lightboxId],
  );
  const lightboxPhoto = lightboxIndex >= 0 ? filtered[lightboxIndex] : null;

  useEffect(() => {
    if (!lightboxPhoto) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxId(null);
      } else if (e.key === 'ArrowLeft' && lightboxIndex > 0) {
        setLightboxId(filtered[lightboxIndex - 1].id);
      } else if (e.key === 'ArrowRight' && lightboxIndex < filtered.length - 1) {
        setLightboxId(filtered[lightboxIndex + 1].id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxPhoto, lightboxIndex, filtered]);

  return (
    <div className="space-y-5">
      {/* Header Summary Bar */}
      <section className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Galeri Foto Dokumentasi
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              · {photos.length} foto tersimpan
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Arsip momen manggung, latihan rutin, backstage, dan sesi promo Amanah Band.
          </p>
        </div>

        {isAuthorized ? (
          <button
            type="button"
            onClick={() => {
              setEditingPhoto(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 text-white shadow-sm backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Upload Foto</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            disabled={isSigningIn}
            title="Hanya email terdaftar (ponco.hadi@gmail.com) yang dapat upload, edit, atau hapus foto"
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/55 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-white/80 dark:hover:bg-white/20 backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Lock className="w-4 h-4 shrink-0 text-slate-600 dark:text-slate-300" aria-hidden="true" />
            <span>
              {isSigningIn
                ? 'Masuk...'
                : currentUser
                  ? 'Upload Khusus Email Terdaftar'
                  : 'Login untuk Upload Foto'}
            </span>
          </button>
        )}
      </section>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-white/40 dark:bg-slate-900/45 backdrop-blur-lg rounded-lg border border-white/55 dark:border-white/12 shadow-xs overflow-x-auto max-w-full">
          {(['all', 'gig', 'rehearsal', 'backstage', 'promo'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filterCat === cat
                  ? 'bg-white/80 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 border border-white/60 dark:border-white/15 shadow-xs backdrop-blur-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/35 dark:hover:bg-white/8 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul, lokasi, atau catatan..."
            aria-label="Cari foto dokumentasi"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/55 dark:bg-slate-950/45 backdrop-blur-md text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Gallery Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl p-10 text-center space-y-3">
          <div className="w-11 h-11 mx-auto rounded-xl bg-white/55 dark:bg-white/10 border border-white/55 dark:border-white/15 flex items-center justify-center text-slate-600 dark:text-slate-300">
            <Camera className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            {photos.length === 0
              ? 'Belum ada foto dokumentasi. Upload foto manggung, latihan, atau backstage untuk mulai mengarsipkan momen band.'
              : 'Belum ada foto dokumentasi yang sesuai dengan filter pencarian.'}
          </p>
          {isAuthorized ? (
            <button
              type="button"
              onClick={() => {
                setEditingPhoto(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 text-white backdrop-blur-sm transition-colors whitespace-nowrap"
            >
              <ImagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Upload Foto Dokumentasi</span>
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
                    : 'Login untuk Upload Foto'}
              </span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => setLightboxId(item.id)}
                className="relative aspect-[4/3] w-full bg-slate-100/50 dark:bg-slate-800/50 overflow-hidden group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                aria-label={`Lihat foto ${item.title}`}
              >
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.title}
                  className={`w-full h-full transition-transform duration-200 group-hover:scale-[1.02] ${
                    item.id === 'doc-logo-amanah'
                      ? 'object-contain bg-white p-2'
                      : 'object-cover object-top'
                  }`}
                  fallbackLabel={item.title}
                />
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                    <span className="font-sans">{CATEGORY_LABELS[item.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDateId(item.date)}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#EA580C] dark:text-[#FF7A38] mt-1 line-clamp-1">
                    {item.title}
                  </h3>
                  {item.location && (
                    <div className="text-xs text-slate-700 dark:text-slate-200 mt-0.5 truncate">
                      {item.location}
                    </div>
                  )}
                  {item.caption && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
                      {item.caption}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-white/45 dark:border-white/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setLightboxId(item.id)}
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                  >
                    Lihat Penuh
                  </button>
                  {isAuthorized && (
                    <div className="inline-flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPhoto(item);
                          setIsFormOpen(true);
                        }}
                        className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                        aria-label={`Edit ${item.title}`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeletePhoto(item.id);
                          if (lightboxId === item.id) setLightboxId(null);
                        }}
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
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox Viewer */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm"
          onClick={() => setLightboxId(null)}
        >
          <div
            className="w-full max-w-4xl bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.7),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-white/45 dark:border-white/10 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums truncate">
                  <span className="font-sans">{CATEGORY_LABELS[lightboxPhoto.category]}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{formatDateId(lightboxPhoto.date)}</span>
                  {lightboxPhoto.location ? ` · ${lightboxPhoto.location}` : ''}
                </div>
                <h3 className="text-base font-semibold text-[#EA580C] dark:text-[#FF7A38] truncate mt-0.5">
                  {lightboxPhoto.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 hidden sm:inline">
                  {lightboxIndex + 1} / {filtered.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxId(null)}
                  className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
                  aria-label="Tutup pratinjau foto"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative bg-slate-950 flex items-center justify-center overflow-hidden flex-1 min-h-[260px]">
              <ResilientImage
                src={lightboxPhoto.imageUrl}
                alt={lightboxPhoto.title}
                className="max-h-[65vh] w-auto max-w-full object-contain"
                fallbackLabel={lightboxPhoto.title}
              />

              {lightboxIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setLightboxId(filtered[lightboxIndex - 1].id)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-slate-900/70 hover:bg-slate-900/90 border border-white/20 backdrop-blur-md text-white transition-colors"
                  aria-label="Foto sebelumnya"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              {lightboxIndex < filtered.length - 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxId(filtered[lightboxIndex + 1].id)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-slate-900/70 hover:bg-slate-900/90 border border-white/20 backdrop-blur-md text-white transition-colors"
                  aria-label="Foto berikutnya"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {lightboxPhoto.caption && (
              <div className="px-5 py-3.5 border-t border-white/45 dark:border-white/10 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {lightboxPhoto.caption}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Upload / Edit Photo Modal */}
      {isFormOpen && isAuthorized && (
        <DocumentationFormModal
          initial={editingPhoto}
          onClose={() => {
            setIsFormOpen(false);
            setEditingPhoto(null);
          }}
          onSave={(items) => {
            if (editingPhoto && items[0]) {
              onUpdatePhoto({ ...items[0], id: editingPhoto.id });
            } else {
              onAddPhotos(items);
            }
            setIsFormOpen(false);
            setEditingPhoto(null);
          }}
        />
      )}
    </div>
  );
}

interface PendingUploadFile {
  name: string;
  dataUrl: string;
}

function resizeDocumentationImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Gagal membaca file ${file.name}`));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error(`Format gambar ${file.name} tidak didukung`));
      img.onload = () => {
        const maxDim = 1280;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function stripFileExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
}

function DocumentationFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial: DocumentationPhoto | null;
  onClose: () => void;
  onSave: (items: Omit<DocumentationPhoto, 'id'>[]) => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<DocumentationCategory>(initial?.category ?? 'gig');
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState(initial?.location ?? '');
  const [caption, setCaption] = useState(initial?.caption ?? '');
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '');
  const [batchFiles, setBatchFiles] = useState<PendingUploadFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const processSelectedFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      setUploadError('Pilih file gambar (JPG, PNG, WebP).');
      return;
    }

    setUploadError('');
    setIsProcessing(true);
    try {
      const targetFiles = initial ? [files[0]] : files;
      const converted = await Promise.all(
        targetFiles.map(async (file) => ({
          name: stripFileExtension(file.name) || 'Foto Dokumentasi',
          dataUrl: await resizeDocumentationImage(file),
        })),
      );

      if (initial || converted.length === 1) {
        setBatchFiles([]);
        setImageUrl(converted[0].dataUrl);
        if (!title.trim()) {
          setTitle(converted[0].name);
        }
      } else {
        setBatchFiles(converted);
        setImageUrl(converted[0].dataUrl);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal memproses foto');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await processSelectedFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    await processSelectedFiles(e.dataTransfer.files);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (batchFiles.length > 1 && !initial) {
      const baseTitle = title.trim();
      const payload = batchFiles.map((file, idx) => ({
        title: baseTitle ? `${baseTitle} (${idx + 1})` : file.name,
        category,
        date,
        location: location.trim(),
        caption: caption.trim(),
        imageUrl: file.dataUrl,
      }));
      onSave(payload);
      return;
    }

    if (!imageUrl.trim()) {
      setUploadError('Silakan pilih file foto atau tempel URL foto terlebih dahulu.');
      return;
    }

    onSave([
      {
        title: title.trim() || 'Dokumentasi Amanah Band',
        category,
        date,
        location: location.trim(),
        caption: caption.trim(),
        imageUrl: imageUrl.trim(),
      },
    ]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {initial ? 'Edit Foto Dokumentasi' : 'Upload Foto Dokumentasi'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
          >
            Tutup
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* File Dropzone & Preview */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-2">
              {initial ? 'File Foto' : 'Pilih atau Tarik Foto (Bisa Banyak Sekaligus)'}
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple={!initial}
              onChange={handleFileChange}
              className="hidden"
            />
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-xl border border-dashed p-4 backdrop-blur-sm transition-colors ${
                isDragging
                  ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30'
                  : 'border-white/60 dark:border-white/20 bg-white/40 dark:bg-white/6'
              }`}
            >
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-28 aspect-[4/3] rounded-lg overflow-hidden border border-white/60 dark:border-white/15 bg-white/45 dark:bg-white/8 shrink-0">
                  <ResilientImage
                    src={imageUrl}
                    alt={title || 'Preview foto dokumentasi'}
                    className="w-full h-full object-cover"
                    fallbackLabel="Preview"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900/85 dark:bg-white/85 text-white dark:text-slate-950 border border-white/20 dark:border-white/40 hover:bg-slate-900 dark:hover:bg-white backdrop-blur-sm disabled:opacity-50 whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {isProcessing
                          ? 'Memproses...'
                          : imageUrl
                            ? 'Ganti File Foto'
                            : 'Pilih File Foto'}
                      </span>
                    </button>
                    {imageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setImageUrl('');
                          setBatchFiles([]);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/30 whitespace-nowrap"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {batchFiles.length > 1
                      ? `${batchFiles.length} foto siap diupload sekaligus.`
                      : 'Format JPG, PNG, atau WebP.'}
                  </p>
                </div>
              </div>

              {batchFiles.length > 1 && (
                <div className="mt-3 pt-3 border-t border-white/45 dark:border-white/10 flex flex-wrap gap-2">
                  {batchFiles.map((file, idx) => (
                    <div
                      key={`${file.name}-${idx}`}
                      className="w-12 h-12 rounded-lg overflow-hidden border border-white/55 dark:border-white/15 shrink-0"
                    >
                      <img
                        src={file.dataUrl}
                        alt={file.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!batchFiles.length && (
              <input
                type="url"
                value={imageUrl.startsWith('data:') ? '' : imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Atau tempel URL foto (https://...)"
                className="mt-2 w-full px-3 py-1.5 text-xs rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            )}

            {uploadError && (
              <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{uploadError}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#EA580C] dark:text-[#FF7A38] mb-1">
              {batchFiles.length > 1 ? 'Judul Seri Foto (Opsional)' : 'Judul Momen / Foto'}
            </label>
            <input
              type="text"
              required={batchFiles.length <= 1}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                batchFiles.length > 1
                  ? 'Kosongkan untuk pakai nama file masing-masing'
                  : 'Contoh: Soundcheck Acara Tasyakuran Khitan'
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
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
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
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
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              Lokasi / Nama Acara (Opsional)
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Contoh: Grand Permata Residence Blok M8"
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              Keterangan / Catatan (Opsional)
            </label>
            <textarea
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Catatan momen atau personil yang hadir..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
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
              disabled={isProcessing}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 disabled:opacity-50 text-white backdrop-blur-sm transition-colors"
            >
              {initial
                ? 'Simpan Perubahan'
                : batchFiles.length > 1
                  ? `Upload ${batchFiles.length} Foto`
                  : 'Simpan Foto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
