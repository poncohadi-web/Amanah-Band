/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onAuthStateChanged, User } from 'firebase/auth';
import { CheckCircle2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DocumentationView } from './components/DocumentationView';
import { GearView } from './components/GearView';
import { LoginModal } from './components/LoginModal';
import { MembersFinanceView } from './components/MembersFinanceView';
import { OpeningSplash } from './components/OpeningSplash';
import { OverviewView } from './components/OverviewView';
import { ScheduleView } from './components/ScheduleView';
import { SetlistView } from './components/SetlistView';
import { Sidebar } from './components/Sidebar';
import { StageModeOverlay } from './components/StageModeOverlay';
import { TopBar } from './components/TopBar';
import { VideoGalleryView } from './components/VideoGalleryView';
import {
  INITIAL_AGENDA_POSTER,
  INITIAL_BAND_PROFILE,
  INITIAL_DOCUMENTATION_PHOTOS,
  INITIAL_FINANCE,
  INITIAL_GEAR,
  INITIAL_MEMBERS,
  INITIAL_SCHEDULES,
  INITIAL_SETLISTS,
  INITIAL_SONGS,
  INITIAL_UPLOADED_PHOTOS,
  INITIAL_VIDEOS,
} from './data/initialBandData';
import {
  auth,
  isAuthorizedPersonnel,
  isGmailAccount,
  refreshEmailVerification,
  registerWithEmailPassword,
  resendVerificationEmail,
  resetPasswordWithEmail,
  signInWithEmailPassword,
  signInWithGoogle,
  signOutBand,
} from './firebase';
import {
  createSharedFinanceEntry,
  createSharedSchedule,
  deleteSharedFinanceEntry,
  deleteSharedSchedule,
  ensureBandWorkspaceAndMembership,
  saveSharedBandProfile,
  subscribeSharedBandProfile,
  subscribeSharedFinance,
  subscribeSharedSchedules,
  updateSharedSchedule,
} from './services/bandSyncService';
import {
  BandMember,
  BandProfile,
  DocumentationPhoto,
  FinanceEntry,
  GearItem,
  NavSection,
  ScheduleEvent,
  Setlist,
  Song,
  VideoItem,
} from './types/band';
import { deleteVideoFile } from './utils/videoStorage';

function usePersistentState<T>(key: string, fallback: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved) return JSON.parse(saved) as T;
    } catch {
      // ignore storage errors
    }
    return fallback;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [key, state]);

  return [state, setState];
}

export default function App() {
  const [showOpening, setShowOpening] = useState(true);
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('ruangband_theme_dark_v2');
      if (saved === 'false') return false;
      if (saved === 'true') return true;
    } catch {
      // ignore storage errors
    }
    return true;
  });

  const [bandProfile, setBandProfile] = usePersistentState<BandProfile>(
    'ruangband_profile',
    INITIAL_BAND_PROFILE,
  );
  const [agendaPosterUrl, setAgendaPosterUrl] = usePersistentState<string>(
    'ruangband_agenda_poster',
    INITIAL_AGENDA_POSTER,
  );

  useEffect(() => {
    try {
      const synced = window.localStorage.getItem('ruangband_agenda_poster_promo_video_v5');
      if (!synced) {
        window.localStorage.setItem('ruangband_agenda_poster_promo_video_v5', '1');
        setAgendaPosterUrl(INITIAL_AGENDA_POSTER);
      }
    } catch {
      // ignore storage errors
    }
  }, [setAgendaPosterUrl]);

  useEffect(() => {
    if (bandProfile.name === 'Kala Senja' || bandProfile.formedYear === 2022) {
      setBandProfile((prev) => ({
        ...prev,
        name: prev.name === 'Kala Senja' ? 'Amanah Band' : prev.name,
        formedYear: prev.formedYear === 2022 ? 2025 : prev.formedYear,
      }));
    }
  }, [bandProfile.name, bandProfile.formedYear, setBandProfile]);

  useEffect(() => {
    try {
      const profileLocationSynced = window.localStorage.getItem('ruangband_profile_religi_tambun_v1');
      const profileBasecampSynced = window.localStorage.getItem('ruangband_profile_basecamp_v5');
      const profileSloganSynced = window.localStorage.getItem('ruangband_profile_slogan_v3');
      const profileFormedYearSynced = window.localStorage.getItem(
        'ruangband_profile_formed_year_2025_v1',
      );
      if (
        !profileLocationSynced ||
        !profileBasecampSynced ||
        !profileSloganSynced ||
        !profileFormedYearSynced
      ) {
        window.localStorage.setItem('ruangband_profile_religi_tambun_v1', '1');
        window.localStorage.setItem('ruangband_profile_basecamp_v5', '1');
        window.localStorage.setItem('ruangband_profile_slogan_v3', '1');
        window.localStorage.setItem('ruangband_profile_formed_year_2025_v1', '1');
        setBandProfile((prev) => ({
          ...prev,
          genre: !profileLocationSynced ? 'Indie Pop / Religi' : prev.genre,
          city: !profileLocationSynced ? 'Tambun Utara' : prev.city,
          basecamp: !profileBasecampSynced
            ? 'Grand Permata Residence Blok M7 No.36\nSriamur - Tambun Utara\nKab. Bekasi'
            : prev.basecamp,
          slogan: !profileSloganSynced
            ? 'Alunan Melodi Autentik, Nuansa Akhlak & Hati'
            : prev.slogan,
          formedYear: !profileFormedYearSynced ? 2025 : prev.formedYear,
        }));
      }
    } catch {
      // ignore storage errors
    }
  }, [setBandProfile]);
  const [schedules, setSchedules] = usePersistentState<ScheduleEvent[]>(
    'ruangband_schedules',
    INITIAL_SCHEDULES,
  );

  useEffect(() => {
    try {
      const schedulesEmptySynced = window.localStorage.getItem('ruangband_schedules_empty_v1');
      const revanScheduleSynced = window.localStorage.getItem('ruangband_schedule_revan_v2');
      const revanTimeSynced = window.localStorage.getItem('ruangband_schedule_revan_time_v3');
      const revanJan2027Synced = window.localStorage.getItem(
        'ruangband_schedule_revan_date_20270110_v4',
      );
      const latihan20261202Synced = window.localStorage.getItem(
        'ruangband_schedule_latihan_20261202_v5',
      );
      const removeLatihan20261202Synced = window.localStorage.getItem(
        'ruangband_schedule_remove_latihan_20261202_v6',
      );
      const latihan20261206Synced = window.localStorage.getItem(
        'ruangband_schedule_latihan_20261206_v9',
      );
      const latihan20261213Synced = window.localStorage.getItem(
        'ruangband_schedule_latihan_20261213_v10',
      );
      const revanJan172027Synced = window.localStorage.getItem(
        'ruangband_schedule_revan_date_20270117_v11',
      );
      const latihan20261219Synced = window.localStorage.getItem(
        'ruangband_schedule_latihan_20261219_v12',
      );
      const latihan20261220Synced = window.localStorage.getItem(
        'ruangband_schedule_latihan_20261220_v13',
      );
      if (
        !schedulesEmptySynced ||
        !revanScheduleSynced ||
        !revanTimeSynced ||
        !revanJan2027Synced ||
        !latihan20261202Synced ||
        !removeLatihan20261202Synced ||
        !latihan20261206Synced ||
        !latihan20261213Synced ||
        !revanJan172027Synced ||
        !latihan20261219Synced ||
        !latihan20261220Synced
      ) {
        window.localStorage.setItem('ruangband_schedules_empty_v1', '1');
        window.localStorage.setItem('ruangband_schedule_revan_v2', '1');
        window.localStorage.setItem('ruangband_schedule_revan_time_v3', '1');
        window.localStorage.setItem('ruangband_schedule_revan_date_20270110_v4', '1');
        window.localStorage.setItem('ruangband_schedule_latihan_20261202_v5', '1');
        window.localStorage.setItem('ruangband_schedule_remove_latihan_20261202_v6', '1');
        window.localStorage.setItem('ruangband_schedule_latihan_20261206_v9', '1');
        window.localStorage.setItem('ruangband_schedule_latihan_20261213_v10', '1');
        window.localStorage.setItem('ruangband_schedule_revan_date_20270117_v11', '1');
        window.localStorage.setItem('ruangband_schedule_latihan_20261219_v12', '1');
        window.localStorage.setItem('ruangband_schedule_latihan_20261220_v13', '1');
        const defaultSampleIds = new Set(['ev1', 'ev2', 'ev3', 'ev4', 'ev5', 'ev6']);
        setSchedules((prev) => {
          const cleaned = prev
            .filter((ev) => !defaultSampleIds.has(ev.id) && ev.id !== 'ev-latihan-20261202')
            .map((ev) => {
              let updated =
                ev.id === 'ev-revan-20261227' && !ev.startTime ? { ...ev, startTime: '16:00' } : ev;
              if (
                (!revanJan2027Synced || !revanJan172027Synced) &&
                (updated.id === 'ev-revan-20261227' ||
                  (updated.category === 'gig' &&
                    (updated.date === '2026-12-27' || updated.date === '2027-01-10')))
              ) {
                updated = { ...updated, date: '2027-01-17' };
              }
              if (updated.id === 'ev-latihan-20261206') {
                updated = {
                  ...updated,
                  date: !latihan20261220Synced
                    ? '2026-12-20'
                    : !latihan20261219Synced
                      ? '2026-12-19'
                      : !latihan20261213Synced
                        ? '2026-12-13'
                        : updated.date,
                  venue:
                    'Basecamp Amanah Band — Grand Permata Residence Blok M7 No.36, Sriamur - Tambun Utara, Kab. Bekasi',
                };
              }
              return updated;
            });
          const next = [...cleaned];
          INITIAL_SCHEDULES.forEach((item) => {
            if (!next.some((ev) => ev.id === item.id)) {
              next.push(item);
            }
          });
          return next;
        });
      }
    } catch {
      // ignore storage errors
    }
  }, [setSchedules]);
  const [songs, setSongs] = usePersistentState<Song[]>('ruangband_songs', INITIAL_SONGS);
  const [setlists, setSetlists] = usePersistentState<Setlist[]>(
    'ruangband_setlists',
    INITIAL_SETLISTS,
  );

  useEffect(() => {
    try {
      const setlistSongsEmptySynced = window.localStorage.getItem(
        'ruangband_setlist_songs_empty_v1',
      );
      const maulanaSongSynced = window.localStorage.getItem('ruangband_song_maulana_v2');
      const geishaSongSynced = window.localStorage.getItem('ruangband_song_kamu_yang_pertama_v3');
      const waliSongSynced = window.localStorage.getItem('ruangband_song_emang_dasar_v4');
      const t2SongSynced = window.localStorage.getItem('ruangband_song_lelaki_cadangan_v5');
      const republikSongSynced = window.localStorage.getItem('ruangband_song_selimut_tetangga_v6');
      const allSongsInSetlistSynced = window.localStorage.getItem(
        'ruangband_setlist_all_songs_v7',
      );
      const songYoutubeLinksSynced = window.localStorage.getItem(
        'ruangband_songs_youtube_links_v8',
      );
      const removeRequestMamaRevanSynced = window.localStorage.getItem(
        'ruangband_songs_remove_mama_revan_v9',
      );
      const lelakiCadanganDmSynced = window.localStorage.getItem(
        'ruangband_song_lelaki_cadangan_dm_v10',
      );
      if (
        !setlistSongsEmptySynced ||
        !maulanaSongSynced ||
        !geishaSongSynced ||
        !waliSongSynced ||
        !t2SongSynced ||
        !republikSongSynced ||
        !allSongsInSetlistSynced ||
        !songYoutubeLinksSynced ||
        !removeRequestMamaRevanSynced ||
        !lelakiCadanganDmSynced
      ) {
        window.localStorage.setItem('ruangband_setlist_songs_empty_v1', '1');
        window.localStorage.setItem('ruangband_song_maulana_v2', '1');
        window.localStorage.setItem('ruangband_song_kamu_yang_pertama_v3', '1');
        window.localStorage.setItem('ruangband_song_emang_dasar_v4', '1');
        window.localStorage.setItem('ruangband_song_lelaki_cadangan_v5', '1');
        window.localStorage.setItem('ruangband_song_selimut_tetangga_v6', '1');
        window.localStorage.setItem('ruangband_setlist_all_songs_v7', '1');
        window.localStorage.setItem('ruangband_songs_youtube_links_v8', '1');
        window.localStorage.setItem('ruangband_songs_remove_mama_revan_v9', '1');
        window.localStorage.setItem('ruangband_song_lelaki_cadangan_dm_v10', '1');
        const defaultSongIds = new Set(['s1', 's2', 's3', 's4', 's5', 's6', 's7']);
        const defaultSetlistIds = new Set(['sl1', 'sl2']);
        const initialSongsById = new Map(INITIAL_SONGS.map((s) => [s.id, s]));
        const mergedSongs = songs
          .filter((s) => !defaultSongIds.has(s.id))
          .map((existing) => {
            const target = initialSongsById.get(existing.id);
            let nextItem = existing;
            if (!songYoutubeLinksSynced && target) {
              nextItem = {
                ...nextItem,
                title: target.title,
                youtubeUrl: target.youtubeUrl || nextItem.youtubeUrl,
              };
            }
            if (!removeRequestMamaRevanSynced) {
              const cleanedTitle = nextItem.title.replace(/\s*\(Request Mama Revan\)/gi, '').trim();
              if (cleanedTitle !== nextItem.title) {
                nextItem = { ...nextItem, title: cleanedTitle };
              }
            }
            if (!lelakiCadanganDmSynced && existing.id === 's-lelaki-cadangan' && target) {
              nextItem = {
                ...nextItem,
                structure: target.structure,
              };
            }
            return nextItem;
          });
        INITIAL_SONGS.forEach((song) => {
          if (!mergedSongs.some((s) => s.id === song.id)) {
            mergedSongs.push(song);
          }
        });
        const allSongIds = mergedSongs.map((s) => s.id);
        setSongs(mergedSongs);
        setSetlists((prev) => {
          const cleaned = prev.filter((sl) => !defaultSetlistIds.has(sl.id));
          if (allSongsInSetlistSynced) return cleaned;
          const existingPrimary = cleaned.find((sl) => sl.id === 'sl-amanah-all');
          if (existingPrimary) {
            const mergedIds = [...existingPrimary.songIds];
            allSongIds.forEach((id) => {
              if (!mergedIds.includes(id)) mergedIds.push(id);
            });
            return cleaned.map((sl) =>
              sl.id === 'sl-amanah-all' ? { ...sl, songIds: mergedIds } : sl,
            );
          }
          const initialSetlist = INITIAL_SETLISTS[0];
          if (!initialSetlist) return cleaned;
          return [{ ...initialSetlist, songIds: allSongIds }, ...cleaned];
        });
      }
    } catch {
      // ignore storage errors
    }
  }, [songs, setSongs, setSetlists]);
  const [gear, setGear] = usePersistentState<GearItem[]>('ruangband_gear', INITIAL_GEAR);

  useEffect(() => {
    try {
      const gearEmptySynced = window.localStorage.getItem('ruangband_gear_empty_v1');
      const amanahGearSynced = window.localStorage.getItem('ruangband_gear_amanah_v2');
      const ampMicGearSynced = window.localStorage.getItem('ruangband_gear_amp_mic_v3');
      const removeOldAmpMicSynced = window.localStorage.getItem(
        'ruangband_gear_remove_amp_mic_v4',
      );
      const nuxStratSynced = window.localStorage.getItem('ruangband_gear_nux_strat_v5');
      const guitarTypoSynced = window.localStorage.getItem('ruangband_gear_guitar_typo_v6');
      const redRockStrat2Synced = window.localStorage.getItem('ruangband_gear_red_rock_strat_v7');
      const effectsProcessorSynced = window.localStorage.getItem(
        'ruangband_gear_effects_processor_v8',
      );
      const removeGuitarRedRockSynced = window.localStorage.getItem(
        'ruangband_gear_remove_guitar_red_rock_v9',
      );
      if (
        !gearEmptySynced ||
        !amanahGearSynced ||
        !ampMicGearSynced ||
        !removeOldAmpMicSynced ||
        !nuxStratSynced ||
        !guitarTypoSynced ||
        !redRockStrat2Synced ||
        !effectsProcessorSynced ||
        !removeGuitarRedRockSynced
      ) {
        window.localStorage.setItem('ruangband_gear_empty_v1', '1');
        window.localStorage.setItem('ruangband_gear_amanah_v2', '1');
        window.localStorage.setItem('ruangband_gear_amp_mic_v3', '1');
        window.localStorage.setItem('ruangband_gear_remove_amp_mic_v4', '1');
        window.localStorage.setItem('ruangband_gear_nux_strat_v5', '1');
        window.localStorage.setItem('ruangband_gear_guitar_typo_v6', '1');
        window.localStorage.setItem('ruangband_gear_red_rock_strat_v7', '1');
        window.localStorage.setItem('ruangband_gear_effects_processor_v8', '1');
        window.localStorage.setItem('ruangband_gear_remove_guitar_red_rock_v9', '1');
        const defaultSampleIds = new Set([
          'g1',
          'g2',
          'g3',
          'g4',
          'g5',
          'g6',
          'g7',
          'g8',
          'g9',
          'g-amp-mic',
          'g-red-rock-stratocaster',
        ]);
        setGear((prev) => {
          const next = prev
            .filter(
              (item) =>
                !defaultSampleIds.has(item.id) &&
                item.name !== 'Guitar Red Rock Stratocaster',
            )
            .map((item) => {
              if (
                item.id === 'g-kabel-gitar-pedal' ||
                item.name === 'Kabel Gitar & Pedal' ||
                item.name === 'Kabel Giutar & Guitar Effects Processor NUX MG-101' ||
                item.name === 'Kabel Guitar & Guitar Effects Processor NUX MG-101'
              ) {
                return {
                  ...item,
                  name: 'Kabel Guitar & Effects Processor NUX MG-101',
                };
              }
              return item;
            });
          INITIAL_GEAR.forEach((item) => {
            if (
              !next.some(
                (existing) => existing.id === item.id || existing.name === item.name,
              )
            ) {
              next.push(item);
            }
          });
          return next;
        });
      }
    } catch {
      // ignore storage errors
    }
  }, [setGear]);
  const [members, setMembers] = usePersistentState<BandMember[]>(
    'ruangband_members',
    INITIAL_MEMBERS,
  );

  const [uploadedPhotos, setUploadedPhotos] = usePersistentState<string[]>(
    'ruangband_uploaded_photos',
    INITIAL_UPLOADED_PHOTOS,
  );

  useEffect(() => {
    try {
      const lineupSynced = window.localStorage.getItem('ruangband_amanah_lineup_v1');
      const arifUploadedSynced = window.localStorage.getItem('ruangband_arif_uploaded_v3');
      const poncoUploadedSynced = window.localStorage.getItem('ruangband_ponco_uploaded_v4');
      const asyaUploadedSynced = window.localStorage.getItem('ruangband_asya_uploaded_v5');
      const budiUploadedSynced = window.localStorage.getItem('ruangband_budi_uploaded_v6');
      const removeOldUploadedPhotosSynced = window.localStorage.getItem(
        'ruangband_uploaded_photos_remove_old_5_v7',
      );
      const hdMemberPhotosSynced = window.localStorage.getItem('ruangband_members_hd_photos_v8');
      const poncoSharpSynced = window.localStorage.getItem('ruangband_ponco_sharp_v9');
      const asyaBudiSharpSynced = window.localStorage.getItem('ruangband_asya_budi_sharp_v10');
      const poncoArifSharpSynced = window.localStorage.getItem('ruangband_ponco_arif_sharp_v11');
      const poncoCrystalHdSynced = window.localStorage.getItem('ruangband_ponco_crystal_hd_v12');
      const arifCrystalHdSynced = window.localStorage.getItem('ruangband_arif_crystal_hd_v13');
      const poncoReplacedSynced = window.localStorage.getItem('ruangband_ponco_replaced_v14');
      const arifReplacedSynced = window.localStorage.getItem('ruangband_arif_replaced_v15');
      const arifReplacedV16Synced = window.localStorage.getItem('ruangband_arif_replaced_v16');
      const membersNoLogoSynced = window.localStorage.getItem('ruangband_members_nologo_v17');
      const arifBalancedSynced = window.localStorage.getItem('ruangband_arif_balanced_v18');
      const arifRevertSynced = window.localStorage.getItem('ruangband_arif_revert_v19');
      const poncoNewPhotoSynced = window.localStorage.getItem('ruangband_ponco_new_photo_v20');
      const membersNewOvalPhotosSynced = window.localStorage.getItem(
        'ruangband_members_oval_photos_v21',
      );
      const swapPoncoBudiSynced = window.localStorage.getItem(
        'ruangband_members_swap_ponco_budi_v22',
      );
      const needsMemberSync =
        !lineupSynced ||
        !arifUploadedSynced ||
        !poncoUploadedSynced ||
        !asyaUploadedSynced ||
        !budiUploadedSynced;

      if (
        needsMemberSync ||
        !removeOldUploadedPhotosSynced ||
        !hdMemberPhotosSynced ||
        !poncoSharpSynced ||
        !asyaBudiSharpSynced ||
        !poncoArifSharpSynced ||
        !poncoCrystalHdSynced ||
        !arifCrystalHdSynced ||
        !poncoReplacedSynced ||
        !arifReplacedSynced ||
        !arifReplacedV16Synced ||
        !membersNoLogoSynced ||
        !arifBalancedSynced ||
        !arifRevertSynced ||
        !poncoNewPhotoSynced ||
        !membersNewOvalPhotosSynced ||
        !swapPoncoBudiSynced
      ) {
        window.localStorage.setItem('ruangband_amanah_lineup_v1', '1');
        window.localStorage.setItem('ruangband_arif_uploaded_v3', '1');
        window.localStorage.setItem('ruangband_ponco_uploaded_v4', '1');
        window.localStorage.setItem('ruangband_asya_uploaded_v5', '1');
        window.localStorage.setItem('ruangband_budi_uploaded_v6', '1');
        window.localStorage.setItem('ruangband_uploaded_photos_remove_old_5_v7', '1');
        window.localStorage.setItem('ruangband_members_hd_photos_v8', '1');
        window.localStorage.setItem('ruangband_ponco_sharp_v9', '1');
        window.localStorage.setItem('ruangband_asya_budi_sharp_v10', '1');
        window.localStorage.setItem('ruangband_ponco_arif_sharp_v11', '1');
        window.localStorage.setItem('ruangband_ponco_crystal_hd_v12', '1');
        window.localStorage.setItem('ruangband_arif_crystal_hd_v13', '1');
        window.localStorage.setItem('ruangband_ponco_replaced_v14', '1');
        window.localStorage.setItem('ruangband_arif_replaced_v15', '1');
        window.localStorage.setItem('ruangband_arif_replaced_v16', '1');
        window.localStorage.setItem('ruangband_members_nologo_v17', '1');
        window.localStorage.setItem('ruangband_arif_balanced_v18', '1');
        window.localStorage.setItem('ruangband_arif_revert_v19', '1');
        window.localStorage.setItem('ruangband_ponco_new_photo_v20', '1');
        window.localStorage.setItem('ruangband_members_oval_photos_v21', '1');
        window.localStorage.setItem('ruangband_members_swap_ponco_budi_v22', '1');

        const newPoncoPhoto = '/assets/aistudio/2_3e41600c.png';
        const newArifPhoto = '/assets/aistudio/1_02fba840.png';
        const newAsyaPhoto = '/assets/aistudio/3_d76280c7.png';
        const newBudiPhoto = '/assets/aistudio/4_d43d0b9d.png';

        const hdUpgradeMap: Record<string, string> = {
          '/src/assets/images/ponco_hadi_nologo_1796202465081.jpg': newPoncoPhoto,
          '/assets/aistudio/feb4ee23-2706-47bc-b172-cb4efdaeff50_cd5d5780.png': newPoncoPhoto,
          '/src/assets/images/ponco_hadi_uploaded.jpg': newPoncoPhoto,
          '/src/assets/images/ponco_hadi_hd_1796185290232.jpg': newPoncoPhoto,
          '/src/assets/images/ponco_hadi_sharp_1796185458482.jpg': newPoncoPhoto,
          '/src/assets/images/ponco_hadi_hd_sharp_1796193876158.jpg': newPoncoPhoto,
          '/src/assets/images/ponco_hadi_crystal_hd_1796200831368.jpg': newPoncoPhoto,
          '/src/assets/images/member_ponco_guitarist_1795797606064.jpg': newPoncoPhoto,
          '/src/assets/images/arif_pratama_nologo_1796202466050.jpg': newArifPhoto,
          '/assets/aistudio/059b2e80-0033-4637-bbc8-3ad3d14191d1_ff26b133.png': newArifPhoto,
          '/assets/aistudio/b2cadef1-8143-4172-8105-1264a5ce59dc_7feedc51.png': newArifPhoto,
          '/src/assets/images/arif_pratama_balanced_1796205000000.jpg': newArifPhoto,
          '/src/assets/images/arif_pratama_uploaded.jpg': newArifPhoto,
          '/src/assets/images/arif_pratama_hd_1796185291905.jpg': newArifPhoto,
          '/src/assets/images/arif_pratama_hd_sharp_1796193875368.jpg': newArifPhoto,
          '/src/assets/images/arif_pratama_crystal_hd_1796201092793.jpg': newArifPhoto,
          '/src/assets/images/arif_from_upload_1795798585138.jpg': newArifPhoto,
          '/src/assets/images/member_arif_drummer_1795798274231.jpg': newArifPhoto,
          '/src/assets/images/member_drummer_1795759793324.jpg': newArifPhoto,
          '/src/assets/images/asya_azizah_nologo_1796202464100.jpg': newAsyaPhoto,
          '/src/assets/images/asya_azizah_uploaded.jpg': newAsyaPhoto,
          '/src/assets/images/asya_azizah_hd_1796185292551.jpg': newAsyaPhoto,
          '/src/assets/images/asya_azizah_sharp_1796185603298.jpg': newAsyaPhoto,
          '/src/assets/images/budi_utama_nologo_1796202465777.jpg': newBudiPhoto,
          '/src/assets/images/budi_utama_uploaded.jpg': newBudiPhoto,
          '/src/assets/images/budi_utama_hd_1796185292560.jpg': newBudiPhoto,
          '/src/assets/images/budi_utama_sharp_1796185604312.jpg': newBudiPhoto,
        };

        if (needsMemberSync) {
          setMembers((prev) =>
            INITIAL_MEMBERS.map((target) => {
              const existing = prev.find((m) => m.name === target.name);
              if (
                existing &&
                existing.avatarUrl.startsWith('data:') &&
                !target.name.toLowerCase().includes('ponco') &&
                !target.name.toLowerCase().includes('arif') &&
                !target.name.toLowerCase().includes('asya') &&
                !target.name.toLowerCase().includes('budi')
              ) {
                return { ...target, avatarUrl: existing.avatarUrl };
              }
              return target;
            }),
          );
        } else if (
          !hdMemberPhotosSynced ||
          !poncoSharpSynced ||
          !asyaBudiSharpSynced ||
          !poncoArifSharpSynced ||
          !poncoCrystalHdSynced ||
          !arifCrystalHdSynced ||
          !poncoReplacedSynced ||
          !arifReplacedSynced ||
          !arifReplacedV16Synced ||
          !membersNoLogoSynced ||
          !arifBalancedSynced ||
          !arifRevertSynced ||
          !poncoNewPhotoSynced ||
          !membersNewOvalPhotosSynced ||
          !swapPoncoBudiSynced
        ) {
          setMembers((prev) => {
            const updated = prev.map((member) => {
              const lower = member.name.toLowerCase();
              if (!membersNoLogoSynced) {
                if (lower.includes('ponco')) return { ...member, avatarUrl: newPoncoPhoto };
                if (lower.includes('arif')) return { ...member, avatarUrl: newArifPhoto };
                if (lower.includes('asya')) return { ...member, avatarUrl: newAsyaPhoto };
                if (lower.includes('budi')) return { ...member, avatarUrl: newBudiPhoto };
              }
              if (!poncoNewPhotoSynced && lower.includes('ponco')) {
                return { ...member, avatarUrl: newPoncoPhoto };
              }
              if (!membersNewOvalPhotosSynced) {
                if (lower.includes('arif')) return { ...member, avatarUrl: newArifPhoto };
                if (lower.includes('asya')) return { ...member, avatarUrl: newAsyaPhoto };
                if (lower.includes('budi')) return { ...member, avatarUrl: newBudiPhoto };
              }
              if ((!arifBalancedSynced || !arifRevertSynced) && lower.includes('arif')) {
                return { ...member, avatarUrl: newArifPhoto };
              }
              const upgraded = hdUpgradeMap[member.avatarUrl];
              return upgraded ? { ...member, avatarUrl: upgraded } : member;
            });

            if (!swapPoncoBudiSynced) {
              const poncoIdx = updated.findIndex((m) => m.name.toLowerCase().includes('ponco'));
              const budiIdx = updated.findIndex((m) => m.name.toLowerCase().includes('budi'));
              if (poncoIdx !== -1 && budiIdx !== -1 && poncoIdx !== budiIdx) {
                const temp = updated[poncoIdx];
                updated[poncoIdx] = updated[budiIdx];
                updated[budiIdx] = temp;
              }
            }

            return updated;
          });
        }

        const removedUploadedPhotos = new Set([
          '/src/assets/images/ponco_hadi_nologo_1796202465081.jpg',
          '/src/assets/images/arif_pratama_nologo_1796202466050.jpg',
          '/src/assets/images/asya_azizah_nologo_1796202464100.jpg',
          '/src/assets/images/budi_utama_nologo_1796202465777.jpg',
          '/assets/aistudio/feb4ee23-2706-47bc-b172-cb4efdaeff50_cd5d5780.png',
          '/assets/aistudio/059b2e80-0033-4637-bbc8-3ad3d14191d1_ff26b133.png',
          '/assets/aistudio/b2cadef1-8143-4172-8105-1264a5ce59dc_7feedc51.png',
          '/src/assets/images/arif_pratama_balanced_1796205000000.jpg',
          '/src/assets/images/arif_from_upload_1795798585138.jpg',
          '/src/assets/images/member_arif_drummer_1795798274231.jpg',
          '/src/assets/images/member_ponco_guitarist_1795797606064.jpg',
          '/src/assets/images/member_asya_vocalist_1795797872031.jpg',
          '/src/assets/images/member_bassist_1795759792468.jpg',
          '/src/assets/images/member_drummer_1795759793324.jpg',
          '/src/assets/images/ponco_hadi_uploaded.jpg',
          '/src/assets/images/ponco_hadi_hd_1796185290232.jpg',
          '/src/assets/images/ponco_hadi_sharp_1796185458482.jpg',
          '/src/assets/images/ponco_hadi_hd_sharp_1796193876158.jpg',
          '/src/assets/images/ponco_hadi_crystal_hd_1796200831368.jpg',
          '/src/assets/images/arif_pratama_uploaded.jpg',
          '/src/assets/images/arif_pratama_hd_1796185291905.jpg',
          '/src/assets/images/arif_pratama_hd_sharp_1796193875368.jpg',
          '/src/assets/images/arif_pratama_crystal_hd_1796201092793.jpg',
          '/src/assets/images/asya_azizah_uploaded.jpg',
          '/src/assets/images/asya_azizah_hd_1796185292551.jpg',
          '/src/assets/images/asya_azizah_sharp_1796185603298.jpg',
          '/src/assets/images/budi_utama_uploaded.jpg',
          '/src/assets/images/budi_utama_hd_1796185292560.jpg',
          '/src/assets/images/budi_utama_sharp_1796185604312.jpg',
        ]);

        setUploadedPhotos((prev) => {
          const base = needsMemberSync ? [...INITIAL_UPLOADED_PHOTOS] : [];
          const merged = [...base];
          prev.forEach((p) => {
            const mapped = hdUpgradeMap[p] || p;
            if (!removedUploadedPhotos.has(mapped) && !merged.includes(mapped)) {
              merged.push(mapped);
            }
          });
          [newBudiPhoto, newAsyaPhoto, newPoncoPhoto, newArifPhoto].forEach((photo) => {
            if (!merged.includes(photo)) {
              merged.push(photo);
            }
          });
          return merged.filter((p) => !removedUploadedPhotos.has(p));
        });
      }
    } catch {
      // ignore storage errors
    }
  }, [setMembers, setUploadedPhotos]);
  const [finance, setFinance] = usePersistentState<FinanceEntry[]>(
    'ruangband_finance',
    INITIAL_FINANCE,
  );

  useEffect(() => {
    try {
      const financeZeroSynced = window.localStorage.getItem('ruangband_finance_zero_v1');
      const financeKhitananSynced = window.localStorage.getItem('ruangband_finance_khitanan_v2');
      const financeJan2027Synced = window.localStorage.getItem(
        'ruangband_finance_khitanan_date_20270110_v3',
      );
      const financeJan172027Synced = window.localStorage.getItem(
        'ruangband_finance_khitanan_date_20270117_v4',
      );
      if (
        !financeZeroSynced ||
        !financeKhitananSynced ||
        !financeJan2027Synced ||
        !financeJan172027Synced
      ) {
        window.localStorage.setItem('ruangband_finance_zero_v1', '1');
        window.localStorage.setItem('ruangband_finance_khitanan_v2', '1');
        window.localStorage.setItem('ruangband_finance_khitanan_date_20270110_v3', '1');
        window.localStorage.setItem('ruangband_finance_khitanan_date_20270117_v4', '1');
        const defaultSampleIds = new Set(['f1', 'f2', 'f3', 'f4', 'f5']);
        setFinance((prev) => {
          const cleaned = prev
            .filter((entry) => !defaultSampleIds.has(entry.id))
            .map((entry) => {
              if (
                (!financeJan2027Synced || !financeJan172027Synced) &&
                (entry.id === 'f-khitanan-20261227' ||
                  ((entry.date === '2026-12-27' || entry.date === '2027-01-10') &&
                    entry.amount === 500000 &&
                    entry.description.trim().toLowerCase() === 'manggung acara khitanan'))
              ) {
                return { ...entry, date: '2027-01-17' };
              }
              return entry;
            });
          if (financeKhitananSynced) return cleaned;
          const next = [...cleaned];
          INITIAL_FINANCE.forEach((item) => {
            const exists = next.some(
              (entry) =>
                entry.id === item.id ||
                (entry.date === item.date &&
                  entry.amount === item.amount &&
                  entry.description.trim().toLowerCase() === item.description.trim().toLowerCase()),
            );
            if (!exists) next.push(item);
          });
          return next;
        });
      }
    } catch {
      // ignore storage errors
    }
  }, [setFinance]);

  const [documentationPhotos, setDocumentationPhotos] = usePersistentState<DocumentationPhoto[]>(
    'ruangband_documentation_photos',
    INITIAL_DOCUMENTATION_PHOTOS,
  );

  useEffect(() => {
    try {
      const docsMembersRemoved = window.localStorage.getItem('ruangband_docs_remove_members_v2');
      const docsBatchSynced = window.localStorage.getItem('ruangband_docs_event_batch_v3');
      const docsPromoBannerSynced = window.localStorage.getItem('ruangband_docs_promo_banner_v4');
      const docsSep19Synced = window.localStorage.getItem('ruangband_docs_sep19_2026_v5');
      const docsNov15Synced = window.localStorage.getItem('ruangband_docs_nov15_2025_v6');
      const docsAug29Synced = window.localStorage.getItem('ruangband_docs_aug29_2026_v7');
      if (
        !docsMembersRemoved ||
        !docsBatchSynced ||
        !docsPromoBannerSynced ||
        !docsSep19Synced ||
        !docsNov15Synced ||
        !docsAug29Synced
      ) {
        window.localStorage.setItem('ruangband_docs_remove_members_v2', '1');
        window.localStorage.setItem('ruangband_docs_event_batch_v3', '1');
        window.localStorage.setItem('ruangband_docs_promo_banner_v4', '1');
        window.localStorage.setItem('ruangband_docs_sep19_2026_v5', '1');
        window.localStorage.setItem('ruangband_docs_nov15_2025_v6', '1');
        window.localStorage.setItem('ruangband_docs_aug29_2026_v7', '1');
        const memberDocIds = new Set([
          'doc-uploaded-ponco',
          'doc-uploaded-arif',
          'doc-uploaded-asya',
          'doc-uploaded-budi',
        ]);
        setDocumentationPhotos((prev) => {
          const filteredPrev = prev
            .filter((item) => !memberDocIds.has(item.id))
            .map((item) => {
              if (
                !docsSep19Synced &&
                (item.id === 'doc-maulid-darurrahman-stage' ||
                  item.id === 'doc-maulid-darurrahman-full')
              ) {
                return { ...item, date: '2026-09-19' };
              }
              if (
                !docsNov15Synced &&
                (item.id === 'doc-maulid-sriamur-stage' ||
                  item.id === 'doc-maulid-sriamur-closeup')
              ) {
                return { ...item, date: '2025-11-15' };
              }
              if (
                !docsAug29Synced &&
                (item.id === 'doc-hutri-81-action' ||
                  item.id === 'doc-hutri-81-crowd')
              ) {
                return { ...item, date: '2026-08-29' };
              }
              return item;
            });
          if (docsBatchSynced && docsPromoBannerSynced) return filteredPrev;
          const existingIds = new Set(filteredPrev.map((item) => item.id));
          const existingUrls = new Set(filteredPrev.map((item) => item.imageUrl));
          const additions = INITIAL_DOCUMENTATION_PHOTOS.filter(
            (item) => !existingIds.has(item.id) && !existingUrls.has(item.imageUrl),
          );
          return [...additions, ...filteredPrev];
        });
      }
    } catch {
      // ignore storage errors
    }
  }, [setDocumentationPhotos]);

  const [videos, setVideos] = usePersistentState<VideoItem[]>(
    'ruangband_videos',
    INITIAL_VIDEOS,
  );

  useEffect(() => {
    try {
      const videoSynced = window.localStorage.getItem('ruangband_videos_mari_berserah_v1');
      const compressedSynced = window.localStorage.getItem('ruangband_videos_mari_berserah_compressed_v2');
      const benderaSynced = window.localStorage.getItem('ruangband_videos_bendera_hut_ri_v3');
      const wonderWomanSynced = window.localStorage.getItem('ruangband_videos_wonder_woman_hut_ri_v4');
      const maulanaYoutubeSynced = window.localStorage.getItem('ruangband_videos_maulana_youtube_v5');
      const assholatuYoutubeSynced = window.localStorage.getItem(
        'ruangband_videos_assholatu_youtube_v6',
      );
      const removeMariBerserahSynced = window.localStorage.getItem(
        'ruangband_videos_remove_mari_berserah_v7',
      );
      const mariBerserahYoutubeSynced = window.localStorage.getItem(
        'ruangband_videos_mari_berserah_youtube_v8',
      );
      const hubbukaFiQalbiYoutubeSynced = window.localStorage.getItem(
        'ruangband_videos_hubbuka_fi_qalbi_youtube_v9',
      );
      const nov152025VideosSynced = window.localStorage.getItem(
        'ruangband_videos_nov15_2025_v10',
      );
      const aug292026VideosSynced = window.localStorage.getItem(
        'ruangband_videos_aug29_2026_v11',
      );
      const removeMp4FilesSynced = window.localStorage.getItem(
        'ruangband_videos_remove_mp4_files_v12',
      );
      const hutRi81YoutubeSynced = window.localStorage.getItem(
        'ruangband_videos_hut_ri_81_youtube_v13',
      );
      const hutRi81TitlesSynced = window.localStorage.getItem(
        'ruangband_videos_hut_ri_81_titles_v14',
      );
      if (
        !videoSynced ||
        !compressedSynced ||
        !benderaSynced ||
        !wonderWomanSynced ||
        !maulanaYoutubeSynced ||
        !assholatuYoutubeSynced ||
        !removeMariBerserahSynced ||
        !mariBerserahYoutubeSynced ||
        !hubbukaFiQalbiYoutubeSynced ||
        !nov152025VideosSynced ||
        !aug292026VideosSynced ||
        !removeMp4FilesSynced ||
        !hutRi81YoutubeSynced ||
        !hutRi81TitlesSynced
      ) {
        window.localStorage.setItem('ruangband_videos_mari_berserah_v1', '1');
        window.localStorage.setItem('ruangband_videos_mari_berserah_compressed_v2', '1');
        window.localStorage.setItem('ruangband_videos_bendera_hut_ri_v3', '1');
        window.localStorage.setItem('ruangband_videos_wonder_woman_hut_ri_v4', '1');
        window.localStorage.setItem('ruangband_videos_maulana_youtube_v5', '1');
        window.localStorage.setItem('ruangband_videos_assholatu_youtube_v6', '1');
        window.localStorage.setItem('ruangband_videos_remove_mari_berserah_v7', '1');
        window.localStorage.setItem('ruangband_videos_mari_berserah_youtube_v8', '1');
        window.localStorage.setItem('ruangband_videos_hubbuka_fi_qalbi_youtube_v9', '1');
        window.localStorage.setItem('ruangband_videos_nov15_2025_v10', '1');
        window.localStorage.setItem('ruangband_videos_aug29_2026_v11', '1');
        window.localStorage.setItem('ruangband_videos_remove_mp4_files_v12', '1');
        window.localStorage.setItem('ruangband_videos_hut_ri_81_youtube_v13', '1');
        window.localStorage.setItem('ruangband_videos_hut_ri_81_titles_v14', '1');
        setVideos((prev) => {
          const filteredPrev = prev
            .filter(
              (v) =>
                v.id !== 'vid-mari-berserah-diri-20260919' &&
                v.id !== 'vid-bendera-hut-ri-81-20260820' &&
                v.id !== 'vid-wonder-woman-hut-ri-81-20260820' &&
                v.fileUrl !== '/assets/aistudio/IMG_0700_f21433fa.MOV' &&
                v.fileUrl !== '/assets/aistudio/mari_berserah_diri.mp4' &&
                v.fileUrl !== '/assets/aistudio/WhatsApp_Video_2026-08-30_at_00.27.10_9b4f031e.mp4' &&
                v.fileUrl !== '/assets/aistudio/WhatsApp_Video_2026-08-30_at_00.25.59_e2814400.mp4' &&
                v.title.trim().toLowerCase() !== 'mari berserah diri',
            )
            .map((v) => {
              let nextVideo = v;
              if (
                !nov152025VideosSynced &&
                (v.id === 'vid-maulana-ya-maulana-20251102' ||
                  v.id === 'vid-assholatu-alannabi-20251102')
              ) {
                nextVideo = { ...nextVideo, date: '2025-11-15' };
              }
              if (!hutRi81TitlesSynced) {
                if (v.id === 'vid-bendera-hut-ri-81-youtube-20260829') {
                  nextVideo = {
                    ...nextVideo,
                    title: 'Bendera - Cokelat',
                    notes:
                      'Penampilan live Amanah Band membawakan lagu Bendera - Cokelat di acara Pesta Perayaan HUT RI ke-81 di Lapangan Fasos RT 10 Grand Permata Residence.',
                  };
                } else if (v.id === 'vid-wonder-woman-hut-ri-81-youtube-20260829') {
                  nextVideo = {
                    ...nextVideo,
                    title: 'Wonder Woman - Mulan Jameela',
                    notes:
                      'Penampilan live Amanah Band membawakan lagu Wonder Woman - Mulan Jameela di acara Pesta Perayaan HUT RI ke-81 di Lapangan Fasos RT 10 Grand Permata Residence.',
                  };
                }
              }
              return nextVideo;
            });
          const existingIds = new Set(filteredPrev.map((v) => v.id));
          const existingUrls = new Set(filteredPrev.map((v) => v.fileUrl).filter(Boolean));
          const existingYoutubeUrls = new Set(
            filteredPrev.map((v) => v.youtubeUrl).filter(Boolean),
          );
          const additions = INITIAL_VIDEOS.filter(
            (item) =>
              !existingIds.has(item.id) &&
              (!item.fileUrl || !existingUrls.has(item.fileUrl)) &&
              (!item.youtubeUrl || !existingYoutubeUrls.has(item.youtubeUrl)),
          );
          return [...filteredPrev, ...additions];
        });
      }
    } catch {
      // ignore storage errors
    }
  }, [setVideos]);

  const [sessionVideoUrls, setSessionVideoUrls] = useState<Record<string, string>>({});

  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [unverifiedUser, setUnverifiedUser] = useState<User | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [workspaceReadyUid, setWorkspaceReadyUid] = useState<string | null>(null);
  const [firestoreFatalError, setFirestoreFatalError] = useState<Error | null>(null);
  const [loginNoticeName, setLoginNoticeName] = useState<string | null>(null);
  const [authNoticeError, setAuthNoticeError] = useState<string | null>(null);
  const [visitorNoticeEmail, setVisitorNoticeEmail] = useState<string | null>(null);

  const authorizedUser = isAuthorizedPersonnel(currentUser) ? currentUser : null;
  const isAuthorized = Boolean(authorizedUser);

  const bandProfileRef = useRef(bandProfile);
  bandProfileRef.current = bandProfile;
  const schedulesRef = useRef(schedules);
  schedulesRef.current = schedules;
  const financeRef = useRef(finance);
  financeRef.current = finance;

  if (firestoreFatalError) {
    throw firestoreFatalError;
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && !isGmailAccount(user.email)) {
        void signOutBand();
        setCurrentUser(null);
        setUnverifiedUser(null);
        setWorkspaceReadyUid(null);
        setAuthReady(true);
        setAuthNoticeError('Login hanya dapat menggunakan akun @gmail.com.');
        return;
      }
      if (user && !user.emailVerified) {
        setCurrentUser(null);
        setUnverifiedUser(user);
        setWorkspaceReadyUid(null);
        setAuthReady(true);
        return;
      }
      setUnverifiedUser(null);
      setCurrentUser(user);
      setAuthReady(true);
      if (!user) {
        setWorkspaceReadyUid(null);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !authorizedUser) return;
    let cancelled = false;

    void ensureBandWorkspaceAndMembership(
      authorizedUser,
      bandProfileRef.current,
      schedulesRef.current,
      financeRef.current,
    )
      .then(() => {
        if (!cancelled) {
          setWorkspaceReadyUid(authorizedUser.uid);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setFirestoreFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, authorizedUser]);

  useEffect(() => {
    if (!authReady || !authorizedUser || workspaceReadyUid !== authorizedUser.uid) return;

    const unsubProfile = subscribeSharedBandProfile(
      (remoteProfile) => {
        setBandProfile(remoteProfile);
      },
      (err) => setFirestoreFatalError(err),
    );

    const unsubSchedules = subscribeSharedSchedules(
      (remoteSchedules) => {
        try {
          const fsKey = 'ruangband_schedule_latihan_20261220_fs_v13';
          if (!window.localStorage.getItem(fsKey)) {
            const target = remoteSchedules.find((ev) => ev.id === 'ev-latihan-20261206');
            if (target) {
              window.localStorage.setItem(fsKey, '1');
              if (target.date !== '2026-12-20') {
                const updatedTarget = { ...target, date: '2026-12-20' };
                setSchedules(
                  remoteSchedules.map((ev) => (ev.id === target.id ? updatedTarget : ev)),
                );
                void updateSharedSchedule(authorizedUser, updatedTarget).catch((err) => {
                  setFirestoreFatalError(err instanceof Error ? err : new Error(String(err)));
                });
                return;
              }
            }
          }
        } catch {
          // ignore storage errors
        }
        setSchedules(remoteSchedules);
      },
      (err) => setFirestoreFatalError(err),
    );

    const unsubFinance = subscribeSharedFinance(
      (remoteFinance) => {
        setFinance(remoteFinance);
      },
      (err) => setFirestoreFatalError(err),
    );

    return () => {
      unsubProfile();
      unsubSchedules();
      unsubFinance();
    };
  }, [authReady, authorizedUser, workspaceReadyUid, setBandProfile, setSchedules, setFinance]);

  useEffect(() => {
    if (!loginNoticeName) return;
    const timer = window.setTimeout(() => setLoginNoticeName(null), 4500);
    return () => window.clearTimeout(timer);
  }, [loginNoticeName]);

  useEffect(() => {
    if (!authNoticeError) return;
    const timer = window.setTimeout(() => setAuthNoticeError(null), 5000);
    return () => window.clearTimeout(timer);
  }, [authNoticeError]);

  useEffect(() => {
    if (!visitorNoticeEmail) return;
    const timer = window.setTimeout(() => setVisitorNoticeEmail(null), 6000);
    return () => window.clearTimeout(timer);
  }, [visitorNoticeEmail]);

  const handleOpenLoginModal = () => {
    setAuthNoticeError(null);
    setLoginModalOpen(true);
  };

  const handleLoginEmailPassword = async (email: string, password: string) => {
    setIsSigningIn(true);
    setAuthNoticeError(null);
    setVisitorNoticeEmail(null);
    try {
      const credential = await signInWithEmailPassword(email, password);
      if (credential.user.emailVerified) {
        setUnverifiedUser(null);
        setCurrentUser(credential.user);
        setLoginModalOpen(false);
        const label =
          credential.user.displayName || credential.user.email || 'Personil Amanah Band';
        if (isAuthorizedPersonnel(credential.user)) {
          setLoginNoticeName(label);
        } else {
          setVisitorNoticeEmail(credential.user.email || label);
        }
      } else {
        setCurrentUser(null);
        setUnverifiedUser(credential.user);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleRegisterEmailPassword = async (
    email: string,
    password: string,
    displayName?: string,
  ) => {
    setIsSigningIn(true);
    setAuthNoticeError(null);
    setVisitorNoticeEmail(null);
    try {
      const credential = await registerWithEmailPassword(email, password, displayName);
      setCurrentUser(null);
      setUnverifiedUser(credential.user);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleResetPassword = async (email: string) => {
    setIsSigningIn(true);
    try {
      await resetPasswordWithEmail(email);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    setAuthNoticeError(null);
    setVisitorNoticeEmail(null);
    try {
      const credential = await signInWithGoogle();
      setUnverifiedUser(null);
      setCurrentUser(credential.user);
      setLoginModalOpen(false);
      const label =
        credential.user.displayName || credential.user.email || 'Personil Amanah Band';
      if (isAuthorizedPersonnel(credential.user)) {
        setLoginNoticeName(label);
      } else {
        setVisitorNoticeEmail(credential.user.email || label);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedUser) return;
    await resendVerificationEmail(unverifiedUser);
  };

  const handleCheckVerification = async (): Promise<boolean> => {
    if (!unverifiedUser) return false;
    const refreshed = await refreshEmailVerification(unverifiedUser);
    if (refreshed && refreshed.emailVerified) {
      setUnverifiedUser(null);
      setCurrentUser(refreshed);
      setLoginModalOpen(false);
      const label = refreshed.displayName || refreshed.email || 'Personil Amanah Band';
      if (isAuthorizedPersonnel(refreshed)) {
        setLoginNoticeName(label);
      } else {
        setVisitorNoticeEmail(refreshed.email || label);
      }
      return true;
    }
    return false;
  };

  const handleSignOut = async () => {
    try {
      setLoginNoticeName(null);
      setAuthNoticeError(null);
      setVisitorNoticeEmail(null);
      setUnverifiedUser(null);
      setCurrentUser(null);
      await signOutBand();
    } catch (err) {
      console.error('Sign-out error:', err);
    }
  };

  const runSharedWrite = async (action: (user: User) => Promise<void>) => {
    if (!authorizedUser) return;
    try {
      if (workspaceReadyUid !== authorizedUser.uid) {
        await ensureBandWorkspaceAndMembership(
          authorizedUser,
          bandProfileRef.current,
          schedulesRef.current,
          financeRef.current,
        );
        setWorkspaceReadyUid(authorizedUser.uid);
      }
      await action(authorizedUser);
    } catch (err) {
      setFirestoreFatalError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleUpdateBandProfile = (nextProfile: BandProfile) => {
    setBandProfile(nextProfile);
    if (authorizedUser) {
      void runSharedWrite((user) => saveSharedBandProfile(user, nextProfile));
    }
  };

  const handleAddSchedule = (ev: Omit<ScheduleEvent, 'id'>) => {
    if (authorizedUser) {
      void runSharedWrite(async (user) => {
        await createSharedSchedule(user, ev);
      });
      return;
    }
    setSchedules((prev) => [...prev, { ...ev, id: `ev-${Date.now()}` }]);
  };

  const handleUpdateSchedule = (updated: ScheduleEvent) => {
    setSchedules((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    if (authorizedUser) {
      void runSharedWrite((user) => updateSharedSchedule(user, updated));
    }
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedules((prev) => prev.filter((item) => item.id !== id));
    if (authorizedUser) {
      void runSharedWrite(() => deleteSharedSchedule(id));
    }
  };

  const handleAddFinance = (entry: Omit<FinanceEntry, 'id'>) => {
    if (!authorizedUser) return;
    void runSharedWrite(async (user) => {
      await createSharedFinanceEntry(user, entry);
    });
  };

  const handleDeleteFinance = (id: string) => {
    if (!authorizedUser) return;
    setFinance((prev) => prev.filter((f) => f.id !== id));
    void runSharedWrite(() => deleteSharedFinanceEntry(id));
  };

  const [stageSetlistId, setStageSetlistId] = useState<string | null>(null);
  const [scheduleTrigger, setScheduleTrigger] = useState(0);
  const [pendingNewSchedule, setPendingNewSchedule] = useState(false);
  const [songTrigger, setSongTrigger] = useState(0);
  const [gearTrigger, setGearTrigger] = useState(0);
  const [financeTrigger, setFinanceTrigger] = useState(0);
  const [documentationTrigger, setDocumentationTrigger] = useState(0);
  const [videoTrigger, setVideoTrigger] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('ruangband_theme_dark_v2', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handlePrimaryAction = () => {
    if (activeSection === 'overview') {
      setPendingNewSchedule(true);
      setActiveSection('schedule');
    } else if (activeSection === 'schedule') {
      setScheduleTrigger((c) => c + 1);
    } else if (activeSection === 'setlist') {
      setSongTrigger((c) => c + 1);
    } else if (activeSection === 'gear') {
      setGearTrigger((c) => c + 1);
    } else if (activeSection === 'members') {
      if (authorizedUser) {
        setFinanceTrigger((c) => c + 1);
      } else {
        handleOpenLoginModal();
      }
    } else if (activeSection === 'documentation') {
      if (authorizedUser) {
        setDocumentationTrigger((c) => c + 1);
      } else {
        handleOpenLoginModal();
      }
    } else if (activeSection === 'videos') {
      if (authorizedUser) {
        setVideoTrigger((c) => c + 1);
      } else {
        handleOpenLoginModal();
      }
    }
  };

  const activeStageSetlist = stageSetlistId
    ? setlists.find((sl) => sl.id === stageSetlistId) || null
    : null;
  const activeStageSongs = activeStageSetlist
    ? activeStageSetlist.songIds
        .map((id) => songs.find((s) => s.id === id))
        .filter((s): s is Song => Boolean(s))
    : [];

  return (
    <div className="relative min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {showOpening && (
        <OpeningSplash
          bandName={bandProfile.name}
          slogan={bandProfile.slogan}
          onComplete={() => setShowOpening(false)}
        />
      )}
      <div
        className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        <img
          src="/src/assets/images/doc_event_8.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-slate-50/52 dark:bg-slate-950/64 backdrop-blur-[1px]" />
      </div>

      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        bandProfile={bandProfile}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <TopBar
          bandName={bandProfile.name}
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onPrimaryAction={handlePrimaryAction}
          currentUser={currentUser}
          isAuthorized={isAuthorized}
          unverifiedUser={unverifiedUser}
          authReady={authReady}
          isSigningIn={isSigningIn}
          onSignIn={handleOpenLoginModal}
          onSignOut={() => void handleSignOut()}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {unverifiedUser && !loginModalOpen && (
            <div className="mb-5 p-3.5 rounded-xl border border-amber-500/45 bg-amber-50/85 dark:bg-amber-950/45 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
              <p className="leading-relaxed">
                Akun <strong className="font-semibold">{unverifiedUser.email}</strong> belum
                diverifikasi. Klik link verifikasi di Gmail Anda terlebih dahulu.
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleOpenLoginModal}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition-colors whitespace-nowrap"
                >
                  Verifikasi Email
                </button>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-amber-600/30 bg-white/70 dark:bg-white/10 text-amber-900 dark:text-amber-100 hover:bg-white transition-colors whitespace-nowrap"
                >
                  Keluar
                </button>
              </div>
            </div>
          )}

          {activeSection === 'overview' && (
            <OverviewView
              bandProfile={bandProfile}
              onUpdateBandProfile={handleUpdateBandProfile}
              agendaPosterUrl={agendaPosterUrl}
              onUpdateAgendaPoster={(nextUrl) => {
                if (!authorizedUser) return;
                setAgendaPosterUrl(nextUrl);
              }}
              schedules={schedules}
              songs={songs}
              setlists={setlists}
              onNavigate={setActiveSection}
              onCreateSchedule={() => {
                setPendingNewSchedule(true);
                setActiveSection('schedule');
              }}
              onOpenStageMode={(id) => setStageSetlistId(id)}
              currentUser={currentUser}
              isAuthorized={isAuthorized}
              isSigningIn={isSigningIn}
              onSignIn={handleOpenLoginModal}
            />
          )}

          {activeSection === 'schedule' && (
            <ScheduleView
              schedules={schedules}
              members={members}
              setlists={setlists}
              onAddEvent={handleAddSchedule}
              onUpdateEvent={handleUpdateSchedule}
              onDeleteEvent={handleDeleteSchedule}
              modalTriggerCount={scheduleTrigger}
              autoOpenCreate={pendingNewSchedule}
              onAutoOpenHandled={() => setPendingNewSchedule(false)}
              currentUser={currentUser}
              isAuthorized={isAuthorized}
              isSigningIn={isSigningIn}
              onSignIn={handleOpenLoginModal}
            />
          )}

          {activeSection === 'setlist' && (
            <SetlistView
              bandName={bandProfile.name}
              songs={songs}
              setlists={setlists}
              onAddSong={(song) =>
                setSongs((prev) => [...prev, { ...song, id: `s-${Date.now()}` }])
              }
              onUpdateSong={(updated) =>
                setSongs((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
              }
              onDeleteSong={(id) => {
                setSongs((prev) => prev.filter((s) => s.id !== id));
                setSetlists((prev) =>
                  prev.map((sl) => ({
                    ...sl,
                    songIds: sl.songIds.filter((sid) => sid !== id),
                  })),
                );
              }}
              onAddSetlist={(sl) =>
                setSetlists((prev) => [...prev, { ...sl, id: `sl-${Date.now()}` }])
              }
              onUpdateSetlist={(updated) =>
                setSetlists((prev) => prev.map((sl) => (sl.id === updated.id ? updated : sl)))
              }
              onDeleteSetlist={(id) =>
                setSetlists((prev) => prev.filter((sl) => sl.id !== id))
              }
              onOpenStageMode={(id) => setStageSetlistId(id)}
              modalTriggerCount={songTrigger}
            />
          )}

          {activeSection === 'gear' && (
            <GearView
              bandName={bandProfile.name}
              gear={gear}
              members={members}
              onAddGear={(item) =>
                setGear((prev) => [...prev, { ...item, id: `g-${Date.now()}` }])
              }
              onUpdateGear={(updated) =>
                setGear((prev) => prev.map((g) => (g.id === updated.id ? updated : g)))
              }
              onDeleteGear={(id) =>
                setGear((prev) => prev.filter((g) => g.id !== id))
              }
              onResetPacked={() =>
                setGear((prev) => prev.map((g) => ({ ...g, packed: false })))
              }
              modalTriggerCount={gearTrigger}
            />
          )}

          {activeSection === 'members' && (
            <MembersFinanceView
              bandProfile={bandProfile}
              members={isAuthorized ? members : members.map((m) => ({ ...m, phone: '' }))}
              finance={isAuthorized ? finance : []}
              uploadedPhotos={uploadedPhotos}
              onAddUploadedPhoto={(url) => {
                if (!authorizedUser) return;
                setUploadedPhotos((prev) => (prev.includes(url) ? prev : [url, ...prev]));
              }}
              onAddMember={(member) => {
                if (!authorizedUser) return;
                setMembers((prev) => [...prev, { ...member, id: `m-${Date.now()}` }]);
              }}
              onUpdateMember={(updated) => {
                if (!authorizedUser) return;
                setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
              }}
              onDeleteMember={(id) => {
                if (!authorizedUser) return;
                setMembers((prev) => prev.filter((m) => m.id !== id));
              }}
              onAddFinance={handleAddFinance}
              onDeleteFinance={handleDeleteFinance}
              modalTriggerCount={financeTrigger}
              currentUser={currentUser}
              isAuthorized={isAuthorized}
              isSigningIn={isSigningIn}
              onSignIn={handleOpenLoginModal}
              onSignOut={() => void handleSignOut()}
            />
          )}

          {activeSection === 'documentation' && (
            <DocumentationView
              photos={documentationPhotos}
              onAddPhotos={(items) => {
                if (!authorizedUser) return;
                setDocumentationPhotos((prev) => [
                  ...items.map((item, idx) => ({
                    ...item,
                    id: `doc-${Date.now()}-${idx}`,
                  })),
                  ...prev,
                ]);
              }}
              onUpdatePhoto={(updated) => {
                if (!authorizedUser) return;
                setDocumentationPhotos((prev) =>
                  prev.map((item) => (item.id === updated.id ? updated : item)),
                );
              }}
              onDeletePhoto={(id) => {
                if (!authorizedUser) return;
                setDocumentationPhotos((prev) => prev.filter((item) => item.id !== id));
              }}
              modalTriggerCount={documentationTrigger}
              currentUser={currentUser}
              isAuthorized={isAuthorized}
              isSigningIn={isSigningIn}
              onSignIn={handleOpenLoginModal}
            />
          )}

          {activeSection === 'videos' && (
            <VideoGalleryView
              videos={videos}
              sessionVideoUrls={sessionVideoUrls}
              onAddVideo={(video, sessionObjectUrl) => {
                if (!authorizedUser) return;
                setVideos((prev) => [video, ...prev]);
                if (sessionObjectUrl) {
                  setSessionVideoUrls((prev) => ({ ...prev, [video.id]: sessionObjectUrl }));
                }
              }}
              onUpdateVideo={(updated, sessionObjectUrl) => {
                if (!authorizedUser) return;
                setVideos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
                if (sessionObjectUrl) {
                  setSessionVideoUrls((prev) => {
                    if (prev[updated.id]) URL.revokeObjectURL(prev[updated.id]);
                    return { ...prev, [updated.id]: sessionObjectUrl };
                  });
                } else if (updated.sourceType === 'youtube') {
                  setSessionVideoUrls((prev) => {
                    if (!prev[updated.id]) return prev;
                    URL.revokeObjectURL(prev[updated.id]);
                    const next = { ...prev };
                    delete next[updated.id];
                    return next;
                  });
                }
              }}
              onDeleteVideo={(video) => {
                if (!authorizedUser) return;
                setVideos((prev) => prev.filter((v) => v.id !== video.id));
                setSessionVideoUrls((prev) => {
                  if (!prev[video.id]) return prev;
                  URL.revokeObjectURL(prev[video.id]);
                  const next = { ...prev };
                  delete next[video.id];
                  return next;
                });
                if (video.storageKey) {
                  void deleteVideoFile(video.storageKey);
                }
              }}
              modalTriggerCount={videoTrigger}
              currentUser={currentUser}
              isAuthorized={isAuthorized}
              isSigningIn={isSigningIn}
              onSignIn={handleOpenLoginModal}
            />
          )}
        </main>
      </div>

      {activeStageSetlist && activeStageSongs.length > 0 && (
        <StageModeOverlay
          bandName={bandProfile.name}
          setlist={activeStageSetlist}
          songs={activeStageSongs}
          onClose={() => setStageSetlistId(null)}
        />
      )}

      {loginNoticeName && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border border-emerald-500/45 bg-emerald-50/95 dark:bg-emerald-950/90 backdrop-blur-xl px-4 py-3 shadow-lg flex items-center gap-3 text-emerald-900 dark:text-emerald-100"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1 text-xs sm:text-sm">
            <div className="font-semibold">Berhasil Masuk</div>
            <div className="truncate text-emerald-800 dark:text-emerald-200">
              {loginNoticeName}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLoginNoticeName(null)}
            aria-label="Tutup notifikasi masuk"
            className="p-1 rounded-md text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200/50 dark:hover:bg-emerald-800/50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {visitorNoticeEmail && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border border-amber-500/45 bg-amber-50/95 dark:bg-amber-950/90 backdrop-blur-xl px-4 py-3 shadow-lg flex items-start gap-3 text-amber-950 dark:text-amber-100"
        >
          <div className="min-w-0 flex-1 text-xs sm:text-sm space-y-0.5">
            <div className="font-semibold">Masuk sebagai Pengunjung</div>
            <div className="text-amber-900 dark:text-amber-200 leading-relaxed">
              Email <span className="font-medium">{visitorNoticeEmail}</span> belum terdaftar.
              Upload/edit/hapus foto & video, CP personel, dan Buku Kas Band khusus untuk email
              personel terdaftar.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setVisitorNoticeEmail(null)}
            aria-label="Tutup pemberitahuan akses pengunjung"
            className="p-1 rounded-md text-amber-800 dark:text-amber-300 hover:bg-amber-200/50 dark:hover:bg-amber-800/50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {authNoticeError && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border border-red-500/45 bg-red-50/95 dark:bg-red-950/90 backdrop-blur-xl px-4 py-3 shadow-lg flex items-center gap-3 text-red-900 dark:text-red-100"
        >
          <div className="min-w-0 flex-1 text-xs sm:text-sm">
            <div className="font-semibold">Akun Tidak Diizinkan</div>
            <div className="text-red-800 dark:text-red-200">{authNoticeError}</div>
          </div>
          <button
            type="button"
            onClick={() => setAuthNoticeError(null)}
            aria-label="Tutup peringatan login"
            className="p-1 rounded-md text-red-700 dark:text-red-300 hover:bg-red-200/50 dark:hover:bg-red-800/50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <LoginModal
        isOpen={loginModalOpen}
        isSigningIn={isSigningIn}
        currentUser={currentUser}
        isAuthorized={isAuthorized}
        unverifiedUser={unverifiedUser}
        onClose={() => setLoginModalOpen(false)}
        onLoginEmailPassword={handleLoginEmailPassword}
        onRegisterEmailPassword={handleRegisterEmailPassword}
        onResetPassword={handleResetPassword}
        onLoginGoogle={handleGoogleSignIn}
        onResendVerification={handleResendVerification}
        onCheckVerification={handleCheckVerification}
        onSignOut={handleSignOut}
      />
    </div>
  );
}
