import { useMemo, useState } from 'react';
import '../styles/visits-admin.css';
import { numberFormat } from '../lib/constants';
import type { FlashType, VisitRow, VisitStats } from '../types';

type VisitsPageProps = {
  stats: VisitStats | null;
  visits: VisitRow[];
  loading: boolean;
  error: string;
  flash: string;
  flashType: FlashType;
  onRefresh: () => void;
  onBack: () => void;
};

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function dayLabel(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
}

function shortVisitor(id: string): string {
  return id.length > 10 ? `${id.slice(0, 8)}…` : id;
}

function referrerLabel(value: string | null): string {
  if (!value) return 'Langsung';
  try {
    return new URL(value).hostname.replace(/^www\./, '') || 'Langsung';
  } catch {
    return value;
  }
}

function deviceLabel(userAgent: string | null): string {
  const value = (userAgent ?? '').toLowerCase();
  if (!value) return 'Tidak diketahui';
  const os = value.includes('android') ? 'Android'
    : /iphone|ipad|ipod/.test(value) ? 'iOS'
      : value.includes('windows') ? 'Windows'
        : value.includes('mac os') || value.includes('macintosh') ? 'macOS'
          : value.includes('linux') ? 'Linux'
            : 'Lainnya';
  const browser = value.includes('edg/') ? 'Edge'
    : value.includes('chrome') || value.includes('crios') ? 'Chrome'
      : value.includes('firefox') || value.includes('fxios') ? 'Firefox'
        : value.includes('safari') ? 'Safari'
          : '';
  return browser ? `${browser} · ${os}` : os;
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3.1" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3.5 19.2a5.8 5.8 0 0 1 11 0" />
      <path d="M16 5.8a3 3 0 0 1 0 5.6M17.4 14.4a5 5 0 0 1 3.1 4.2" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="15" rx="2.2" />
      <path d="M3.5 10h17M8 3.5v4M16 3.5v4" />
      <path d="M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 16.8h2M11 16.8h2" />
    </svg>
  );
}

function TrendIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 17.5 9.5 12l3.5 3 7-7.5" />
      <path d="M15 7.5h5v5" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

export default function VisitsPage({
  stats,
  visits,
  loading,
  error,
  flash,
  flashType,
  onRefresh,
  onBack
}: VisitsPageProps) {
  const [query, setQuery] = useState('');
  const [range, setRange] = useState<'all' | 'today' | 'week'>('all');

  const days = stats?.by_day ?? [];
  const maxVisits = Math.max(1, ...days.map((day) => day.visits));

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayStart = startOfToday.getTime();
    const weekStart = Date.now() - 7 * 24 * 60 * 60 * 1000;

    return visits.filter((visit) => {
      const time = new Date(visit.visited_at).getTime();
      if (range === 'today' && !(time >= todayStart)) return false;
      if (range === 'week' && !(time >= weekStart)) return false;
      if (!keyword) return true;
      return [
        visit.path,
        visit.referrer ?? '',
        deviceLabel(visit.user_agent),
        visit.visitor_id
      ].some((value) => value.toLowerCase().includes(keyword));
    });
  }, [visits, query, range]);

  return (
    <main className="page-content visits-admin">
      <header className="vs-intro">
        <div className="vs-intro-copy">
          <span className="vs-eyebrow">Panel admin</span>
          <h1>Data kunjungan web</h1>
          <p>Kunjungan ke beranda publik, dihitung satu kali per sesi peramban pengunjung.</p>
        </div>
        <div className="vs-intro-actions">
          <button className="button button-outline" onClick={onBack}>Kembali</button>
          <button className="button button-dark" onClick={onRefresh} disabled={loading}>
            {loading ? 'Memuat…' : 'Muat ulang'}
          </button>
        </div>
      </header>

      {flash ? <div className={`notice notice-${flashType}`}>{flash}</div> : null}
      {error ? <div className="notice notice-warn">{error}</div> : null}

      <section className="vs-stats" aria-label="Ringkasan kunjungan">
        <article className="vs-stat" data-tone="total">
          <span className="vs-stat-icon" aria-hidden="true"><EyeIcon /></span>
          <span className="vs-stat-label">Total kunjungan</span>
          <strong>{numberFormat.format(stats?.total_visits ?? 0)}</strong>
          <span className="vs-stat-note">Sejak pencatatan dimulai</span>
        </article>
        <article className="vs-stat" data-tone="unique">
          <span className="vs-stat-icon" aria-hidden="true"><UsersIcon /></span>
          <span className="vs-stat-label">Pengunjung unik</span>
          <strong>{numberFormat.format(stats?.unique_visitors ?? 0)}</strong>
          <span className="vs-stat-note">Berdasarkan ID anonim peramban</span>
        </article>
        <article className="vs-stat" data-tone="today">
          <span className="vs-stat-icon" aria-hidden="true"><CalendarIcon /></span>
          <span className="vs-stat-label">Hari ini</span>
          <strong>{numberFormat.format(stats?.today_visits ?? 0)}</strong>
          <span className="vs-stat-note">
            {numberFormat.format(stats?.today_visitors ?? 0)} pengunjung unik
          </span>
        </article>
        <article className="vs-stat" data-tone="week">
          <span className="vs-stat-icon" aria-hidden="true"><TrendIcon /></span>
          <span className="vs-stat-label">7 hari terakhir</span>
          <strong>{numberFormat.format(stats?.week_visits ?? 0)}</strong>
          <span className="vs-stat-note">
            {stats?.last_visit_at
              ? `Terakhir ${formatDateTime(stats.last_visit_at)}`
              : 'Belum ada kunjungan'}
          </span>
        </article>
      </section>

      <section className="vs-chart-panel" aria-label="Tren kunjungan harian">
        <div className="vs-panel-head">
          <div>
            <h2>Tren 14 hari terakhir</h2>
            <p>Jumlah kunjungan beranda publik per hari (WIB).</p>
          </div>
          <span className="vs-chip">{numberFormat.format(stats?.total_visits ?? 0)} total kunjungan</span>
        </div>
        <div className="vs-chart">
          {days.length ? days.map((day) => {
            const height = day.visits ? Math.max(8, (day.visits / maxVisits) * 100) : 2;
            return (
              <div className="vs-chart-col" key={day.date} title={`${day.date}: ${numberFormat.format(day.visits)} kunjungan`}>
                <span className="vs-chart-value">{day.visits ? numberFormat.format(day.visits) : ''}</span>
                <span className="vs-chart-track">
                  <span className="vs-chart-bar" style={{ height: `${height}%` }} data-empty={day.visits ? 'false' : 'true'} />
                </span>
                <span className="vs-chart-day">{dayLabel(day.date)}</span>
              </div>
            );
          }) : <div className="vs-empty">Grafik akan tampil setelah data kunjungan tersedia.</div>}
        </div>
      </section>

      <section className="vs-list" aria-label="Daftar kunjungan">
        <div className="vs-list-head">
          <div>
            <h2>Kunjungan terbaru</h2>
            <p>Menampilkan hingga 500 kunjungan terakhir.</p>
          </div>
          <span className="vs-count">
            {numberFormat.format(filtered.length)} dari {numberFormat.format(visits.length)}
          </span>
        </div>

        <div className="vs-toolbar">
          <label className="vs-search">
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari halaman, sumber, atau perangkat…"
              aria-label="Cari data kunjungan"
            />
          </label>
          <select
            value={range}
            onChange={(event) => setRange(event.target.value as 'all' | 'today' | 'week')}
            aria-label="Filter waktu kunjungan"
          >
            <option value="all">Semua waktu</option>
            <option value="today">Hari ini</option>
            <option value="week">7 hari terakhir</option>
          </select>
        </div>

        {loading ? (
          <div className="vs-empty">
            <span className="loader" aria-hidden="true" />
            Memuat kunjungan…
          </div>
        ) : filtered.length ? (
          <div className="vs-table-wrap">
            <table className="vs-table">
              <thead>
                <tr>
                  <th scope="col">Waktu</th>
                  <th scope="col">Pengunjung</th>
                  <th scope="col">Halaman</th>
                  <th scope="col">Sumber</th>
                  <th scope="col">Perangkat</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((visit) => (
                  <tr key={visit.id}>
                    <td data-label="Waktu"><time dateTime={visit.visited_at}>{formatDateTime(visit.visited_at)}</time></td>
                    <td data-label="Pengunjung"><span className="vs-visitor" title={visit.visitor_id}>{shortVisitor(visit.visitor_id)}</span></td>
                    <td data-label="Halaman"><code>{visit.path}</code></td>
                    <td data-label="Sumber">{referrerLabel(visit.referrer)}</td>
                    <td data-label="Perangkat">{deviceLabel(visit.user_agent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="vs-empty">
            {visits.length
              ? 'Tidak ada kunjungan yang cocok dengan pencarian atau filter.'
              : 'Belum ada kunjungan tercatat. Kunjungan akan muncul setelah pengunjung membuka beranda publik.'}
          </div>
        )}
      </section>
    </main>
  );
}
