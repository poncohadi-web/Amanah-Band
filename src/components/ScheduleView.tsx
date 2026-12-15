import { User } from 'firebase/auth';
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  Edit2,
  LogIn,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  BandMember,
  EventCategory,
  EventStatus,
  ScheduleEvent,
  Setlist,
} from '../types/band';
import { formatDateId, formatRupiah } from '../utils/formatters';
import { EventStatusText } from './StatusLabel';

interface ScheduleViewProps {
  schedules: ScheduleEvent[];
  members: BandMember[];
  setlists: Setlist[];
  onAddEvent: (event: Omit<ScheduleEvent, 'id'>) => void;
  onUpdateEvent: (event: ScheduleEvent) => void;
  onDeleteEvent: (id: string) => void;
  modalTriggerCount: number;
  autoOpenCreate?: boolean;
  onAutoOpenHandled?: () => void;
  currentUser: User | null;
  isSigningIn: boolean;
  onSignIn: () => void;
}

const CATEGORY_LABELS: Record<'all' | EventCategory, string> = {
  all: 'Semua',
  gig: 'Manggung',
  rehearsal: 'Latihan',
  recording: 'Rekaman / Promo',
};

export function ScheduleView({
  schedules,
  members,
  setlists,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  modalTriggerCount,
  autoOpenCreate = false,
  onAutoOpenHandled,
  currentUser,
  isSigningIn,
  onSignIn,
}: ScheduleViewProps) {
  const [filterCat, setFilterCat] = useState<'all' | EventCategory>('all');
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [lastTrigger, setLastTrigger] = useState(modalTriggerCount);

  if (modalTriggerCount !== lastTrigger) {
    setLastTrigger(modalTriggerCount);
    setEditingEvent(null);
    setIsCreating(true);
  }

  useEffect(() => {
    if (autoOpenCreate) {
      setEditingEvent(null);
      setIsCreating(true);
      onAutoOpenHandled?.();
    }
  }, [autoOpenCreate, onAutoOpenHandled]);

  const filtered = useMemo(() => {
    return [...schedules]
      .filter((ev) => (filterCat === 'all' ? true : ev.category === filterCat))
      .filter((ev) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          ev.title.toLowerCase().includes(q) ||
          ev.venue.toLowerCase().includes(q) ||
          ev.notes.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        `${a.date}T${a.startTime || '00:00'}`.localeCompare(`${b.date}T${b.startTime || '00:00'}`),
      );
  }, [schedules, filterCat, search]);

  const toggleAttendance = (ev: ScheduleEvent, memberId: string) => {
    const exists = ev.attendeeIds.includes(memberId);
    const nextIds = exists
      ? ev.attendeeIds.filter((id) => id !== memberId)
      : [...ev.attendeeIds, memberId];
    const updated = { ...ev, attendeeIds: nextIds };
    onUpdateEvent(updated);
    if (selectedEvent?.id === ev.id) {
      setSelectedEvent(updated);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-white/40 dark:bg-slate-900/45 backdrop-blur-lg rounded-lg border border-white/55 dark:border-white/12 shadow-xs overflow-x-auto">
          {(['all', 'gig', 'rehearsal', 'recording'] as const).map((cat) => (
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
            placeholder="Cari acara atau lokasi..."
            aria-label="Cari jadwal acara atau lokasi"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/55 dark:bg-slate-950/45 backdrop-blur-md text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {currentUser ? (
        <div className="px-3.5 py-2.5 rounded-xl border border-emerald-500/35 bg-emerald-50/75 dark:bg-emerald-950/35 backdrop-blur-md flex items-center gap-2 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span className="truncate">
            Sudah masuk sebagai{' '}
            <strong className="font-semibold">
              {currentUser.displayName || currentUser.email || 'Personil Band'}
            </strong>
          </span>
        </div>
      ) : (
        <div className="p-3.5 rounded-xl border border-blue-500/30 bg-blue-50/75 dark:bg-blue-950/35 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            Masuk dengan akun gmail.com agar semua personil dapat menambah, mengubah, dan menyinkronkan jadwal band secara bersama.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            disabled={isSigningIn}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0 transition-colors disabled:opacity-60"
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isSigningIn ? 'Masuk...' : 'Masuk gmail.com'}</span>
          </button>
        </div>
      )}

      {/* High-Density Schedule Table */}
      <div className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {schedules.length === 0
                ? 'Belum ada jadwal kegiatan. Silakan isi jadwal pertama secara manual apabila ada agenda.'
                : 'Belum ada jadwal yang sesuai dengan filter pencarian.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingEvent(null);
                setIsCreating(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 text-white backdrop-blur-sm transition-colors"
            >
              <CalendarPlus className="w-4 h-4" aria-hidden="true" />
              <span>Buat Jadwal Pertama</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/45 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white/32 dark:bg-white/5">
                  <th className="py-3 px-4 whitespace-nowrap">Tanggal & Jam</th>
                  <th className="py-3 px-4">Kegiatan & Lokasi</th>
                  <th className="py-3 px-4 whitespace-nowrap">Kategori</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 whitespace-nowrap">Kehadiran</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Honor / Biaya</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/40 dark:divide-white/10 text-sm">
                {filtered.map((ev) => (
                  <tr
                    key={ev.id}
                    onClick={() => setSelectedEvent(ev)}
                    className="hover:bg-white/40 dark:hover:bg-white/8 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      <div>{formatDateId(ev.date)}</div>
                      {(ev.startTime || ev.soundcheckTime) && (
                        <div className="text-slate-600 dark:text-slate-300 mt-0.5">
                          {ev.startTime
                            ? `${ev.startTime} WIB${ev.endTimeLabel ? ` – ${ev.endTimeLabel}` : ''}`
                            : ''}
                          {ev.soundcheckTime
                            ? `${ev.startTime ? ' · ' : ''}SC ${ev.soundcheckTime}`
                            : ''}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 min-w-[220px]">
                      <div className="font-medium text-[#EA580C] dark:text-[#FF7A38]">
                        {ev.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        {ev.venue}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      {CATEGORY_LABELS[ev.category]}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <EventStatusText status={ev.status} />
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                        {ev.attendeeIds.filter((id) => members.some((m) => m.id === id)).length}/
                        {members.length}
                      </span>
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums text-xs font-medium whitespace-nowrap ${
                        ev.amount > 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : ev.amount < 0
                            ? 'text-slate-700 dark:text-slate-200'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {ev.amount === 0 ? '-' : formatRupiah(ev.amount)}
                    </td>
                    <td
                      className="py-3 px-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEvent(ev);
                            setIsCreating(true);
                          }}
                          className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                          aria-label={`Edit ${ev.title}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteEvent(ev.id);
                            if (selectedEvent?.id === ev.id) setSelectedEvent(null);
                          }}
                          className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                          aria-label={`Hapus ${ev.title}`}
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

      {/* Detail & Attendance Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  {CATEGORY_LABELS[selectedEvent.category]} · {formatDateId(selectedEvent.date)}
                </div>
                <h3 className="text-lg font-semibold text-[#EA580C] dark:text-[#FF7A38] mt-0.5">
                  {selectedEvent.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="px-2 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
              >
                Tutup
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">Lokasi / Venue</div>
                  <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                    {selectedEvent.venue}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">Status</div>
                  <div className="mt-1">
                    <EventStatusText status={selectedEvent.status} />
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">Jadwal Waktu</div>
                  <div className="font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                    {selectedEvent.startTime
                      ? `Mulai ${selectedEvent.startTime} WIB${selectedEvent.endTimeLabel ? ` s/d ${selectedEvent.endTimeLabel}` : ''}`
                      : 'Jam belum ditentukan'}
                    {selectedEvent.soundcheckTime
                      ? ` · Soundcheck ${selectedEvent.soundcheckTime}`
                      : ''}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {selectedEvent.amount >= 0 ? 'Honorarium' : 'Biaya Produksi / Studio'}
                  </div>
                  <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {formatRupiah(selectedEvent.amount)}
                  </div>
                </div>
              </div>

              {selectedEvent.setlistId && (
                <div className="text-sm">
                  <div className="text-xs text-slate-600 dark:text-slate-300">Setlist Terkait</div>
                  <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                    {setlists.find((s) => s.id === selectedEvent.setlistId)?.name || '-'}
                  </div>
                </div>
              )}

              <div>
                <div className="text-xs text-slate-600 dark:text-slate-300 mb-1">
                  Catatan Teknis & Koordinasi
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {selectedEvent.notes || 'Tidak ada catatan tambahan.'}
                </p>
              </div>

              <div className="pt-4 border-t border-white/45 dark:border-white/10">
                <div className="text-xs font-medium text-slate-700 dark:text-slate-200 mb-3">
                  Konfirmasi Kehadiran Personel (
                  {
                    selectedEvent.attendeeIds.filter((id) => members.some((m) => m.id === id))
                      .length
                  }
                  /{members.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {members.map((member) => {
                    const checked = selectedEvent.attendeeIds.includes(member.id);
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => toggleAttendance(selectedEvent, member.id)}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left text-xs backdrop-blur-sm transition-colors ${
                          checked
                            ? 'border-emerald-500/45 bg-emerald-50/75 dark:bg-emerald-950/35 text-slate-900 dark:text-slate-100'
                            : 'border-white/55 dark:border-white/12 bg-white/40 dark:bg-white/6 text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-white/12'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[#1E3A8A] dark:text-[#60A5FA] truncate member-name-cinzel">
                            {member.name}
                          </div>
                          <div className="text-slate-600 dark:text-slate-300 truncate">
                            {member.instrument}
                          </div>
                        </div>
                        <span
                          className={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${
                            checked
                              ? 'bg-emerald-600 text-white'
                              : 'border border-slate-400/70 dark:border-white/25'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Event Modal */}
      {isCreating && (
        <ScheduleFormModal
          initial={editingEvent}
          members={members}
          setlists={setlists}
          currentUser={currentUser}
          isSigningIn={isSigningIn}
          onSignIn={onSignIn}
          onClose={() => {
            setIsCreating(false);
            setEditingEvent(null);
          }}
          onSave={(payload) => {
            if (editingEvent) {
              onUpdateEvent({ ...payload, id: editingEvent.id });
            } else {
              onAddEvent(payload);
            }
            setIsCreating(false);
            setEditingEvent(null);
          }}
        />
      )}
    </div>
  );
}

interface ScheduleFormModalProps {
  initial: ScheduleEvent | null;
  members: BandMember[];
  setlists: Setlist[];
  currentUser: User | null;
  isSigningIn: boolean;
  onSignIn: () => void;
  onClose: () => void;
  onSave: (event: Omit<ScheduleEvent, 'id'>) => void;
}

function ScheduleFormModal({
  initial,
  members,
  setlists,
  currentUser,
  isSigningIn,
  onSignIn,
  onClose,
  onSave,
}: ScheduleFormModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<EventCategory>(initial?.category ?? 'rehearsal');
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState(initial?.startTime ?? '19:00');
  const [soundcheckTime, setSoundcheckTime] = useState(initial?.soundcheckTime ?? '');
  const [venue, setVenue] = useState(initial?.venue ?? '');
  const [status, setStatus] = useState<EventStatus>(initial?.status ?? 'confirmed');
  const [amount, setAmount] = useState(String(initial?.amount ?? 0));
  const [setlistId, setSetlistId] = useState(initial?.setlistId ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title: title.trim(),
      category,
      date,
      startTime,
      soundcheckTime: soundcheckTime.trim() || undefined,
      venue: venue.trim(),
      status,
      amount: Number(amount) || 0,
      notes: notes.trim(),
      attendeeIds: initial?.attendeeIds ?? members.map((m) => m.id),
      setlistId: setlistId || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {initial ? 'Edit Jadwal Kegiatan' : 'Tambah Jadwal Kegiatan'}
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
                Masuk dengan akun gmail.com agar jadwal ini tersinkron ke perangkat seluruh personil Band.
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
          <div>
            <label className="block text-xs font-medium text-[#EA580C] dark:text-[#FF7A38] mb-1">
              Nama Acara / Sesi
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Latihan Rutin atau Panggung Festival"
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
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="rehearsal">Latihan</option>
                <option value="gig">Manggung (Gig)</option>
                <option value="recording">Rekaman / Promo</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EventStatus)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="confirmed">Terkonfirmasi</option>
                <option value="pending">Menunggu DP</option>
                <option value="completed">Selesai</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                Jam Mulai (Opsional)
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                Soundcheck (Opsional)
              </label>
              <input
                type="time"
                value={soundcheckTime}
                onChange={(e) => setSoundcheckTime(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              Lokasi / Studio / Venue
            </label>
            <input
              type="text"
              required
              maxLength={240}
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Nama tempat & kota"
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                Honorarium (+) atau Biaya (-) dalam Rp
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                Setlist yang Dipakai
              </label>
              <select
                value={setlistId}
                onChange={(e) => setSetlistId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="">Tidak dipilih</option>
                {setlists.map((sl) => (
                  <option key={sl.id} value={sl.id}>
                    {sl.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              Catatan
            </label>
            <textarea
              rows={3}
              maxLength={2000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detail dresscode, perlengkapan khusus, atau kontak panitia..."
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
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 text-white backdrop-blur-sm transition-colors whitespace-nowrap"
            >
              Simpan Jadwal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
