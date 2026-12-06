import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Edit2,
  ExternalLink,
  Link2,
  Music,
  Play,
  Plus,
  Search,
  Square,
  Trash2,
  X,
  Youtube,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Setlist, Song, SongReadiness } from '../types/band';
import { buildSetlistShareText, formatDuration } from '../utils/formatters';
import { metronome } from '../utils/metronome';
import { parseYoutubeUrl } from '../utils/youtube';
import { SongReadinessText } from './StatusLabel';

interface SetlistViewProps {
  bandName: string;
  songs: Song[];
  setlists: Setlist[];
  onAddSong: (song: Omit<Song, 'id'>) => void;
  onUpdateSong: (song: Song) => void;
  onDeleteSong: (id: string) => void;
  onAddSetlist: (setlist: Omit<Setlist, 'id'>) => void;
  onUpdateSetlist: (setlist: Setlist) => void;
  onDeleteSetlist: (id: string) => void;
  onOpenStageMode: (setlistId: string) => void;
  modalTriggerCount: number;
}

export function SetlistView({
  bandName,
  songs,
  setlists,
  onAddSong,
  onUpdateSong,
  onDeleteSong,
  onAddSetlist,
  onUpdateSetlist,
  onDeleteSetlist,
  onOpenStageMode,
  modalTriggerCount,
}: SetlistViewProps) {
  const [subTab, setSubTab] = useState<'songs' | 'setlists'>('songs');
  const [search, setSearch] = useState('');
  const [readinessFilter, setReadinessFilter] = useState<'all' | SongReadiness>('all');
  const [activeSong, setActiveSong] = useState<Song | null>(null);
  const [editingSong, setEditingSong] = useState<Song | null>(null);
  const [isSongFormOpen, setIsSongFormOpen] = useState(false);
  const [isSetlistFormOpen, setIsSetlistFormOpen] = useState(false);
  const [selectedSetlistId, setSelectedSetlistId] = useState<string>(setlists[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastTrigger, setLastTrigger] = useState(modalTriggerCount);

  if (modalTriggerCount !== lastTrigger) {
    setLastTrigger(modalTriggerCount);
    setEditingSong(null);
    setIsSongFormOpen(true);
  }

  const songsById = useMemo(() => Object.fromEntries(songs.map((s) => [s.id, s])), [songs]);

  const filteredSongs = useMemo(() => {
    return songs
      .filter((s) => (readinessFilter === 'all' ? true : s.readiness === readinessFilter))
      .filter((s) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.musicalKey.toLowerCase().includes(q) ||
          s.leadVocal.toLowerCase().includes(q)
        );
      });
  }, [songs, readinessFilter, search]);

  const selectedSetlist =
    setlists.find((sl) => sl.id === selectedSetlistId) || setlists[0] || null;

  const moveSongInSetlist = (setlist: Setlist, index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= setlist.songIds.length) return;
    const copy = [...setlist.songIds];
    const [removed] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, removed);
    onUpdateSetlist({ ...setlist, songIds: copy });
  };

  const removeSongFromSetlist = (setlist: Setlist, index: number) => {
    const copy = [...setlist.songIds];
    copy.splice(index, 1);
    onUpdateSetlist({ ...setlist, songIds: copy });
  };

  const addSongToSetlist = (setlist: Setlist, songId: string) => {
    onUpdateSetlist({ ...setlist, songIds: [...setlist.songIds, songId] });
  };

  const handleCopySetlist = async (setlist: Setlist) => {
    const text = buildSetlistShareText(bandName, setlist, songsById);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(setlist.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Segmented Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-white/40 dark:bg-slate-900/45 backdrop-blur-lg rounded-lg border border-white/55 dark:border-white/12 shadow-xs w-fit">
          <button
            type="button"
            onClick={() => setSubTab('songs')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'songs'
                ? 'bg-white/80 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 border border-white/60 dark:border-white/15 shadow-xs backdrop-blur-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white/35 dark:hover:bg-white/8 hover:text-slate-900 dark:hover:text-white border border-transparent'
            }`}
          >
            Daftar Lagu ({songs.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('setlists')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'setlists'
                ? 'bg-white/80 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 border border-white/60 dark:border-white/15 shadow-xs backdrop-blur-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white/35 dark:hover:bg-white/8 hover:text-slate-900 dark:hover:text-white border border-transparent'
            }`}
          >
            Susunan Setlist ({setlists.length})
          </button>
        </div>

        {subTab === 'songs' ? (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={readinessFilter}
              onChange={(e) => setReadinessFilter(e.target.value as 'all' | SongReadiness)}
              aria-label="Filter kesiapan lagu"
              className="px-3 py-2 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/55 dark:bg-slate-950/45 backdrop-blur-md text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">Semua Kesiapan</option>
              <option value="ready">Siap Panggung</option>
              <option value="practice">Perlu Latihan</option>
              <option value="arrangement">Aransemen Baru</option>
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
                placeholder="Cari judul atau nada dasar..."
                aria-label="Cari lagu"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/55 dark:bg-slate-950/45 backdrop-blur-md text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsSetlistFormOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors whitespace-nowrap w-fit"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Buat Setlist Baru</span>
          </button>
        )}
      </div>

      {/* Songbank Table */}
      {subTab === 'songs' && (
        <div className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl overflow-hidden">
          {filteredSongs.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {songs.length === 0
                  ? 'Daftar lagu masih kosong. Tambahkan lagu secara manual untuk mulai menyusun repertoar.'
                  : 'Belum ada lagu yang sesuai dengan filter.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingSong(null);
                  setIsSongFormOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 backdrop-blur-sm text-white transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Tambah Lagu</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/45 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white/32 dark:bg-white/5">
                    <th className="py-3 px-4">Judul Lagu</th>
                    <th className="py-3 px-4 whitespace-nowrap">Nada Dasar</th>
                    <th className="py-3 px-4 whitespace-nowrap">Tempo</th>
                    <th className="py-3 px-4 whitespace-nowrap">Durasi</th>
                    <th className="py-3 px-4 whitespace-nowrap">Vokal Utama</th>
                    <th className="py-3 px-4 whitespace-nowrap">Kesiapan</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/40 dark:divide-white/10 text-sm">
                  {filteredSongs.map((song) => (
                    <tr
                      key={song.id}
                      onClick={() => setActiveSong(song)}
                      className="hover:bg-white/40 dark:hover:bg-white/8 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">
                        {song.title}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {song.musicalKey}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {song.bpm} BPM
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDuration(song.durationSec)}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {song.leadVocal}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <SongReadinessText readiness={song.readiness} />
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          {song.youtubeUrl && (
                            <a
                              href={song.youtubeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-md text-red-600 dark:text-red-400 hover:bg-red-500/12 transition-colors"
                              aria-label={`Buka YouTube ${song.title}`}
                              title="Buka video/kanal YouTube"
                            >
                              <Youtube className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSong(song);
                              setIsSongFormOpen(true);
                            }}
                            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                            aria-label={`Edit ${song.title}`}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteSong(song.id);
                              if (activeSong?.id === song.id) setActiveSong(null);
                            }}
                            className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                            aria-label={`Hapus ${song.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Setlist Builder */}
      {subTab === 'setlists' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Setlist Selector List */}
          <div className="lg:col-span-4 bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl overflow-hidden h-fit">
            <div className="px-5 py-3.5 border-b border-white/45 dark:border-white/10 bg-white/32 dark:bg-white/5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              Daftar Setlist Tersimpan
            </div>
            {setlists.length === 0 ? (
              <div className="p-6 text-sm text-slate-600 dark:text-slate-300">
                Belum ada setlist. Klik "Buat Setlist Baru".
              </div>
            ) : (
              <div className="divide-y divide-white/40 dark:divide-white/10">
                {setlists.map((sl) => {
                  const totalSec = sl.songIds
                    .map((id) => songsById[id]?.durationSec || 0)
                    .reduce((a, b) => a + b, 0);
                  const active = selectedSetlist?.id === sl.id;
                  return (
                    <button
                      key={sl.id}
                      type="button"
                      onClick={() => setSelectedSetlistId(sl.id)}
                      className={`w-full px-5 py-4 text-left transition-colors ${
                        active
                          ? 'bg-white/65 dark:bg-white/12'
                          : 'hover:bg-white/40 dark:hover:bg-white/6'
                      }`}
                    >
                      <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                        {sl.name}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 mt-1">
                        {sl.songIds.length} lagu · {formatDuration(totalSec)} / target{' '}
                        {sl.targetDurationMin}m
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Setlist Editor */}
          <div className="lg:col-span-8 bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl overflow-hidden">
            {selectedSetlist ? (
              <>
                <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {selectedSetlist.name}
                    </h3>
                    <p className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 mt-0.5">
                      Total Durasi:{' '}
                      {formatDuration(
                        selectedSetlist.songIds
                          .map((id) => songsById[id]?.durationSec || 0)
                          .reduce((a, b) => a + b, 0),
                      )}{' '}
                      · Target {selectedSetlist.targetDurationMin}:00
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopySetlist(selectedSetlist)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors whitespace-nowrap"
                    >
                      {copiedId === selectedSetlist.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Salin Teks</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenStageMode(selectedSetlist.id)}
                      disabled={selectedSetlist.songIds.length === 0}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 backdrop-blur-sm disabled:opacity-40 text-white transition-colors whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mode Panggung</span>
                    </button>
                    {setlists.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteSetlist(selectedSetlist.id)}
                        className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                        aria-label={`Hapus setlist ${selectedSetlist.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Setlist YouTube Channel / Upload Link */}
                <SetlistYoutubeBar
                  key={selectedSetlist.id}
                  setlist={selectedSetlist}
                  onUpdateSetlist={onUpdateSetlist}
                />

                {/* Ordered songs */}
                <div className="divide-y divide-white/40 dark:divide-white/10">
                  {selectedSetlist.songIds.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                      Setlist masih kosong. Tambahkan lagu dari daftar di bawah.
                    </div>
                  ) : (
                    selectedSetlist.songIds.map((songId, index) => {
                      const song = songsById[songId];
                      if (!song) return null;
                      return (
                        <div
                          key={`${songId}-${index}`}
                          className="px-6 py-3 flex items-center justify-between gap-4 hover:bg-white/40 dark:hover:bg-white/8 transition-colors"
                        >
                          <button
                            type="button"
                            onClick={() => setActiveSong(song)}
                            className="flex items-center gap-3 text-left min-w-0 flex-1"
                          >
                            <span className="w-6 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                                {song.title}
                              </div>
                              <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                                {song.musicalKey} · {song.bpm} BPM · {formatDuration(song.durationSec)}
                              </div>
                            </div>
                          </button>

                          <div className="flex items-center gap-1 shrink-0">
                            {song.youtubeUrl && (
                              <a
                                href={song.youtubeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded text-red-600 dark:text-red-400 hover:bg-red-500/12 transition-colors whitespace-nowrap"
                                aria-label={`Buka video YouTube ${song.title}`}
                                title="Buka video/kanal YouTube"
                              >
                                <Youtube className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span className="hidden sm:inline">YouTube</span>
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => moveSongInSetlist(selectedSetlist, index, -1)}
                              disabled={index === 0}
                              className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 disabled:opacity-30 transition-colors"
                              aria-label="Naikkan urutan lagu"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveSongInSetlist(selectedSetlist, index, 1)}
                              disabled={index === selectedSetlist.songIds.length - 1}
                              className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 disabled:opacity-30 transition-colors"
                              aria-label="Turunkan urutan lagu"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeSongFromSetlist(selectedSetlist, index)}
                              className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                              aria-label="Keluarkan dari setlist"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Add Song to Setlist Footer */}
                <div className="px-6 py-4 bg-white/32 dark:bg-white/5 border-t border-white/45 dark:border-white/10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                      Tambah lagu ke setlist ini:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {songs.length === 0 ? (
                        <span className="text-xs text-slate-600 dark:text-slate-300">
                          Tambahkan lagu di tab Daftar Lagu terlebih dahulu.
                        </span>
                      ) : (
                        songs.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => addSongToSetlist(selectedSetlist, s.id)}
                            className="px-2.5 py-1 text-xs font-medium rounded-md border border-white/60 dark:border-white/15 bg-white/55 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/85 dark:hover:bg-white/15 hover:border-blue-500/70 hover:text-blue-600 dark:hover:text-blue-400 backdrop-blur-sm transition-colors"
                          >
                            + {s.title}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                Pilih atau buat setlist untuk mulai menyusun urutan lagu.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Song Sheet & Metronome Modal */}
      {activeSong && (
        <SongSheetModal
          song={songsById[activeSong.id] || activeSong}
          onUpdateSong={(updated) => {
            onUpdateSong(updated);
            setActiveSong(updated);
          }}
          onClose={() => setActiveSong(null)}
        />
      )}

      {/* Add / Edit Song Modal */}
      {isSongFormOpen && (
        <SongFormModal
          initial={editingSong}
          onClose={() => {
            setIsSongFormOpen(false);
            setEditingSong(null);
          }}
          onSave={(payload) => {
            if (editingSong) {
              onUpdateSong({ ...payload, id: editingSong.id });
            } else {
              onAddSong(payload);
            }
            setIsSongFormOpen(false);
            setEditingSong(null);
          }}
        />
      )}

      {/* Create Setlist Modal */}
      {isSetlistFormOpen && (
        <SetlistFormModal
          onClose={() => setIsSetlistFormOpen(false)}
          onSave={(payload) => {
            onAddSetlist(payload);
            setIsSetlistFormOpen(false);
          }}
        />
      )}
    </div>
  );
}

function SetlistYoutubeBar({
  setlist,
  onUpdateSetlist,
}: {
  setlist: Setlist;
  onUpdateSetlist: (setlist: Setlist) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draftUrl, setDraftUrl] = useState(setlist.youtubeUrl ?? '');
  const [error, setError] = useState('');
  const [showPlayer, setShowPlayer] = useState(false);

  const savedParsed = useMemo(
    () => parseYoutubeUrl(setlist.youtubeUrl),
    [setlist.youtubeUrl],
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseYoutubeUrl(draftUrl);
    if (!parsed.valid) {
      setError(parsed.error || 'Tautan YouTube tidak valid.');
      return;
    }
    setError('');
    onUpdateSetlist({
      ...setlist,
      youtubeUrl: parsed.normalizedUrl || undefined,
    });
    setEditing(false);
    if (!parsed.embedUrl) setShowPlayer(false);
  };

  const handleClear = () => {
    setDraftUrl('');
    setError('');
    setShowPlayer(false);
    setEditing(false);
    onUpdateSetlist({
      ...setlist,
      youtubeUrl: undefined,
    });
  };

  return (
    <div className="px-6 py-3.5 bg-white/32 dark:bg-white/5 border-b border-white/45 dark:border-white/10 space-y-3">
      {!editing && setlist.youtubeUrl && savedParsed.valid ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Youtube className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-800 dark:text-slate-100">
                Link Upload Kanal YouTube Setlist
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                {setlist.youtubeUrl}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {savedParsed.embedUrl && (
              <button
                type="button"
                onClick={() => setShowPlayer((v) => !v)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors whitespace-nowrap"
              >
                <Play className="w-3 h-3" aria-hidden="true" />
                <span>{showPlayer ? 'Sembunyikan Video' : 'Putar Video'}</span>
              </button>
            )}
            <a
              href={savedParsed.normalizedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-red-600/90 hover:bg-red-600 border border-white/25 backdrop-blur-sm text-white transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
              <span>Buka YouTube</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setDraftUrl(setlist.youtubeUrl ?? '');
                setError('');
                setEditing(true);
              }}
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
              aria-label="Ubah link YouTube setlist"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
              aria-label="Hapus link YouTube setlist"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="relative flex-1">
              <Youtube
                className="w-4 h-4 text-red-600 dark:text-red-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={draftUrl}
                onChange={(e) => {
                  setDraftUrl(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Tempel link video, playlist, atau kanal YouTube (contoh: https://youtu.be/...)"
                aria-label="Link upload kanal YouTube untuk setlist"
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900/85 dark:bg-white/85 text-white dark:text-slate-950 border border-white/20 dark:border-white/40 hover:bg-slate-900 dark:hover:bg-white backdrop-blur-sm transition-colors whitespace-nowrap"
              >
                <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Simpan Link YouTube</span>
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftUrl(setlist.youtubeUrl ?? '');
                    setError('');
                    setEditing(false);
                  }}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors"
                >
                  Batal
                </button>
              )}
            </div>
          </div>
          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
        </form>
      )}

      {showPlayer && savedParsed.embedUrl && !editing && (
        <div className="aspect-video w-full overflow-hidden rounded-lg border border-white/55 dark:border-white/15 bg-black">
          <iframe
            src={savedParsed.embedUrl}
            title={`Video YouTube ${setlist.name}`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
    </div>
  );
}

function SongSheetModal({
  song,
  onUpdateSong,
  onClose,
}: {
  song: Song;
  onUpdateSong: (song: Song) => void;
  onClose: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(0);
  const [editingYt, setEditingYt] = useState(false);
  const [draftYt, setDraftYt] = useState(song.youtubeUrl ?? '');
  const [ytError, setYtError] = useState('');

  useEffect(() => {
    return () => {
      metronome.stop();
    };
  }, []);

  const parsedYoutube = useMemo(() => parseYoutubeUrl(song.youtubeUrl), [song.youtubeUrl]);

  const toggleMetronome = () => {
    if (playing) {
      metronome.stop();
      setPlaying(false);
      setBeat(0);
    } else {
      setPlaying(true);
      metronome.start(song.bpm, (b) => setBeat(b));
    }
  };

  const handleSaveYoutube = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseYoutubeUrl(draftYt);
    if (!parsed.valid) {
      setYtError(parsed.error || 'Tautan YouTube tidak valid.');
      return;
    }
    setYtError('');
    onUpdateSong({
      ...song,
      youtubeUrl: parsed.normalizedUrl || undefined,
    });
    setEditingYt(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              {song.musicalKey} · {song.bpm} BPM · {formatDuration(song.durationSec)} · Vokal:{' '}
              {song.leadVocal}
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {song.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              metronome.stop();
              onClose();
            }}
            className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
          >
            Tutup
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Working Audio Metronome Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-lg bg-white/40 dark:bg-white/6 border border-white/55 dark:border-white/12 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <Music className="w-4 h-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
              <div>
                <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Metronome Latihan
                </div>
                <div className="text-sm font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {song.bpm} BPM (4/4)
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((n) => (
                  <span
                    key={n}
                    className={`w-2.5 h-2.5 rounded-full transition-transform ${
                      playing && beat === n
                        ? n === 1
                          ? 'bg-blue-600 scale-125'
                          : 'bg-slate-900 dark:bg-slate-100 scale-110'
                        : 'bg-slate-400/70 dark:bg-white/25'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={toggleMetronome}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  playing
                    ? 'bg-red-600/90 hover:bg-red-600 border border-white/25 text-white backdrop-blur-sm'
                    : 'bg-slate-900/85 dark:bg-white/85 text-white dark:text-slate-950 border border-white/20 dark:border-white/40 hover:bg-slate-900 dark:hover:bg-white backdrop-blur-sm'
                }`}
              >
                {playing ? (
                  <>
                    <Square className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hentikan Klik</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Putar Klik Tempo</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* YouTube Reference / Upload Link */}
          <div className="p-4 rounded-lg bg-white/40 dark:bg-white/6 border border-white/55 dark:border-white/12 backdrop-blur-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Youtube className="w-4 h-4 text-red-600 dark:text-red-400" aria-hidden="true" />
                <span className="text-xs font-medium text-slate-800 dark:text-slate-100">
                  Link Upload Kanal YouTube
                </span>
              </div>
              {!editingYt && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftYt(song.youtubeUrl ?? '');
                    setYtError('');
                    setEditingYt(true);
                  }}
                  className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {song.youtubeUrl ? 'Ubah Link' : '+ Tambah Link YouTube'}
                </button>
              )}
            </div>

            {editingYt ? (
              <form onSubmit={handleSaveYoutube} className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={draftYt}
                    onChange={(e) => {
                      setDraftYt(e.target.value);
                      if (ytError) setYtError('');
                    }}
                    placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
                    className="flex-1 px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="submit"
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 backdrop-blur-sm text-white transition-colors"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingYt(false);
                        setYtError('');
                      }}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors"
                    >
                      Batal
                    </button>
                  </div>
                </div>
                {ytError && <p className="text-xs text-red-600 dark:text-red-400">{ytError}</p>}
              </form>
            ) : song.youtubeUrl && parsedYoutube.valid ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-600 dark:text-slate-300 truncate max-w-md">
                    {song.youtubeUrl}
                  </span>
                  <a
                    href={parsedYoutube.normalizedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-red-600/90 hover:bg-red-600 border border-white/25 backdrop-blur-sm text-white transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buka di YouTube</span>
                  </a>
                </div>
                {parsedYoutube.embedUrl && (
                  <div className="aspect-video w-full overflow-hidden rounded-lg border border-white/55 dark:border-white/15 bg-black">
                    <iframe
                      src={parsedYoutube.embedUrl}
                      title={`Video YouTube ${song.title}`}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Belum ada tautan video atau kanal YouTube untuk lagu ini.
              </p>
            )}
          </div>

          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
              Struktur & Progresi Akor
            </div>
            <pre className="p-4 rounded-lg bg-white/40 dark:bg-white/6 border border-white/55 dark:border-white/12 backdrop-blur-sm text-sm font-mono text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed">
              {song.structure || 'Belum ada catatan struktur akor.'}
            </pre>
          </div>

          {song.notes && (
            <div>
              <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Cue Panggung & Catatan Aransemen
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {song.notes}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SongFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial: Song | null;
  onClose: () => void;
  onSave: (song: Omit<Song, 'id'>) => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [musicalKey, setMusicalKey] = useState(initial?.musicalKey ?? 'C Mayor');
  const [bpm, setBpm] = useState(String(initial?.bpm ?? 120));
  const [durationMin, setDurationMin] = useState(
    String(initial ? Math.floor(initial.durationSec / 60) : 3),
  );
  const [durationRemSec, setDurationRemSec] = useState(
    String(initial ? initial.durationSec % 60 : 30),
  );
  const [readiness, setReadiness] = useState<SongReadiness>(initial?.readiness ?? 'practice');
  const [leadVocal, setLeadVocal] = useState(initial?.leadVocal ?? '');
  const [structure, setStructure] = useState(initial?.structure ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [youtubeUrl, setYoutubeUrl] = useState(initial?.youtubeUrl ?? '');
  const [youtubeError, setYoutubeError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedYoutube = parseYoutubeUrl(youtubeUrl);
    if (!parsedYoutube.valid) {
      setYoutubeError(parsedYoutube.error || 'Tautan YouTube tidak valid.');
      return;
    }
    const totalSec =
      Math.max(0, Number(durationMin) || 0) * 60 + Math.max(0, Number(durationRemSec) || 0);
    onSave({
      title: title.trim(),
      musicalKey: musicalKey.trim(),
      bpm: Math.max(40, Math.min(240, Number(bpm) || 120)),
      durationSec: totalSec || 180,
      readiness,
      leadVocal: leadVocal.trim(),
      structure: structure.trim(),
      notes: notes.trim(),
      youtubeUrl: parsedYoutube.normalizedUrl || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {initial ? 'Edit Lagu' : 'Tambah Lagu Baru'}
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
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Judul Lagu
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Nada Dasar
              </label>
              <input
                type="text"
                required
                value={musicalKey}
                onChange={(e) => setMusicalKey(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Tempo (BPM)
              </label>
              <input
                type="number"
                min={40}
                max={240}
                required
                value={bpm}
                onChange={(e) => setBpm(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Menit
              </label>
              <input
                type="number"
                min={0}
                max={30}
                required
                value={durationMin}
                onChange={(e) => setDurationMin(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Detik
              </label>
              <input
                type="number"
                min={0}
                max={59}
                required
                value={durationRemSec}
                onChange={(e) => setDurationRemSec(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Vokal Utama
              </label>
              <input
                type="text"
                required
                value={leadVocal}
                onChange={(e) => setLeadVocal(e.target.value)}
                placeholder="Contoh: Asya Azizah"
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Status Kesiapan
              </label>
              <select
                value={readiness}
                onChange={(e) => setReadiness(e.target.value as SongReadiness)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="ready">Siap Panggung</option>
                <option value="practice">Perlu Latihan</option>
                <option value="arrangement">Aransemen Baru</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Struktur Lagu & Progresi Akor
            </label>
            <textarea
              rows={4}
              value={structure}
              onChange={(e) => setStructure(e.target.value)}
              placeholder="Intro: C - G - Am - F&#10;Chorus: F - G - C..."
              className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Link Upload / Video Kanal YouTube (Opsional)
            </label>
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => {
                setYoutubeUrl(e.target.value);
                if (youtubeError) setYoutubeError('');
              }}
              placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {youtubeError && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{youtubeError}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Catatan Panggung / Cue
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 backdrop-blur-sm text-white transition-colors"
            >
              Simpan Lagu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SetlistFormModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (setlist: Omit<Setlist, 'id'>) => void;
}) {
  const [name, setName] = useState('');
  const [targetDurationMin, setTargetDurationMin] = useState('30');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [youtubeError, setYoutubeError] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedYoutube = parseYoutubeUrl(youtubeUrl);
    if (!parsedYoutube.valid) {
      setYoutubeError(parsedYoutube.error || 'Tautan YouTube tidak valid.');
      return;
    }
    onSave({
      name: name.trim(),
      targetDurationMin: Number(targetDurationMin) || 30,
      songIds: [],
      notes: notes.trim(),
      youtubeUrl: parsedYoutube.normalizedUrl || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Buat Setlist Baru
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
          >
            Tutup
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Nama Setlist
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Setlist Panggung Malam Tahun Baru"
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Target Durasi (Menit)
            </label>
            <input
              type="number"
              min={5}
              max={180}
              required
              value={targetDurationMin}
              onChange={(e) => setTargetDurationMin(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Link Upload / Playlist Kanal YouTube (Opsional)
            </label>
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => {
                setYoutubeUrl(e.target.value);
                if (youtubeError) setYoutubeError('');
              }}
              placeholder="https://www.youtube.com/playlist?list=... atau https://youtu.be/..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {youtubeError && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{youtubeError}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Catatan Panggung
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 backdrop-blur-sm text-white transition-colors"
            >
              Buat Setlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
