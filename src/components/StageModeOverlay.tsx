import { ChevronLeft, ChevronRight, Play, Square, X, Youtube } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Setlist, Song } from '../types/band';
import { formatDuration } from '../utils/formatters';
import { metronome } from '../utils/metronome';

interface StageModeOverlayProps {
  bandName: string;
  setlist: Setlist;
  songs: Song[];
  onClose: () => void;
}

export function StageModeOverlay({
  bandName,
  setlist,
  songs,
  onClose,
}: StageModeOverlayProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playingClick, setPlayingClick] = useState(false);
  const [beat, setBeat] = useState(0);

  const currentSong = songs[currentIndex];
  const youtubeLink = currentSong?.youtubeUrl || setlist.youtubeUrl;

  useEffect(() => {
    metronome.stop();
    setPlayingClick(false);
    setBeat(0);
    return () => {
      metronome.stop();
    };
  }, [currentIndex]);

  const toggleClick = () => {
    if (!currentSong) return;
    if (playingClick) {
      metronome.stop();
      setPlayingClick(false);
      setBeat(0);
    } else {
      setPlayingClick(true);
      metronome.start(currentSong.bpm, (b) => setBeat(b));
    }
  };

  if (!currentSong) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/88 backdrop-blur-xl text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="h-16 px-6 bg-slate-900/50 backdrop-blur-xl border-b border-white/12 flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <div className="text-xs text-slate-300 truncate">
            {bandName} · {setlist.name}
          </div>
          <div className="text-sm font-mono tabular-nums text-slate-100">
            Lagu {currentIndex + 1} dari {songs.length}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            metronome.stop();
            onClose();
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-white/15 bg-white/8 text-slate-100 hover:bg-white/15 backdrop-blur-sm transition-colors whitespace-nowrap"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          <span>Keluar Mode Panggung</span>
        </button>
      </header>

      {/* Main Stage Body */}
      <div className="flex-1 overflow-y-auto px-6 py-8 max-w-4xl w-full mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/12 pb-6">
          <div>
            <div className="text-sm font-mono tabular-nums text-blue-400">
              {currentSong.musicalKey} · {currentSong.bpm} BPM ·{' '}
              {formatDuration(currentSong.durationSec)} · Vokal: {currentSong.leadVocal}
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white mt-2 text-balance">
              {currentSong.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {youtubeLink && (
              <a
                href={youtubeLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium rounded-lg border border-white/15 bg-white/8 text-red-400 hover:bg-white/15 backdrop-blur-sm transition-colors whitespace-nowrap"
              >
                <Youtube className="w-4 h-4" aria-hidden="true" />
                <span>YouTube</span>
              </a>
            )}
            <div className="flex items-center gap-1.5 mr-2" aria-hidden="true">
              {[1, 2, 3, 4].map((n) => (
                <span
                  key={n}
                  className={`w-3 h-3 rounded-full transition-transform ${
                    playingClick && beat === n
                      ? n === 1
                        ? 'bg-blue-500 scale-125'
                        : 'bg-white scale-110'
                      : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={toggleClick}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-white/20 backdrop-blur-sm transition-colors whitespace-nowrap ${
                playingClick
                  ? 'bg-red-600/90 hover:bg-red-600 text-white'
                  : 'bg-blue-600/90 hover:bg-blue-600 text-white'
              }`}
            >
              {playingClick ? (
                <>
                  <Square className="w-4 h-4" aria-hidden="true" />
                  <span>Stop Metronome</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>Klik {currentSong.bpm} BPM</span>
                </>
              )}
            </button>
          </div>
        </div>

        <pre className="p-6 rounded-xl bg-white/6 backdrop-blur-xl border border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] font-mono text-base sm:text-lg text-slate-100 whitespace-pre-wrap leading-relaxed">
          {currentSong.structure || 'Tidak ada catatan struktur.'}
        </pre>

        {currentSong.notes && (
          <div className="p-5 rounded-xl bg-white/6 backdrop-blur-xl border border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <div className="text-xs font-medium text-slate-300 mb-1">Cue Panggung</div>
            <p className="text-base text-slate-100">{currentSong.notes}</p>
          </div>
        )}
      </div>

      {/* Bottom Song Switcher */}
      <footer className="px-6 py-4 border-t border-white/12 bg-slate-900/50 backdrop-blur-xl flex items-center justify-between gap-4 shrink-0">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-white/15 bg-white/8 text-slate-100 hover:bg-white/15 backdrop-blur-sm transition-colors disabled:opacity-30 whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Sebelumnya</span>
        </button>

        <div className="hidden sm:block text-xs text-slate-300 truncate">
          {currentIndex + 1 < songs.length
            ? `Berikutnya: ${songs[currentIndex + 1].title} (${songs[currentIndex + 1].musicalKey})`
            : 'Lagu terakhir di setlist'}
        </div>

        <button
          type="button"
          disabled={currentIndex >= songs.length - 1}
          onClick={() => setCurrentIndex((i) => Math.min(songs.length - 1, i + 1))}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-white/90 text-slate-950 hover:bg-white border border-white/30 backdrop-blur-sm transition-colors disabled:opacity-30 whitespace-nowrap"
        >
          <span>Lagu Berikutnya</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
}
