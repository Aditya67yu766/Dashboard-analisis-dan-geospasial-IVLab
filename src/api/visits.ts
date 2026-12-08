import { supabase } from './supabase';
import type { VisitRow, VisitStats } from '../types';

const VISITOR_KEY = 'iv-lab-visitor-id';
const SESSION_KEY = 'iv-lab-visit-recorded';

let cachedVisitorId = '';
let pendingRecord: Promise<void> | null = null;

function createVisitorId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * ID anonim yang tersimpan di peramban pengunjung. Dipakai untuk menghitung
 * pengunjung unik tanpa menyimpan data pribadi apa pun.
 */
export function visitorId(): string {
  if (cachedVisitorId) return cachedVisitorId;
  try {
    const stored = window.localStorage.getItem(VISITOR_KEY);
    if (stored) {
      cachedVisitorId = stored;
      return stored;
    }
    const created = createVisitorId();
    window.localStorage.setItem(VISITOR_KEY, created);
    cachedVisitorId = created;
    return created;
  } catch {
    // localStorage bisa diblokir (mode privat); ID tetap stabil per muat halaman.
    cachedVisitorId = createVisitorId();
    return cachedVisitorId;
  }
}

function alreadyRecorded(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markRecorded() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Abaikan bila sessionStorage tidak tersedia.
  }
}

/**
 * Mencatat satu kunjungan beranda per sesi peramban. Kesalahan diabaikan oleh
 * pemanggil agar halaman publik tetap dapat dibuka meski pencatatan gagal.
 */
export function recordVisit(path: string): Promise<void> {
  if (!supabase || alreadyRecorded()) return Promise.resolve();
  if (pendingRecord) return pendingRecord;

  const client = supabase;
  pendingRecord = (async () => {
    const { error } = await client.from('iv_lab_visits').insert({
      visitor_id: visitorId(),
      path: path.slice(0, 200),
      referrer: document.referrer ? document.referrer.slice(0, 300) : null,
      user_agent: typeof navigator !== 'undefined' && navigator.userAgent
        ? navigator.userAgent.slice(0, 300)
        : null
    });
    if (error) {
      pendingRecord = null;
      throw new Error(error.message);
    }
    markRecorded();
  })();

  return pendingRecord;
}

export async function fetchVisitStats(): Promise<VisitStats> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  const { data, error } = await supabase.rpc('public_iv_lab_visit_stats');
  if (error) throw new Error(error.message);
  return data as VisitStats;
}

export async function fetchVisits(limit = 2000): Promise<VisitRow[]> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  const { data, error } = await supabase
    .from('iv_lab_visits')
    .select('id, visitor_id, path, referrer, user_agent, visited_at')
    .order('visited_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as VisitRow[];
}
