export type NavSection =
  | 'overview'
  | 'schedule'
  | 'setlist'
  | 'gear'
  | 'members'
  | 'documentation'
  | 'videos';

export type EventCategory = 'gig' | 'rehearsal' | 'recording';

export type EventStatus = 'confirmed' | 'pending' | 'completed' | 'cancelled';

export interface BandProfile {
  name: string;
  genre: string;
  city: string;
  basecamp: string;
  slogan?: string;
  formedYear: number;
}

export interface ScheduleEvent {
  id: string;
  title: string;
  category: EventCategory;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTimeLabel?: string; // e.g. 'selesai'
  soundcheckTime?: string; // HH:MM
  venue: string;
  status: EventStatus;
  amount: number; // Positive for gig fee, negative or expense for studio rental
  notes: string;
  attendeeIds: string[];
  setlistId?: string;
}

export type SongReadiness = 'ready' | 'practice' | 'arrangement';

export interface Song {
  id: string;
  title: string;
  musicalKey: string;
  bpm: number;
  durationSec: number;
  readiness: SongReadiness;
  leadVocal: string;
  structure: string; // Chord progression & section cues
  notes: string;
  youtubeUrl?: string;
}

export interface Setlist {
  id: string;
  name: string;
  targetDurationMin: number;
  songIds: string[];
  notes: string;
  youtubeUrl?: string;
}

export type GearCategory = 'guitar_bass' | 'drums' | 'vocals_audio' | 'cables_misc';

export type GearCondition = 'prime' | 'service';

export interface GearItem {
  id: string;
  name: string;
  category: GearCategory;
  ownerId: string;
  condition: GearCondition;
  packed: boolean;
  notes: string;
}

export type MemberStatus = 'active' | 'session';

export interface BandMember {
  id: string;
  name: string;
  role: string;
  instrument: string;
  phone: string;
  status: MemberStatus;
  splitPct: number;
  avatarUrl: string;
}

export type FinanceType = 'income' | 'expense';

export interface FinanceEntry {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  category: string;
  type: FinanceType;
  amount: number;
}

export type DocumentationCategory = 'gig' | 'rehearsal' | 'backstage' | 'promo';

export interface DocumentationPhoto {
  id: string;
  title: string;
  category: DocumentationCategory;
  date: string; // YYYY-MM-DD
  location: string;
  caption: string;
  imageUrl: string;
}

export type VideoSourceType = 'youtube' | 'file';

export interface VideoItem {
  id: string;
  title: string;
  category: DocumentationCategory;
  date: string; // YYYY-MM-DD
  location: string;
  notes: string;
  sourceType: VideoSourceType;
  youtubeUrl?: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  storageKey?: string;
}
