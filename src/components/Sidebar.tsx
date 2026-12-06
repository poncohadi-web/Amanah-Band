import {
  CalendarDays,
  Camera,
  LayoutDashboard,
  ListMusic,
  Moon,
  PackageCheck,
  Sun,
  Users,
  Video,
  X,
} from 'lucide-react';
import { BandProfile, NavSection } from '../types/band';
import { AnimatedBandLogo } from './AnimatedBandLogo';
import { BandNameText } from './BandNameText';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  bandProfile: BandProfile;
  isDark: boolean;
  onToggleTheme: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'schedule', label: 'Jadwal & Gig', icon: CalendarDays },
  { id: 'setlist', label: 'Setlist & Lagu', icon: ListMusic },
  { id: 'gear', label: 'Perlengkapan', icon: PackageCheck },
  { id: 'members', label: 'Personel & Kas', icon: Users },
  { id: 'documentation', label: 'Foto Dokumentasi', icon: Camera },
  { id: 'videos', label: 'Upload Video', icon: Video },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  bandProfile,
  isDark,
  onToggleTheme,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-white/48 via-white/32 to-white/42 dark:from-slate-900/52 dark:via-slate-950/38 dark:to-slate-900/48 backdrop-blur-xl backdrop-saturate-150 border-r border-white/55 dark:border-white/12 shadow-[inset_-1px_0_0_rgba(255,255,255,0.45),4px_0_24px_rgba(15,23,42,0.08)] dark:shadow-[inset_-1px_0_0_rgba(255,255,255,0.08),4px_0_24px_rgba(2,6,23,0.45)]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/40 dark:border-white/10 shrink-0">
        <div className="min-w-0">
          <div className="text-base font-bold tracking-tight text-[#D94E17] dark:text-[#FF7A38] truncate">
            Menu
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100 hover:bg-white/50 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          aria-label="Tutup navigasi"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-4 border-b border-white/40 dark:border-white/10 flex items-center gap-3">
        <AnimatedBandLogo bandName={bandProfile.name} size="sm" />
        <div className="min-w-0">
          <div className="text-sm font-bold leading-snug py-0.5 text-[#1E3A8A] dark:text-[#60A5FA] truncate band-name-cinzel-light">
            <BandNameText name={bandProfile.name} />
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 truncate">
            {bandProfile.genre}
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Menu utama">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                isActive
                  ? 'bg-slate-900/85 text-[#FF8A4C] border border-white/20 shadow-sm backdrop-blur-sm dark:bg-slate-800/80 dark:text-[#FF8A4C] dark:border-white/12'
                  : 'text-[#EA580C] dark:text-[#FF7A38] hover:bg-white/55 dark:hover:bg-white/10 hover:text-[#C2410C] dark:hover:text-[#FF9866]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive
                    ? 'text-[#3B82F6] dark:text-[#60A5FA]'
                    : 'text-[#1E3A8A] dark:text-[#3B82F6]'
                }`}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/40 dark:border-white/10 space-y-2">
        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg border border-white/55 dark:border-white/15 bg-white/35 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/12 backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <span className="flex items-center gap-2 whitespace-nowrap">
            {isDark ? (
              <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{isDark ? 'Mode Studio Terang' : 'Mode Panggung Gelap'}</span>
          </span>
        </button>
        <div className="px-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
          <div className="font-medium text-slate-700 dark:text-slate-200 basecamp-blink">
            Basecamp :
          </div>
          <div className="text-[10px] leading-snug mt-0.5 font-medium text-yellow-600 dark:text-yellow-400">
            {bandProfile.basecamp}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 z-20">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
