import { useMemo, useState, type ReactNode } from 'react';
import '../styles/feedback-admin.css';
import { numberFormat } from '../lib/constants';
import { audienceLabel, audienceOptions } from '../lib/feedback';
import type { AudienceType, FeedbackRow, FlashType } from '../types';

type FeedbackPageProps = {
  items: FeedbackRow[];
  loading: boolean;
  flash: string;
  flashType: FlashType;
  busy: boolean;
  onRefresh: () => void;
  onDelete: (id: string) => void;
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

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function InboxIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 13.5V19a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5.5" />
      <path d="M4 13.5 6.4 5.6A1.6 1.6 0 0 1 8 4.4h8a1.6 1.6 0 0 1 1.6 1.2L20 13.5" />
      <path d="M4 13.5h4.2l1.3 2.2h5l1.3-2.2H20" />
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

function BuildingIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 20h16M5.5 20V9.2l6-3.2v14M17.5 20V12l-6-3.6" />
      <path d="M8 10.5h1.2M8 13.5h1.2M8 16.5h1.2M15 13h1M15 16h1" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5l1.7 4.6 4.6 1.7-4.6 1.7L12 16.1l-1.7-4.6L5.7 9.8l4.6-1.7L12 3.5Z" />
      <path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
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

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21s6.5-5.6 6.5-10.4A6.5 6.5 0 0 0 5.5 10.6C5.5 15.4 12 21 12 21Z" />
      <circle cx="12" cy="10.4" r="2.3" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 7h15M9.5 7V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7" />
      <path d="M6.5 7l.8 12.1a1 1 0 0 0 1 .9h7.4a1 1 0 0 0 1-.9L17.5 7" />
      <path d="M10.2 11v5.4M13.8 11v5.4" />
    </svg>
  );
}

const audienceIcons: Record<AudienceType, ReactNode> = {
  masyarakat_umum: <UsersIcon />,
  instansi_pemerintah: <BuildingIcon />,
  lainnya: <SparkIcon />
};

export default function FeedbackPage({
  items,
  loading,
  flash,
  flashType,
  busy,
  onRefresh,
  onDelete,
  onBack
}: FeedbackPageProps) {
  const [query, setQuery] = useState('');
  const [audience, setAudience] = useState('all');

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return items.filter((item) => {
      if (audience !== 'all' && item.audience !== audience) return false;
      if (!keyword) return true;
      return [item.name, item.origin, item.message, audienceLabel(item.audience)]
        .some((value) => String(value ?? '').toLowerCase().includes(keyword));
    });
  }, [items, query, audience]);

  const countFor = (value: string) => items.filter((item) => item.audience === value).length;
  const total = items.length;
  const shareOf = (value: number) => total ? Math.round((value / total) * 100) : 0;

  return (
    <main className="page-content feedback-admin">
      <header className="fb-intro">
        <div className="fb-intro-copy">
          <span className="fb-eyebrow">Panel admin</span>
          <h1>Data feedback</h1>
          <p>Masukan dan saran yang dikirim pengguna melalui formulir di beranda publik.</p>
        </div>
        <div className="fb-intro-actions">
          <button className="button button-outline" onClick={onBack}>Kembali</button>
          <button className="button button-dark" onClick={onRefresh} disabled={loading}>
            {loading ? 'Memuat…' : 'Muat ulang'}
          </button>
        </div>
      </header>

      {flash ? <div className={`notice notice-${flashType}`}>{flash}</div> : null}

      <section className="fb-stats" aria-label="Ringkasan feedback">
        <article className="fb-stat" data-tone="total">
          <span className="fb-stat-icon" aria-hidden="true"><InboxIcon /></span>
          <span className="fb-stat-label">Total masukan</span>
          <strong>{numberFormat.format(total)}</strong>
          <span className="fb-stat-note">Masukan tersimpan</span>
        </article>
        {audienceOptions.map((option) => {
          const value = countFor(option.value);
          return (
            <article className="fb-stat" data-tone={option.value} key={option.value}>
              <span className="fb-stat-icon" aria-hidden="true">{audienceIcons[option.value]}</span>
              <span className="fb-stat-label">{option.label}</span>
              <strong>{numberFormat.format(value)}</strong>
              <span className="fb-stat-note">{shareOf(value)}% dari total</span>
            </article>
          );
        })}
      </section>

      <section className="fb-messages" aria-label="Daftar masukan">
        <div className="fb-list-head">
          <div>
            <h2>Kotak masuk</h2>
            <p>Menampilkan hingga 500 masukan terbaru.</p>
          </div>
          <span className="fb-count">
            {numberFormat.format(filtered.length)} dari {numberFormat.format(total)}
          </span>
        </div>

        <div className="fb-toolbar">
          <label className="fb-search">
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama, instansi, atau isi masukan…"
              aria-label="Cari masukan pengguna"
            />
          </label>
          <select
            value={audience}
            onChange={(event) => setAudience(event.target.value)}
            aria-label="Filter asal pengguna"
          >
            <option value="all">Semua asal pengguna</option>
            {audienceOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="fb-empty">
            <span className="loader" aria-hidden="true" />
            Memuat masukan…
          </div>
        ) : filtered.length ? (
          <div className="fb-grid">
            {filtered.map((item) => (
              <article className="fb-card" data-audience={item.audience} key={item.id}>
                <div className="fb-card-head">
                  <span className="fb-avatar" aria-hidden="true">{initials(item.name)}</span>
                  <div className="fb-card-identity">
                    <strong>{item.name}</strong>
                    <span className="fb-badge">{audienceLabel(item.audience)}</span>
                  </div>
                  <time dateTime={item.created_at}>{formatDateTime(item.created_at)}</time>
                </div>
                <p className="fb-card-origin"><PinIcon />{item.origin}</p>
                <p className="fb-card-message">{item.message}</p>
                <div className="fb-card-foot">
                  <button
                    className="fb-delete"
                    onClick={() => onDelete(item.id)}
                    disabled={busy}
                  >
                    <TrashIcon />
                    Hapus
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="fb-empty">
            {total
              ? 'Tidak ada masukan yang cocok dengan pencarian atau filter.'
              : 'Belum ada masukan dari pengguna. Formulir feedback tersedia di menu atas beranda publik.'}
          </div>
        )}
      </section>
    </main>
  );
}
