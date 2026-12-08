import { type ReactNode } from 'react';
import '../styles/admin-home.css';
import { numberFormat } from '../lib/constants';
import type { Summary } from '../types';

type AdminHomePageProps = {
  summary: Summary | null;
  summaryError: string;
  configured: boolean;
  flash: string | null;
  flashType: string;
  onPage: (page: 'charts' | 'map') => void;
  onLogout: () => void;
  onManage: () => void;
  onFeedback: () => void;
  feedbackCount: number;
  onVisits: () => void;
  visitToday: number;
  visitTotal: number;
};

function adminNotice({ configured, summaryError }: { configured: boolean; summaryError: string }) {
  if (!configured) {
    return (
      <div className="notice notice-warn admin-notice">
        <strong>Supabase belum dikonfigurasi.</strong> Isi <code>.env.local</code> atau environment variables Vercel.
      </div>
    );
  }
  if (summaryError) {
    return (
      <div className="notice notice-warn admin-notice">
        <strong>Ringkasan belum dapat dimuat.</strong> {summaryError}
      </div>
    );
  }
  return null;
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h11M11 5l5 5-5 5" />
    </svg>
  );
}

function DatabaseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <ellipse cx="12" cy="6" rx="7.2" ry="2.8" />
      <path d="M4.8 6v12c0 1.5 3.2 2.8 7.2 2.8s7.2-1.3 7.2-2.8V6" />
      <path d="M4.8 12c0 1.5 3.2 2.8 7.2 2.8s7.2-1.3 7.2-2.8" />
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

function DropletIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5s6 6.2 6 10.2a6 6 0 0 1-12 0c0-4 6-10.2 6-10.2Z" />
      <path d="M9.5 14.4a2.6 2.6 0 0 0 2.5 2.6" />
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

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 15.5V4.5M8 8l4-3.5L16 8" />
      <path d="M4.5 14.5v3.6a1.9 1.9 0 0 0 1.9 1.9h11.2a1.9 1.9 0 0 0 1.9-1.9v-3.6" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 19V5M4 19h16" />
      <path d="M8 15l3.4-4 3 2.4L20 7" />
      <circle cx="20" cy="7" r="1.3" />
    </svg>
  );
}

function MapIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 18l-5 2V6l5-2 6 2 5-2v14l-5 2-6-2Z" />
      <path d="M9 4v14M15 6v14" />
    </svg>
  );
}

function VisitIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3.1" />
    </svg>
  );
}

function MessageIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 11.5a8.4 8.4 0 0 1-8.4 8.4 9.8 9.8 0 0 1-3.3-.6L3 21l1.7-4.3A8.3 8.3 0 0 1 3.6 11 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21s7-3.2 7-9V6.2L12 3.5 5 6.2V12c0 5.8 7 9 7 9Z" />
      <path d="M9.2 11.8l2 2 3.6-3.9" />
    </svg>
  );
}

type StatTone = 'total' | 'positif' | 'sero' | 'provinsi';

function StatCard({ tone, icon, label, value, note }: {
  tone: StatTone;
  icon: ReactNode;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <article className="ah-stat" data-tone={tone}>
      <span className="ah-stat-icon" aria-hidden="true">{icon}</span>
      <span className="ah-stat-label">{label}</span>
      <strong>{value}</strong>
      <span className="ah-stat-note">{note}</span>
    </article>
  );
}

function ActionCard({ tone, icon, title, description, badge, onClick }: {
  tone: 'green' | 'blue' | 'teal' | 'amber' | 'violet';
  icon: ReactNode;
  title: string;
  description: string;
  badge?: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="ah-action" data-tone={tone} onClick={onClick}>
      <span className="ah-action-icon" aria-hidden="true">{icon}</span>
      <span className="ah-action-body">
        <span className="ah-action-title">
          <strong>{title}</strong>
          {badge ? <span className="ah-action-badge">{badge}</span> : null}
        </span>
        <span className="ah-action-desc">{description}</span>
      </span>
      <span className="ah-action-arrow" aria-hidden="true"><ArrowIcon /></span>
    </button>
  );
}

export default function AdminHomePage({
  summary,
  summaryError,
  configured,
  flash,
  flashType,
  onPage,
  onLogout,
  onManage,
  onFeedback,
  feedbackCount,
  onVisits,
  visitToday,
  visitTotal,
}: AdminHomePageProps) {
  const total = summary?.total ?? 0;
  const positive = summary?.positive ?? 0;
  const seropositive = summary?.seropositive ?? 0;
  const provinces = summary?.province_count ?? 0;

  return (
    <main className="page-content admin-home">
      <section className="ah-hero">
        <div className="ah-hero-main">
          <span className="ah-eyebrow"><LockIcon /> Panel admin Â· akses terbatas</span>
          <h1>Kelola data IV Lab</h1>
          <p>
            Impor data baru atau perbarui entri. Grafik dan peta publik ikut
            diperbarui otomatis setelah data tersimpan.
          </p>
          <div className="ah-hero-actions">
            <button className="button ah-primary" onClick={onManage}>
              Buka pengelolaan data
              <ArrowIcon />
            </button>
            <button className="button ah-ghost" onClick={onLogout}>
              Keluar dari panel
            </button>
          </div>
        </div>

        <aside className="ah-status" data-state={configured ? 'online' : 'offline'}>
          <span className="ah-status-icon" aria-hidden="true">{configured ? <ShieldIcon /> : <LockIcon />}</span>
          <div className="ah-status-copy">
            <span className="ah-status-label">Status sistem</span>
            <strong>{configured ? 'Database terhubung' : 'Belum terhubung'}</strong>
            <span className="ah-status-note">
              {configured
                ? 'Grafik dan peta publik sinkron otomatis.'
                : 'Lengkapi kredensial Supabase untuk mulai.'}
            </span>
          </div>
        </aside>
      </section>

      {flash ? <div className={`notice notice-${flashType}`}>{flash}</div> : null}
      {adminNotice({ configured, summaryError })}

      <section className="ah-section">
        <div className="ah-section-head">
          <div>
            <span className="ah-kicker">Ringkasan</span>
            <h2>Data saat ini</h2>
            <p>Angka dikumpulkan dari seluruh data yang telah diimpor.</p>
          </div>
          <span className="ah-chip">Diperbarui otomatis</span>
        </div>
        <div className="ah-stats">
          <StatCard
            tone="total"
            icon={<DatabaseIcon />}
            label="Total sampel"
            value={numberFormat.format(total)}
            note="Seluruh data terimpor"
          />
          <StatCard
            tone="positif"
            icon={<TrendIcon />}
            label="Positif"
            value={numberFormat.format(positive)}
            note="Hasil uji positif"
          />
          <StatCard
            tone="sero"
            icon={<DropletIcon />}
            label="Seropositif"
            value={numberFormat.format(seropositive)}
            note="Kategori seropositif"
          />
          <StatCard
            tone="provinsi"
            icon={<PinIcon />}
            label="Provinsi"
            value={numberFormat.format(provinces)}
            note="Wilayah tercatat"
          />
        </div>
      </section>

      <section className="ah-section">
        <div className="ah-section-head">
          <div>
            <span className="ah-kicker">Pintasan</span>
            <h2>Tindakan cepat</h2>
            <p>Pilih tugas yang ingin Anda kerjakan.</p>
          </div>
        </div>
        <div className="ah-actions">
          <ActionCard
            tone="green"
            icon={<UploadIcon />}
            title="Pengelolaan Data"
            description="Impor CSV, tambah sampel, lihat riwayat impor, dan kelola entri data."
            onClick={onManage}
          />
          <ActionCard
            tone="blue"
            icon={<ChartIcon />}
            title="Olah Data"
            description="Grafik ringkasan sampel, positif, dan seropositif per metode, waktu, dan provinsi."
            onClick={() => onPage('charts')}
          />
          <ActionCard
            tone="teal"
            icon={<MapIcon />}
            title="Peta Wilayah"
            description="Sebaran status pengujian per provinsi, kabupaten/kota, hingga kecamatan."
            onClick={() => onPage('map')}
          />
          <ActionCard
            tone="amber"
            icon={<MessageIcon />}
            title="Data Feedback"
            description="Masukan dan saran yang dikirim pengguna lewat formulir di beranda publik."
            badge={`${numberFormat.format(feedbackCount)} masukan`}
            onClick={onFeedback}
          />
          <ActionCard
            tone="violet"
            icon={<VisitIcon />}
            title="Data Kunjungan Web"
            description={`Statistik dan rincian kunjungan beranda publik. Total ${numberFormat.format(visitTotal)} kunjungan tercatat.`}
            badge={`${numberFormat.format(visitToday)} hari ini`}
            onClick={onVisits}
          />
        </div>
      </section>

      <section className="ah-note">
        <span className="ah-note-icon" aria-hidden="true"><ShieldIcon /></span>
        <p>
          <strong>Halaman khusus administrator.</strong>{' '}
          Setiap perubahan data langsung memengaruhi tampilan publik yang dilihat pengguna.
        </p>
      </section>
    </main>
  );
}

