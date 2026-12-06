import { Menu, Plus } from 'lucide-react';
import { NavSection } from '../types/band';
import { BandNameText } from './BandNameText';

interface TopBarProps {
  bandName: string;
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onPrimaryAction: () => void;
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
}: TopBarProps) {
  return (
    <header className="h-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-white/50 via-white/36 to-white/46 dark:from-slate-900/55 dark:via-slate-950/42 dark:to-slate-900/52 backdrop-blur-xl backdrop-saturate-150 border-b border-white/55 dark:border-white/12 shadow-[inset_0_-1px_0_rgba(255,255,255,0.4),0_4px_20px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_-1px_0_rgba(255,255,255,0.08),0_4px_20px_rgba(2,6,23,0.4)] flex items-center justify-between gap-4 sticky top-0 z-30">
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
          <span className="font-bold leading-snug py-0.5 text-[#1E3A8A] dark:text-[#60A5FA] truncate max-w-[160px] sm:max-w-xs band-name-cinzel-light">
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

      <button
        type="button"
        onClick={onPrimaryAction}
        className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-blue-600/90 hover:bg-blue-600 text-white border border-white/25 shadow-sm backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
      >
        <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{PRIMARY_ACTION_LABELS[activeSection]}</span>
      </button>
    </header>
  );
}
