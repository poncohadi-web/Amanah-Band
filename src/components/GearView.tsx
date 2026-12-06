import { Check, Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BandMember, GearCategory, GearCondition, GearItem } from '../types/band';
import { buildTechnicalRiderText } from '../utils/formatters';
import { GearConditionText } from './StatusLabel';

interface GearViewProps {
  bandName: string;
  gear: GearItem[];
  members: BandMember[];
  onAddGear: (item: Omit<GearItem, 'id'>) => void;
  onUpdateGear: (item: GearItem) => void;
  onDeleteGear: (id: string) => void;
  onResetPacked: () => void;
  modalTriggerCount: number;
}

const GEAR_CATEGORY_LABELS: Record<'all' | GearCategory, string> = {
  all: 'Semua Alat',
  guitar_bass: 'Gitar & Bass',
  drums: 'Drum & Perkusi',
  vocals_audio: 'Vokal & Audio',
  cables_misc: 'Kabel & Kelistrikan',
};

export function GearView({
  bandName,
  gear,
  members,
  onAddGear,
  onUpdateGear,
  onDeleteGear,
  onResetPacked,
  modalTriggerCount,
}: GearViewProps) {
  const [filterCat, setFilterCat] = useState<'all' | GearCategory>('all');
  const [copiedRider, setCopiedRider] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [lastTrigger, setLastTrigger] = useState(modalTriggerCount);

  if (modalTriggerCount !== lastTrigger) {
    setLastTrigger(modalTriggerCount);
    setIsCreating(true);
  }

  const memberNamesById = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m.name])),
    [members],
  );

  const filtered = useMemo(
    () => gear.filter((item) => (filterCat === 'all' ? true : item.category === filterCat)),
    [gear, filterCat],
  );

  const packedCount = gear.filter((g) => g.packed).length;
  const packedPct = gear.length === 0 ? 0 : Math.round((packedCount / gear.length) * 100);

  const handleCopyRider = async () => {
    const text = buildTechnicalRiderText(bandName, gear, memberNamesById);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRider(true);
      setTimeout(() => setCopiedRider(false), 2200);
    } catch {
      setCopiedRider(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Load-out Summary Bar */}
      <section className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center justify-between max-w-md">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Checklist Muat Barang (Load-Out)
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200">
              {packedCount}/{gear.length} siap ({packedPct}%)
            </span>
          </div>
          <div className="w-full max-w-md h-2 rounded-full bg-white/50 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-200"
              style={{ width: `${packedPct}%` }}
            />
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Centang setiap alat saat masuk mobil atau tiba di venue agar tidak ada yang tertinggal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetPacked}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Checklist</span>
          </button>
          <button
            type="button"
            onClick={handleCopyRider}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-900/85 dark:bg-white/85 text-white dark:text-slate-950 border border-white/20 dark:border-white/40 hover:bg-slate-900 dark:hover:bg-white backdrop-blur-sm transition-colors whitespace-nowrap"
          >
            {copiedRider ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Rider Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Salin Technical Rider</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Filter */}
      <div className="inline-flex items-center gap-1 p-1 bg-white/40 dark:bg-slate-900/45 backdrop-blur-lg rounded-lg border border-white/55 dark:border-white/12 shadow-xs overflow-x-auto max-w-full">
        {(['all', 'guitar_bass', 'drums', 'vocals_audio', 'cables_misc'] as const).map((cat) => (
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
            {GEAR_CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Gear Table */}
      <div className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {gear.length === 0
                ? 'Checklist muat barang masih kosong. Tambahkan perlengkapan secara manual apabila diperlukan.'
                : 'Belum ada daftar perlengkapan di kategori ini.'}
            </p>
            <button
              type="button"
              onClick={() => setIsCreating(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 text-white backdrop-blur-sm"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah Perlengkapan</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/45 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white/32 dark:bg-white/5">
                  <th className="py-3 px-4 w-12 text-center">Bawa</th>
                  <th className="py-3 px-4">Nama Perlengkapan & Catatan</th>
                  <th className="py-3 px-4 whitespace-nowrap">Kategori</th>
                  <th className="py-3 px-4 whitespace-nowrap">Penanggung Jawab</th>
                  <th className="py-3 px-4 whitespace-nowrap">Kondisi</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/40 dark:divide-white/10 text-sm">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-white/40 dark:hover:bg-white/8 transition-colors"
                  >
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onUpdateGear({ ...item, packed: !item.packed })}
                        aria-label={`Tandai ${item.name} ${item.packed ? 'belum dikemas' : 'sudah dikemas'}`}
                        className={`w-5 h-5 rounded inline-flex items-center justify-center transition-colors ${
                          item.packed
                            ? 'bg-blue-600 text-white'
                            : 'border border-slate-400/70 dark:border-white/25 bg-white/40 dark:bg-white/5 hover:border-blue-600'
                        }`}
                      >
                        {item.packed && <Check className="w-3.5 h-3.5" />}
                      </button>
                    </td>
                    <td className="py-3 px-4 min-w-[240px]">
                      <div
                        className={`font-medium ${
                          item.packed
                            ? 'text-slate-900 dark:text-slate-100'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.name}
                      </div>
                      {item.notes && (
                        <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                          {item.notes}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      {GEAR_CATEGORY_LABELS[item.category]}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      {memberNamesById[item.ownerId] || 'Tim Band'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateGear({
                            ...item,
                            condition: item.condition === 'prime' ? 'service' : 'prime',
                          })
                        }
                        title="Klik untuk ubah status kondisi"
                        className="hover:underline"
                      >
                        <GearConditionText condition={item.condition} />
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onDeleteGear(item.id)}
                        className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                        aria-label={`Hapus ${item.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Gear Modal */}
      {isCreating && (
        <GearFormModal
          members={members}
          onClose={() => setIsCreating(false)}
          onSave={(payload) => {
            onAddGear(payload);
            setIsCreating(false);
          }}
        />
      )}
    </div>
  );
}

function GearFormModal({
  members,
  onClose,
  onSave,
}: {
  members: BandMember[];
  onClose: () => void;
  onSave: (item: Omit<GearItem, 'id'>) => void;
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<GearCategory>('guitar_bass');
  const [ownerId, setOwnerId] = useState(members[0]?.id ?? '');
  const [condition, setCondition] = useState<GearCondition>('prime');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim(),
      category,
      ownerId,
      condition,
      packed: false,
      notes: notes.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Tambah Perlengkapan
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
          >
            Tutup
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              Nama Alat / Perlengkapan
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Stand Gitar Ganda atau DI Box Stereo"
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
                onChange={(e) => setCategory(e.target.value as GearCategory)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="guitar_bass">Gitar & Bass</option>
                <option value="drums">Drum & Perkusi</option>
                <option value="vocals_audio">Vokal & Audio</option>
                <option value="cables_misc">Kabel & Kelistrikan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                Penanggung Jawab
              </label>
              <select
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              Kondisi Saat Ini
            </label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as GearCondition)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="prime">Prima</option>
              <option value="service">Perlu Servis</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              Catatan
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detail perawatan atau kabel tambahan..."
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
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 border border-white/25 text-white backdrop-blur-sm transition-colors"
            >
              Simpan Alat
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
