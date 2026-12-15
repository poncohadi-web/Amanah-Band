import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  DocumentData,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BandProfile,
  EventCategory,
  EventStatus,
  FinanceEntry,
  FinanceType,
  ScheduleEvent,
} from '../types/band';

export const SHARED_BAND_ID = 'amanah';

const BAND_DOC_PATH = `bands/${SHARED_BAND_ID}`;
const SCHEDULES_COLLECTION_PATH = `bands/${SHARED_BAND_ID}/schedules`;
const FINANCE_COLLECTION_PATH = `bands/${SHARED_BAND_ID}/finance`;
const FINANCE_SEED_META_PATH = `bands/${SHARED_BAND_ID}/meta/financeSeed`;

const VALID_CATEGORIES = new Set<EventCategory>(['gig', 'rehearsal', 'recording']);
const VALID_STATUSES = new Set<EventStatus>(['confirmed', 'pending', 'completed', 'cancelled']);
const VALID_FINANCE_TYPES = new Set<FinanceType>(['income', 'expense']);

function clampString(value: unknown, maxLength: number, fallback = ''): string {
  const str = typeof value === 'string' ? value.trim() : fallback;
  return str.slice(0, maxLength);
}

function normalizeTime(value: unknown): string {
  const trimmed = clampString(value, 5);
  return /^\d{2}:\d{2}$/.test(trimmed) ? trimmed : '';
}

function normalizeDate(value: unknown): string {
  const trimmed = clampString(value, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  return new Date().toISOString().slice(0, 10);
}

function normalizeId(rawId: string): string {
  const cleaned = rawId.replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 128);
  return cleaned || `ev-${Date.now()}`;
}

export function sanitizeBandProfilePayload(profile: BandProfile) {
  const parsedYear = Math.trunc(Number(profile.formedYear));
  const formedYear =
    Number.isFinite(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100 ? parsedYear : 2025;

  return {
    name: clampString(profile.name, 100) || 'Amanah Band',
    genre: clampString(profile.genre, 100) || 'Indie Pop / Religi',
    city: clampString(profile.city, 100) || 'Tambun Utara',
    basecamp:
      clampString(profile.basecamp, 300) ||
      'Grand Permata Residence Blok M7 No.36\nSriamur - Tambun Utara\nKab. Bekasi',
    slogan: clampString(profile.slogan ?? '', 200),
    formedYear,
  };
}

export function sanitizeSchedulePayload(ev: Omit<ScheduleEvent, 'id'>) {
  const category: EventCategory = VALID_CATEGORIES.has(ev.category) ? ev.category : 'rehearsal';
  const status: EventStatus = VALID_STATUSES.has(ev.status) ? ev.status : 'confirmed';
  const rawAmount = Number(ev.amount);
  const amount = Number.isFinite(rawAmount)
    ? Math.max(-1_000_000_000, Math.min(1_000_000_000, rawAmount))
    : 0;

  const uniqueAttendees: string[] = [];
  if (Array.isArray(ev.attendeeIds)) {
    for (const id of ev.attendeeIds) {
      if (typeof id === 'string') {
        const clean = id.trim().slice(0, 40);
        if (clean && !uniqueAttendees.includes(clean)) {
          uniqueAttendees.push(clean);
        }
      }
      if (uniqueAttendees.length >= 30) break;
    }
  }

  return {
    title: clampString(ev.title, 160) || 'Kegiatan Amanah Band',
    category,
    date: normalizeDate(ev.date),
    startTime: normalizeTime(ev.startTime),
    endTimeLabel: clampString(ev.endTimeLabel ?? '', 40),
    soundcheckTime: normalizeTime(ev.soundcheckTime ?? ''),
    venue: clampString(ev.venue, 240) || 'Basecamp Amanah Band',
    status,
    amount,
    notes: clampString(ev.notes ?? '', 2000),
    attendeeIds: uniqueAttendees,
    setlistId: clampString(ev.setlistId ?? '', 80),
  };
}

export function mapDocToBandProfile(data: DocumentData): BandProfile {
  return {
    name: typeof data.name === 'string' ? data.name : 'Amanah Band',
    genre: typeof data.genre === 'string' ? data.genre : 'Indie Pop / Religi',
    city: typeof data.city === 'string' ? data.city : 'Tambun Utara',
    basecamp: typeof data.basecamp === 'string' ? data.basecamp : '',
    slogan: typeof data.slogan === 'string' ? data.slogan : '',
    formedYear: typeof data.formedYear === 'number' ? data.formedYear : 2025,
  };
}

export function mapDocToScheduleEvent(id: string, data: DocumentData): ScheduleEvent {
  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    category: VALID_CATEGORIES.has(data.category) ? data.category : 'rehearsal',
    date: typeof data.date === 'string' ? data.date : '',
    startTime: typeof data.startTime === 'string' ? data.startTime : '',
    endTimeLabel:
      typeof data.endTimeLabel === 'string' && data.endTimeLabel ? data.endTimeLabel : undefined,
    soundcheckTime:
      typeof data.soundcheckTime === 'string' && data.soundcheckTime
        ? data.soundcheckTime
        : undefined,
    venue: typeof data.venue === 'string' ? data.venue : '',
    status: VALID_STATUSES.has(data.status) ? data.status : 'confirmed',
    amount: typeof data.amount === 'number' ? data.amount : 0,
    notes: typeof data.notes === 'string' ? data.notes : '',
    attendeeIds: Array.isArray(data.attendeeIds)
      ? data.attendeeIds.filter((item): item is string => typeof item === 'string')
      : [],
    setlistId: typeof data.setlistId === 'string' && data.setlistId ? data.setlistId : undefined,
  };
}

export function sanitizeFinancePayload(entry: Omit<FinanceEntry, 'id'>) {
  const type: FinanceType = VALID_FINANCE_TYPES.has(entry.type) ? entry.type : 'expense';
  const rawAmount = Math.abs(Number(entry.amount) || 0);
  const amount = Math.max(1, Math.min(1_000_000_000, Math.round(rawAmount)));

  return {
    date: normalizeDate(entry.date),
    description: clampString(entry.description, 160) || 'Transaksi Kas Band',
    category: clampString(entry.category, 60) || 'Operasional',
    type,
    amount,
  };
}

export function mapDocToFinanceEntry(id: string, data: DocumentData): FinanceEntry {
  return {
    id,
    date: typeof data.date === 'string' ? data.date : '',
    description: typeof data.description === 'string' ? data.description : '',
    category: typeof data.category === 'string' ? data.category : '',
    type: VALID_FINANCE_TYPES.has(data.type) ? data.type : 'expense',
    amount: typeof data.amount === 'number' ? data.amount : 0,
  };
}

export async function ensureBandWorkspaceAndMembership(
  user: User,
  fallbackProfile: BandProfile,
  initialSchedules: ScheduleEvent[],
  initialFinance: FinanceEntry[] = [],
): Promise<void> {
  const bandRef = doc(db, 'bands', SHARED_BAND_ID);
  let bandExists = false;

  try {
    const bandSnap = await getDoc(bandRef);
    bandExists = bandSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, BAND_DOC_PATH);
  }

  if (!bandExists) {
    const sanitizedProfile = sanitizeBandProfilePayload(fallbackProfile);
    try {
      await setDoc(bandRef, {
        bandId: SHARED_BAND_ID,
        ...sanitizedProfile,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, BAND_DOC_PATH);
    }
  }

  const membershipPath = `${BAND_DOC_PATH}/memberships/${user.uid}`;
  const memberRef = doc(db, 'bands', SHARED_BAND_ID, 'memberships', user.uid);
  let memberExists = false;

  try {
    const memberSnap = await getDoc(memberRef);
    memberExists = memberSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, membershipPath);
  }

  if (!memberExists) {
    const displayName =
      clampString(
        user.displayName || user.email?.split('@')[0] || 'Personil Amanah Band',
        100,
      ) || 'Personil Amanah Band';

    try {
      await setDoc(memberRef, {
        uid: user.uid,
        bandId: SHARED_BAND_ID,
        displayName,
        role: 'member',
        joinedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, membershipPath);
    }
  }

  // Only seed initial schedules the very first time the band document is initialized.
  if (!bandExists && initialSchedules.length > 0) {
    for (const ev of initialSchedules.slice(0, 10)) {
      const safeId = normalizeId(ev.id);
      const schedulePath = `${SCHEDULES_COLLECTION_PATH}/${safeId}`;
      try {
        await setDoc(doc(db, 'bands', SHARED_BAND_ID, 'schedules', safeId), {
          bandId: SHARED_BAND_ID,
          ...sanitizeSchedulePayload(ev),
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, schedulePath);
      }
    }
  }

  // One-time guarded seed for shared band cashbook entries
  const financeMetaRef = doc(db, 'bands', SHARED_BAND_ID, 'meta', 'financeSeed');
  let financeSeeded = false;
  try {
    const metaSnap = await getDoc(financeMetaRef);
    financeSeeded = metaSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, FINANCE_SEED_META_PATH);
  }

  if (!financeSeeded) {
    for (const entry of initialFinance.slice(0, 10)) {
      const safeId = normalizeId(entry.id);
      const financePath = `${FINANCE_COLLECTION_PATH}/${safeId}`;
      try {
        await setDoc(doc(db, 'bands', SHARED_BAND_ID, 'finance', safeId), {
          bandId: SHARED_BAND_ID,
          ...sanitizeFinancePayload(entry),
          createdBy: user.uid,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, financePath);
      }
    }
    try {
      await setDoc(financeMetaRef, {
        bandId: SHARED_BAND_ID,
        seededBy: user.uid,
        seededAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, FINANCE_SEED_META_PATH);
    }
  }
}

export function subscribeSharedBandProfile(
  onData: (profile: BandProfile) => void,
  onFatalError?: (err: Error) => void,
): Unsubscribe {
  const bandRef = doc(db, 'bands', SHARED_BAND_ID);
  return onSnapshot(
    bandRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(mapDocToBandProfile(snapshot.data()));
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, BAND_DOC_PATH);
      } catch (err) {
        if (onFatalError && err instanceof Error) {
          onFatalError(err);
          return;
        }
        throw err;
      }
    },
  );
}

export function subscribeSharedSchedules(
  onData: (schedules: ScheduleEvent[]) => void,
  onFatalError?: (err: Error) => void,
): Unsubscribe {
  const schedulesQuery = query(
    collection(db, 'bands', SHARED_BAND_ID, 'schedules'),
    where('bandId', '==', SHARED_BAND_ID),
    limit(100),
  );
  return onSnapshot(
    schedulesQuery,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) =>
        mapDocToScheduleEvent(docSnap.id, docSnap.data()),
      );
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, SCHEDULES_COLLECTION_PATH);
      } catch (err) {
        if (onFatalError && err instanceof Error) {
          onFatalError(err);
          return;
        }
        throw err;
      }
    },
  );
}

export async function saveSharedBandProfile(user: User, profile: BandProfile): Promise<void> {
  const bandRef = doc(db, 'bands', SHARED_BAND_ID);
  const sanitized = sanitizeBandProfilePayload(profile);
  try {
    await updateDoc(bandRef, {
      ...sanitized,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, BAND_DOC_PATH);
  }
}

export async function createSharedSchedule(
  user: User,
  event: Omit<ScheduleEvent, 'id'>,
): Promise<string> {
  const id = `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const schedulePath = `${SCHEDULES_COLLECTION_PATH}/${id}`;
  try {
    await setDoc(doc(db, 'bands', SHARED_BAND_ID, 'schedules', id), {
      bandId: SHARED_BAND_ID,
      ...sanitizeSchedulePayload(event),
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, schedulePath);
  }
}

export async function updateSharedSchedule(user: User, event: ScheduleEvent): Promise<void> {
  const safeId = normalizeId(event.id);
  const schedulePath = `${SCHEDULES_COLLECTION_PATH}/${safeId}`;
  try {
    await updateDoc(doc(db, 'bands', SHARED_BAND_ID, 'schedules', safeId), {
      ...sanitizeSchedulePayload(event),
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, schedulePath);
  }
}

export async function deleteSharedSchedule(scheduleId: string): Promise<void> {
  const safeId = normalizeId(scheduleId);
  const schedulePath = `${SCHEDULES_COLLECTION_PATH}/${safeId}`;
  try {
    await deleteDoc(doc(db, 'bands', SHARED_BAND_ID, 'schedules', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, schedulePath);
  }
}

export function subscribeSharedFinance(
  onData: (entries: FinanceEntry[]) => void,
  onFatalError?: (err: Error) => void,
): Unsubscribe {
  const financeQuery = query(
    collection(db, 'bands', SHARED_BAND_ID, 'finance'),
    where('bandId', '==', SHARED_BAND_ID),
    limit(200),
  );
  return onSnapshot(
    financeQuery,
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => mapDocToFinanceEntry(docSnap.id, docSnap.data()))
        .sort((a, b) => b.date.localeCompare(a.date));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, FINANCE_COLLECTION_PATH);
      } catch (err) {
        if (onFatalError && err instanceof Error) {
          onFatalError(err);
          return;
        }
        throw err;
      }
    },
  );
}

export async function createSharedFinanceEntry(
  user: User,
  entry: Omit<FinanceEntry, 'id'>,
): Promise<string> {
  const id = `f-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const entryPath = `${FINANCE_COLLECTION_PATH}/${id}`;
  try {
    await setDoc(doc(db, 'bands', SHARED_BAND_ID, 'finance', id), {
      bandId: SHARED_BAND_ID,
      ...sanitizeFinancePayload(entry),
      createdBy: user.uid,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, entryPath);
  }
}

export async function deleteSharedFinanceEntry(entryId: string): Promise<void> {
  const safeId = normalizeId(entryId);
  const entryPath = `${FINANCE_COLLECTION_PATH}/${safeId}`;
  try {
    await deleteDoc(doc(db, 'bands', SHARED_BAND_ID, 'finance', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, entryPath);
  }
}
