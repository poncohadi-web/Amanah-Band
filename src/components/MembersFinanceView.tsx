import { User } from 'firebase/auth';
import {
  Camera,
  CheckCircle2,
  Edit2,
  Lock,
  LogIn,
  Plus,
  Smartphone,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BandMember, BandProfile, FinanceEntry, FinanceType, MemberStatus } from '../types/band';
import { formatDateId, formatRupiah } from '../utils/formatters';
import { ResilientImage } from './ResilientImage';

function formatTelDigits(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

function formatWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

function WhatsAppLogo({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 2C8.268 2 2 8.268 2 16c0 2.467.645 4.88 1.87 7.003L2.12 29.88l7.04-1.847A13.93 13.93 0 0 0 16 30c7.732 0 14-6.268 14-14S23.732 2 16 2Z"
        fill="#25D366"
      />
      <path
        d="M22.84 19.65c-.34-.17-2.01-.99-2.32-1.1-.31-.11-.54-.17-.77.17-.23.34-.88 1.1-1.08 1.33-.2.23-.4.25-.74.08-.34-.17-1.44-.53-2.74-1.69-1.01-.9-1.69-2.01-1.89-2.35-.2-.34-.02-.52.15-.69.15-.15.34-.4.51-.6.17-.2.23-.34.34-.57.11-.23.06-.43-.03-.6-.09-.17-.77-1.85-1.05-2.54-.28-.67-.56-.58-.77-.59h-.66c-.23 0-.6.09-.91.43-.31.34-1.19 1.16-1.19 2.84 0 1.68 1.22 3.3 1.39 3.53.17.23 2.4 3.67 5.82 5.15.81.35 1.45.56 1.94.72.82.26 1.56.22 2.15.13.66-.1 2.01-.82 2.3-1.61.28-.79.28-1.47.2-1.61-.09-.14-.31-.23-.65-.4Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

interface MembersFinanceViewProps {
  bandProfile: BandProfile;
  members: BandMember[];
  finance: FinanceEntry[];
  uploadedPhotos: string[];
  onAddUploadedPhoto: (url: string) => void;
  onAddMember: (member: Omit<BandMember, 'id'>) => void;
  onUpdateMember: (member: BandMember) => void;
  onDeleteMember: (id: string) => void;
  onAddFinance: (entry: Omit<FinanceEntry, 'id'>) => void;
  onDeleteFinance: (id: string) => void;
  modalTriggerCount: number;
  currentUser: User | null;
  isAuthorized: boolean;
  isSigningIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function MembersFinanceView({
  members,
  finance,
  uploadedPhotos,
  onAddUploadedPhoto,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onAddFinance,
  onDeleteFinance,
  modalTriggerCount,
  currentUser,
  isAuthorized,
  isSigningIn,
  onSignIn,
  onSignOut,
}: MembersFinanceViewProps) {
  const [isFinanceModalOpen, setIsFinanceModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<BandMember | null>(null);
  const [lastTrigger, setLastTrigger] = useState(modalTriggerCount);

  if (modalTriggerCount !== lastTrigger) {
    setLastTrigger(modalTriggerCount);
    if (isAuthorized) {
      setIsFinanceModalOpen(true);
    }
  }

  const totalIncome = finance
    .filter((f) => f.type === 'income')
    .reduce((acc, f) => acc + f.amount, 0);
  const totalExpense = finance
    .filter((f) => f.type === 'expense')
    .reduce((acc, f) => acc + f.amount, 0);
  const balance = totalIncome - totalExpense;

  return (
    <div className="space-y-8">
      {/* Band Members Roster */}
      <section className="space-y-4">
        <div className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Formasi Personel ({members.length})
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Pembagian peran panggung, instrumen, dan kontak personel.
            </p>
          </div>
          {isAuthorized && (
            <button
              type="button"
              onClick={() => {
                setEditingMember(null);
                setIsMemberModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors whitespace-nowrap w-fit"
            >
              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tambah Personel</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {members.map((member) => (
            <div
              key={member.id}
              className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[3/4] w-full bg-slate-100/50 dark:bg-slate-800/50 overflow-hidden group">
                <ResilientImage
                  src={member.avatarUrl}
                  alt={`Foto ${member.name}`}
                  className="w-full h-full object-cover object-top"
                  fallbackLabel={member.name}
                />
                {isAuthorized && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMember(member);
                      setIsMemberModalOpen(true);
                    }}
                    className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-950/75 hover:bg-slate-950 text-white border border-white/20 backdrop-blur-md transition-opacity sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{member.avatarUrl ? 'Ganti Foto' : 'Tambah Foto'}</span>
                  </button>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {member.status === 'active' ? 'Personel Tetap' : 'Session Player'}
                  </div>
                  <h3 className="text-base font-bold text-[#1E3A8A] dark:text-[#60A5FA] mt-0.5 leading-snug member-name-cinzel">
                    {member.name}
                  </h3>
                  <div className="text-xs font-medium text-yellow-600 dark:text-yellow-400 mt-1">
                    {member.role}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {member.instrument}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/45 dark:border-white/10 flex items-center justify-between gap-2 text-xs">
                  {isAuthorized ? (
                    <div className="inline-flex items-center gap-1.5 min-w-0">
                      {formatTelDigits(member.phone) ? (
                        <a
                          href={`tel:${formatTelDigits(member.phone)}`}
                          title={`Telepon ${member.name}`}
                          className="inline-flex items-center gap-1 font-mono tabular-nums text-[#EA580C] dark:text-[#FF7A38] hover:text-[#C2410C] dark:hover:text-[#FF9E66] transition-colors truncate"
                        >
                          <Smartphone
                            className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#3B82F6] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{member.phone}</span>
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#EA580C] dark:text-[#FF7A38] truncate">
                          <Smartphone
                            className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#3B82F6] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{member.phone}</span>
                        </span>
                      )}
                      {formatWhatsAppDigits(member.phone) ? (
                        <a
                          href={`https://wa.me/${formatWhatsAppDigits(member.phone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Chat WhatsApp ${member.name}`}
                          aria-label={`Chat WhatsApp ${member.name}`}
                          className="inline-flex items-center justify-center p-0.5 rounded hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40 transition-colors shrink-0"
                        >
                          <WhatsAppLogo className="w-4 h-4 shrink-0" />
                        </a>
                      ) : (
                        <WhatsAppLogo className="w-4 h-4 shrink-0" />
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={onSignIn}
                      disabled={isSigningIn}
                      title="Hanya email terdaftar (ponco.hadi@gmail.com) yang dapat melihat CP personel"
                      className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors min-w-0 truncate disabled:opacity-60"
                    >
                      <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {currentUser ? 'CP khusus email terdaftar' : 'CP Personil terkunci (Login)'}
                      </span>
                    </button>
                  )}
                  {isAuthorized && (
                    <div className="inline-flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMember(member);
                          setIsMemberModalOpen(true);
                        }}
                        className="p-1 rounded text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                        aria-label={`Edit ${member.name}`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {members.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteMember(member.id)}
                          className="p-1 rounded text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                          aria-label={`Hapus ${member.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Finance Ledger */}
      <section className="bg-white/48 dark:bg-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/12 shadow-[0_8px_28px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.5)] dark:shadow-[0_8px_28px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>Buku Kas Band</span>
                {!isAuthorized && (
                  <Lock className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                )}
              </h2>
              {isAuthorized ? (
                <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>
                    Saldo:{' '}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {formatRupiah(balance)}
                    </span>
                  </span>
                  <span>· Masuk {formatRupiah(totalIncome)}</span>
                  <span>· Keluar {formatRupiah(totalExpense)}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-sans">
                    · <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Akses Personel
                  </span>
                </div>
              ) : (
                <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {currentUser
                    ? 'Hanya dapat dilihat oleh email terdaftar (ponco.hadi@gmail.com)'
                    : 'Hanya dapat dilihat oleh personel terdaftar yang sudah login'}
                </div>
              )}
            </div>
            {isAuthorized && (
              <button
                type="button"
                onClick={() => setIsFinanceModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900/85 dark:bg-white/85 text-white dark:text-slate-950 border border-white/20 dark:border-white/40 hover:bg-slate-900 dark:hover:bg-white backdrop-blur-sm transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Catat Transaksi</span>
              </button>
            )}
          </div>

          {!isAuthorized ? (
            <div className="p-8 sm:p-10 text-center space-y-4">
              <div className="w-11 h-11 rounded-full mx-auto bg-blue-50/90 dark:bg-blue-950/50 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              {currentUser ? (
                <>
                  <div className="space-y-1 max-w-md mx-auto">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Akses Buku Kas Band Terkunci
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Email <strong className="font-semibold">{currentUser.email}</strong> tidak
                      terdaftar sebagai personel. Saldo kas, riwayat transaksi, dan CP personel
                      hanya dapat dilihat oleh akun terdaftar{' '}
                      <strong className="font-semibold">ponco.hadi@gmail.com</strong>.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={onSignIn}
                      disabled={isSigningIn}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-60"
                    >
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                      <span>Ganti Akun</span>
                    </button>
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/55 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-white/80 dark:hover:bg-white/20 transition-colors"
                    >
                      <span>Keluar</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1 max-w-md mx-auto">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Saldo Kas & Buku Kas Band Terkunci
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Masuk dengan akun terdaftar (ponco.hadi@gmail.com) untuk melihat saldo kas,
                      riwayat transaksi, CP personel, serta mencatat pemasukan atau pengeluaran
                      band.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSignIn}
                    disabled={isSigningIn}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-60"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>{isSigningIn ? 'Masuk...' : 'Masuk dengan gmail.com'}</span>
                  </button>
                </>
              )}
            </div>
          ) : finance.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-600 dark:text-slate-300">
              Belum ada catatan pemasukan atau pengeluaran kas band.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/45 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white/32 dark:bg-white/5">
                    <th className="py-3 px-4 whitespace-nowrap">Tanggal</th>
                    <th className="py-3 px-4">Keterangan</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Nominal</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/40 dark:divide-white/10 text-sm">
                  {finance.map((entry) => (
                    <tr
                      key={entry.id}
                      className="hover:bg-white/40 dark:hover:bg-white/8 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDateId(entry.date)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {entry.description}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          {entry.category}
                        </div>
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold whitespace-nowrap ${
                          entry.type === 'income'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {entry.type === 'income' ? '+' : '-'}
                        {formatRupiah(entry.amount)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteFinance(entry.id)}
                          className="p-1 rounded text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-white/60 dark:hover:bg-white/12 transition-colors"
                          aria-label={`Hapus ${entry.description}`}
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
      </section>

      {/* Add Finance Modal */}
      {isFinanceModalOpen && isAuthorized && (
        <FinanceFormModal
          onClose={() => setIsFinanceModalOpen(false)}
          onSave={(payload) => {
            onAddFinance(payload);
            setIsFinanceModalOpen(false);
          }}
        />
      )}

      {/* Add / Edit Member Modal */}
      {isMemberModalOpen && isAuthorized && (
        <MemberFormModal
          initial={editingMember}
          uploadedPhotos={uploadedPhotos}
          onAddUploadedPhoto={onAddUploadedPhoto}
          currentUser={isAuthorized ? currentUser : null}
          isSigningIn={isSigningIn}
          onSignIn={onSignIn}
          onClose={() => {
            setIsMemberModalOpen(false);
            setEditingMember(null);
          }}
          onSave={(payload) => {
            if (editingMember) {
              onUpdateMember({ ...payload, id: editingMember.id });
            } else {
              onAddMember(payload);
            }
            setIsMemberModalOpen(false);
            setEditingMember(null);
          }}
        />
      )}
    </div>
  );
}

function FinanceFormModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (entry: Omit<FinanceEntry, 'id'>) => void;
}) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Sewa Studio');
  const [type, setType] = useState<FinanceType>('expense');
  const [amount, setAmount] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      date,
      description: description.trim(),
      category: category.trim(),
      type,
      amount: Math.abs(Number(amount) || 0),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Catat Transaksi Kas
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                Jenis
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as FinanceType)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="income">Pemasukan (+)</option>
                <option value="expense">Pengeluaran (-)</option>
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
              Keterangan
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contoh: Sewa Studio Latihan 2 Jam"
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                Kategori
              </label>
              <input
                type="text"
                required
                maxLength={60}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                Nominal (Rp)
              </label>
              <input
                type="number"
                min={1}
                max={1000000000}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="350000"
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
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
              Simpan Transaksi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung'));
      img.onload = () => {
        const maxDim = 640;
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
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function MemberFormModal({
  initial,
  uploadedPhotos,
  onAddUploadedPhoto,
  currentUser,
  isSigningIn,
  onSignIn,
  onClose,
  onSave,
}: {
  initial: BandMember | null;
  uploadedPhotos: string[];
  onAddUploadedPhoto: (url: string) => void;
  currentUser: User | null;
  isSigningIn: boolean;
  onSignIn: () => void;
  onClose: () => void;
  onSave: (member: Omit<BandMember, 'id'>) => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [role, setRole] = useState(initial?.role ?? '');
  const [instrument, setInstrument] = useState(initial?.instrument ?? '');
  const [phone, setPhone] = useState(currentUser ? (initial?.phone ?? '') : '');
  const [status, setStatus] = useState<MemberStatus>(initial?.status ?? 'session');
  const [avatarUrl, setAvatarUrl] = useState(initial?.avatarUrl ?? '');
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (currentUser) {
      setPhone(initial?.phone ?? '');
    } else {
      setPhone('');
    }
  }, [currentUser, initial]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setAvatarUrl(dataUrl);
      onAddUploadedPhoto(dataUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal memuat foto');
    }
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim(),
      role: role.trim(),
      instrument: instrument.trim(),
      phone: currentUser ? phone.trim() : (initial?.phone ?? ''),
      status,
      splitPct: initial?.splitPct ?? 0,
      avatarUrl: avatarUrl.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_20px_50px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {initial ? 'Edit Personel / Tim' : 'Tambah Personel / Tim'}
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
          {/* Foto Personel Upload & Preview */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-2">
              Foto Personel
            </label>
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 rounded-xl overflow-hidden border border-white/60 dark:border-white/15 bg-white/40 dark:bg-white/8 shrink-0">
                <ResilientImage
                  src={avatarUrl}
                  alt={name || 'Preview foto personel'}
                  className="w-full h-full object-cover"
                  fallbackLabel={name || 'Foto'}
                />
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/45 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-white/75 dark:hover:bg-white/15 backdrop-blur-sm transition-colors whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{avatarUrl ? 'Ganti Foto' : 'Unggah Foto'}</span>
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setAvatarUrl('')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/30 whitespace-nowrap"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hapus Foto</span>
                    </button>
                  )}
                </div>
                <input
                  type="url"
                  value={avatarUrl.startsWith('data:') ? '' : avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="Atau tempel URL foto (https://...)"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                {uploadError && (
                  <p className="text-xs text-red-600 dark:text-red-400">{uploadError}</p>
                )}
              </div>
            </div>
            {uploadedPhotos.length > 0 && (
              <div className="mt-3 pt-3 border-t border-white/45 dark:border-white/10">
                <div className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                  Pilih dari foto yang sudah diupload:
                </div>
                <div className="flex flex-wrap gap-2">
                  {uploadedPhotos.map((photo, idx) => (
                    <button
                      key={`${photo.slice(0, 40)}-${idx}`}
                      type="button"
                      onClick={() => setAvatarUrl(photo)}
                      className={`w-11 h-11 rounded-lg overflow-hidden border transition-all shrink-0 ${
                        avatarUrl === photo
                          ? 'border-blue-600 ring-2 ring-blue-600/40'
                          : 'border-white/55 dark:border-white/15 hover:border-slate-400'
                      }`}
                      aria-label={`Pilih foto tersimpan ${idx + 1}`}
                    >
                      <ResilientImage
                        src={photo}
                        alt={`Foto tersimpan ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                Peran
              </label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Keyboard / Soundman"
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                Instrumen
              </label>
              <input
                type="text"
                required
                value={instrument}
                onChange={(e) => setInstrument(e.target.value)}
                placeholder="Nord Stage 3"
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                <Smartphone
                  className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#3B82F6] shrink-0"
                  aria-hidden="true"
                />
                <WhatsAppLogo className="w-3.5 h-3.5 shrink-0" />
                <span>No. HP / WA</span>
              </label>
              {currentUser ? (
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812-..."
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={isSigningIn}
                  className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/45 dark:bg-slate-950/40 text-slate-700 dark:text-slate-200 hover:bg-white/75 dark:hover:bg-white/15 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{isSigningIn ? 'Masuk...' : 'Terkunci (Login)'}</span>
                </button>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MemberStatus)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/60 dark:bg-slate-950/50 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="active">Tetap</option>
                <option value="session">Session</option>
              </select>
            </div>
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
              Simpan Personel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
