import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { RegionKey, SolarSizeKey } from '../data/solarData';
import { db, handleFirestoreError, OperationType } from './firebase';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
const SESSION_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const DATE_REGEX = /^20[2-9][0-9]-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;
const SCREEN_SIZE_REGEX = /^[0-9]{2,5}x[0-9]{2,5}$/;
const MAX_REFERRER_LENGTH = 120;
const MAX_LANGUAGE_LENGTH = 20;
const SESSION_STORAGE_KEY = 'suriyasolar_visit_recorded_v1';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';

export interface SiteStatsRecord {
  totalVisits: number;
  dailyCount: number;
  lastVisitedDate: string;
  lastVisitedAt: Date | null;
}

export interface VisitLogRecord {
  id: string;
  sessionId: string;
  deviceType: DeviceType;
  selectedSize: SolarSizeKey;
  region: RegionKey;
  referrer: string;
  language: string;
  screenSize: string;
  visitedDate: string;
  createdAt: Date | null;
}

function getBangkokDateString(): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    if (DATE_REGEX.test(formatted)) {
      return formatted;
    }
  } catch {
    // fallback below
  }
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function detectDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

function getSanitizedReferrer(): string {
  if (typeof document === 'undefined' || !document.referrer) return 'direct';
  try {
    const url = new URL(document.referrer);
    const host = url.hostname.slice(0, MAX_REFERRER_LENGTH).trim();
    return host || 'direct';
  } catch {
    return 'direct';
  }
}

function getSanitizedLanguage(): string {
  if (typeof navigator === 'undefined' || !navigator.language) return 'th-TH';
  return navigator.language.slice(0, MAX_LANGUAGE_LENGTH).trim() || 'th-TH';
}

function getSanitizedScreenSize(): string {
  if (typeof window === 'undefined') return '1440x900';
  const w = Math.max(100, Math.min(99999, Math.round(window.innerWidth || 1440)));
  const h = Math.max(100, Math.min(99999, Math.round(window.innerHeight || 900)));
  const candidate = `${w}x${h}`;
  return SCREEN_SIZE_REGEX.test(candidate) ? candidate : '1440x900';
}

function generateSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 14);
  const raw = `${prefix}_${Date.now()}_${randomPart}`;
  return SESSION_ID_REGEX.test(raw) ? raw.slice(0, 64) : `${prefix}_${Date.now()}`;
}

export async function fetchSiteStats(): Promise<SiteStatsRecord | null> {
  const path = 'site_stats/overview';
  try {
    const snap = await getDoc(doc(db, 'site_stats', 'overview'));
    if (!snap.exists()) return null;
    const data = snap.data();
    const ts = data.lastVisitedAt instanceof Timestamp ? data.lastVisitedAt.toDate() : null;
    return {
      totalVisits: typeof data.totalVisits === 'number' ? data.totalVisits : 0,
      dailyCount: typeof data.dailyCount === 'number' ? data.dailyCount : 0,
      lastVisitedDate: typeof data.lastVisitedDate === 'string' ? data.lastVisitedDate : '',
      lastVisitedAt: ts,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function recordPageVisitOnce(
  selectedSize: SolarSizeKey,
  region: RegionKey
): Promise<SiteStatsRecord | null> {
  try {
    const alreadyRecorded = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (alreadyRecorded) {
      return await fetchSiteStats();
    }
  } catch {
    // sessionStorage unavailable; proceed with caution
  }

  const todayStr = getBangkokDateString();
  const sessionId = generateSafeId('sess');
  const visitId = generateSafeId('visit');
  const statsRef = doc(db, 'site_stats', 'overview');
  const visitRef = doc(db, 'visit_logs', visitId);

  const visitPayload = {
    sessionId,
    deviceType: detectDeviceType(),
    selectedSize,
    region,
    referrer: getSanitizedReferrer(),
    language: getSanitizedLanguage(),
    screenSize: getSanitizedScreenSize(),
    visitedDate: todayStr,
    createdAt: serverTimestamp(),
  };

  try {
    let nextTotal = 1;
    let nextDaily = 1;

    await runTransaction(db, async (tx) => {
      const statsSnap = await tx.get(statsRef);
      if (!statsSnap.exists()) {
        nextTotal = 1;
        nextDaily = 1;
        tx.set(statsRef, {
          totalVisits: 1,
          dailyCount: 1,
          lastVisitedDate: todayStr,
          lastVisitedAt: serverTimestamp(),
        });
      } else {
        const prev = statsSnap.data();
        const prevTotal = typeof prev.totalVisits === 'number' ? prev.totalVisits : 0;
        const prevDaily = typeof prev.dailyCount === 'number' ? prev.dailyCount : 0;
        const prevDate = typeof prev.lastVisitedDate === 'string' ? prev.lastVisitedDate : '';

        nextTotal = prevTotal + 1;
        nextDaily = prevDate === todayStr ? prevDaily + 1 : 1;

        tx.update(statsRef, {
          totalVisits: nextTotal,
          dailyCount: nextDaily,
          lastVisitedDate: todayStr,
          lastVisitedAt: serverTimestamp(),
        });
      }

      tx.set(visitRef, visitPayload);
    });

    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, visitId);
    } catch {
      // ignore storage failure
    }

    return {
      totalVisits: nextTotal,
      dailyCount: nextDaily,
      lastVisitedDate: todayStr,
      lastVisitedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `visit_logs/${visitId}`);
  }
}

export async function fetchRecentVisitLogs(maxCount = 50): Promise<VisitLogRecord[]> {
  const path = 'visit_logs';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(Math.max(1, Math.min(100, maxCount)))
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt instanceof Timestamp ? d.createdAt.toDate() : null;
      return {
        id: docSnap.id,
        sessionId: typeof d.sessionId === 'string' ? d.sessionId : '',
        deviceType: (d.deviceType as DeviceType) || 'desktop',
        selectedSize: (d.selectedSize as SolarSizeKey) || '5kw',
        region: (d.region as RegionKey) || 'central',
        referrer: typeof d.referrer === 'string' ? d.referrer : 'direct',
        language: typeof d.language === 'string' ? d.language : 'th-TH',
        screenSize: typeof d.screenSize === 'string' ? d.screenSize : '',
        visitedDate: typeof d.visitedDate === 'string' ? d.visitedDate : '',
        createdAt: ts,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteVisitLog(visitId: string): Promise<void> {
  const path = `visit_logs/${visitId}`;
  try {
    await deleteDoc(doc(db, 'visit_logs', visitId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
