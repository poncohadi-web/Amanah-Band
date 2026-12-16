import { User } from 'firebase/auth';
import { CheckCircle2, LogIn, LogOut, Menu, Plus } from 'lucide-react';
import { NavSection } from '../types/band';
import { BandNameText } from './BandNameText';

interface TopBarProps {
  bandName: string;
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onPrimaryAction: () => void;
  currentUser: User | null;
  isAuthorized: boolean;
  unverifiedUser?: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const SECTION_LABELS: Record<NavSection, string> = {
  overview: 'Ringkasan',
  schedule: 'Jadwal & Gig',
  setlist: 'Setlist & Lagu',
  gear: 'Perlengkapan & Sound',
  members: 'Personel & Kas Band',
  documentation: 'Foto Dokumentasi',
  videos: 'Upload Video',
};

const PRIMARY_ACTION_LABELS: Record<NavSection, string> = {
  overview: 'Tambah Jadwal',
  schedule: 'Tambah Jadwal',
  setlist: 'Tambah Lagu',
  gear: 'Tambah Alat',
  members: 'Catat Kas',
  documentation: 'Upload Foto',
  videos: 'Upload Video',
};

export function TopBar({
  bandName,
  activeSection,
  onOpenMobileMenu,
  onPrimaryAction,
  currentUser,
  isAuthorized,
  unverifiedUser,
  authReady,
  isSigningIn,
  onSignIn,
  onSignOut,
}: TopBarProps) {
  const firstName =
    currentUser?.displayName?.trim().split(/\s+/)[0] ||
    currentUser?.email?.split('@')[0] ||
    'Personil';

  return (
    <header className="h-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-white/50 via-white/36 to-white/46 dark:from-slate-900/55 dark:via-slate-950/42 dark:to-slate-900/52 backdrop-blur-xl backdrop-saturate-150 border-b border-white/55 dark:border-white/12 shadow-[inset_0_-1px_0_rgba(255,255,255,0.4),0_4px_20px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_-1px_0_rgba(255,255,255,0.08),0_4px_20px_rgba(2,6,23,0.4)] flex items-center justify-between gap-3 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          aria-label="Buka menu navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
          <span className="font-bold leading-snug py-0.5 text-[#1E3A8A] dark:text-[#60A5FA] truncate max-w-[140px] sm:max-w-xs band-name-cinzel-light">
            <BandNameText name={bandName} />
          </span>
          <span className="text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true">
            /
          </span>
          <h1 className="font-semibold text-[#EA580C] dark:text-[#FF7A38] truncate">
            {SECTION_LABELS[activeSection]}
          </h1>
        </nav>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {authReady &&
          (currentUser ? (
            <div
              title={
                isAuthorized
                  ? `Sudah masuk sebagai ${currentUser.displayName || currentUser.email || 'Personil'}`
                  : `Masuk sebagai pengunjung (${currentUser.email || 'tidak terdaftar'}) — akses terbatas`
              }
              className={`flex items-center gap-1.5 pl-1.5 pr-1 py-1 rounded-lg border backdrop-blur-sm ${
                isAuthorized
                  ? 'border-emerald-500/40 bg-emerald-50/75 dark:bg-emerald-950/40'
                  : 'border-amber-500/45 bg-amber-50/80 dark:bg-amber-950/45'
              }`}
            >
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={firstName}
                  className={`w-6 h-6 rounded-full object-cover shrink-0 ring-1 ${
                    isAuthorized ? 'ring-emerald-500/40' : 'ring-amber-500/45'
                  }`}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span
                  className={`w-6 h-6 rounded-full text-white text-[11px] font-semibold flex items-center justify-center shrink-0 ${
                    isAuthorized ? 'bg-emerald-600' : 'bg-amber-600'
                  }`}
                >
                  {firstName.slice(0, 1).toUpperCase()}
                </span>
              )}
              {isAuthorized && (
                <CheckCircle2
                  className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
              )}
              <span
                className={`hidden md:inline text-xs font-medium whitespace-nowrap ${
                  isAuthorized
                    ? 'text-emerald-800 dark:text-emerald-200'
                    : 'text-amber-900 dark:text-amber-200'
                }`}
              >
                {isAuthorized ? `Sudah Masuk · ${firstName}` : `Pengunjung · ${firstName}`}
              </span>
              <span
                className={`hidden sm:inline md:hidden text-xs font-medium whitespace-nowrap ${
                  isAuthorized
                    ? 'text-emerald-800 dark:text-emerald-200'
                    : 'text-amber-900 dark:text-amber-200'
                }`}
              >
                {isAuthorized ? 'Sudah Masuk' : 'Pengunjung'}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                title={`Keluar (${currentUser.displayName || currentUser.email || 'Akun'})`}
                aria-label="Keluar"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-700 dark:text-slate-100 bg-white/65 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </div>
          ) : unverifiedUser ? (
            <div className="flex items-center gap-1.5 pl-2 pr-1 py-1 rounded-lg border border-amber-500/45 bg-amber-50/80 dark:bg-amber-950/45 backdrop-blur-sm">
              <button
                type="button"
                onClick={onSignIn}
                className="text-xs font-medium text-amber-900 dark:text-amber-200 hover:underline whitespace-nowrap"
              >
                Verifikasi Gmail
              </button>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Keluar"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-700 dark:text-slate-100 bg-white/65 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              title="Masuk menggunakan akun gmail.com"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/55 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-white/80 dark:hover:bg-white/20 backdrop-blur-sm transition-colors whitespace-nowrap disabled:opacity-60"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isSigningIn ? 'Masuk...' : 'Masuk'}</span>
            </button>
          ))}

        {((activeSection !== 'members' &&
          activeSection !== 'documentation' &&
          activeSection !== 'videos') ||
          isAuthorized) && (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 text-white border border-white/25 shadow-sm backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{PRIMARY_ACTION_LABELS[activeSection]}</span>
          </button>
        )}
      </div>
    </header>
  );
}
