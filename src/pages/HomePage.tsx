import { type MouseEvent, type ReactNode, useLayoutEffect, useRef } from 'react';
import '../styles/home.css';
import { numberFormat } from '../lib/constants';
import type { Summary, VisitStats } from '../types';

type HomePageProps = {
  summary: Summary | null;
  summaryError: string;
  configured: boolean;
  isAdmin: boolean;
  flash: string;
  flashType: string;
  onPage: (page: 'charts' | 'map') => void;
  onFeedback: () => void;
  onPrefetch?: () => void;
  visitStats?: VisitStats | null;
};

function connectionNotice({ configured, summaryError }: Pick<HomePageProps, 'configured' | 'summaryError'>) {
  if (!configured) {
    return (
      <div className="notice notice-warn">
        <strong>Supabase belum dikonfigurasi.</strong> Isi <code>.env.local</code> saat menjalankan lokal atau environment variables di Vercel. Lihat README untuk langkah setup.
      </div>
    );
  }
  if (summaryError) {
    return (
      <div className="notice notice-warn">
        <strong>Ringkasan belum dapat dimuat.</strong> {summaryError} Pastikan schema Supabase sudah dijalankan.
      </div>
    );
  }
  return null;
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h11M11 5l5 5-5 5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-7" />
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

function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <div className={className} data-reveal style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function SummaryPanel({ summary }: { summary: Summary | null }) {
  const display = (value?: number | null) => value == null ? '—' : numberFormat.format(value);
  const positivity = summary?.total ? (summary.positive / summary.total) * 100 : null;
  const positivityDisplay = positivity == null ? '—' : `${positivity.toFixed(1)}%`;
  const barWidth = positivity == null ? 0 : Math.min(Math.max(positivity, 0), 100);

  return (
    <aside className="hero-summary" aria-label="Ringkasan data">
      <div className="summary-topline">
        <span className="summary-label">Ringkasan data</span>
        <span className="summary-live"><span className="live-dot" aria-hidden="true" />Live</span>
      </div>

      <div className="summary-body">
        <span className="summary-caption">Total sampel tercatat</span>
        <strong>{display(summary?.total)}</strong>
        <span className="summary-sub">Data agregat dari seluruh pengujian</span>
      </div>

      <div className="summary-meter">
        <div className="summary-meter-head">
          <span>Tingkat positif</span>
          <strong>{positivityDisplay}</strong>
        </div>
        <div className="summary-progress" aria-hidden="true">
          <span style={{ width: `${barWidth}%` }} />
        </div>
      </div>

      <div className="summary-stats">
        <div><span>Positif</span><strong>{display(summary?.positive)}</strong></div>
        <div><span>Seropositif</span><strong>{display(summary?.seropositive)}</strong></div>
        <div><span>Provinsi</span><strong>{display(summary?.province_count)}</strong></div>
      </div>
    </aside>
  );
}

type DashboardCardProps = {
  index: string;
  tone: 'green' | 'teal';
  icon: ReactNode;
  title: string;
  copy: string;
  tags: string[];
  onClick: () => void;
  onPrefetch?: () => void;
};

function DashboardCard({ index, tone, icon, title, copy, tags, onClick, onPrefetch }: DashboardCardProps) {
  function trackPointer(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }

  return (
    <button
      type="button"
      className="home-card"
      data-tone={tone}
      onClick={onClick}
      onMouseEnter={onPrefetch}
      onFocus={onPrefetch}
      onMouseMove={trackPointer}
    >
      <span className="home-card-shine" aria-hidden="true" />
      <span className="home-card-top">
        <span className="home-card-icon" aria-hidden="true">{icon}</span>
        <span className="home-card-index">{index}</span>
      </span>
      <strong>{title}</strong>
      <span className="home-card-copy">{copy}</span>
      <span className="home-card-tags">
        {tags.map((tag) => <span className="home-card-tag" key={tag}>{tag}</span>)}
      </span>
      <span className="home-card-link">Buka dashboard <ArrowIcon /></span>
    </button>
  );
}

const chartIcon = (
  <svg viewBox="0 0 24 24">
    <path d="M4 19V5M4 19h16" />
    <path d="M8 15l3.4-4 3 2.4L20 7" />
    <circle cx="20" cy="7" r="1.3" />
  </svg>
);

const mapIcon = (
  <svg viewBox="0 0 24 24">
    <path d="M9 18l-5 2V6l5-2 6 2 5-2v14l-5 2-6-2Z" />
    <path d="M9 4v14M15 6v14" />
  </svg>
);

const feedbackIcon = (
  <svg viewBox="0 0 24 24">
    <path d="M21 11.5a8.4 8.4 0 0 1-8.4 8.4 9.8 9.8 0 0 1-3.3-.6L3 21l1.7-4.3A8.3 8.3 0 0 1 3.6 11 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z" />
  </svg>
);

export default function HomePage({ summary, summaryError, configured, isAdmin, flash, flashType, onPage, onFeedback, onPrefetch, visitStats }: HomePageProps) {
  const year = new Date().getFullYear();
  const rootRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (!items.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    root.classList.add('reveal-ready');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });

    items.forEach((item) => observer.observe(item));

    return () => {
      observer.disconnect();
      root.classList.remove('reveal-ready');
    };
  }, [isAdmin]);

  return (
    <main className="home-modern" ref={rootRef}>
      <section className="hero">
        <div className="hero-aurora" aria-hidden="true">
          <span className="aurora-blob blob-one" />
          <span className="aurora-blob blob-two" />
          <span className="aurora-blob blob-three" />
          <span className="aurora-grid" />
        </div>

        <div className="hero-grid">
          <div className="hero-copy">
            <span className="hero-badge">
              <span className="live-dot" aria-hidden="true" />
              Balai Veteriner Lampung · {year}
            </span>
            <h1>Data uji <em>IV Lab</em> yang lebih jernih.</h1>
            <p>
              Pantau sebaran penyakit hewan melalui ringkasan hasil pengujian laboratorium
              veteriner. Cepat dibaca, mudah dipahami, dan selalu diperbarui.
            </p>
            <div className="hero-actions">
              <button
                className="button hero-primary"
                onClick={() => onPage('charts')}
                onMouseEnter={onPrefetch}
                onFocus={onPrefetch}
              >
                Jelajahi ringkasan data
                <ArrowIcon />
              </button>
              <button
                className="button hero-ghost"
                onClick={() => onPage('map')}
                onMouseEnter={onPrefetch}
                onFocus={onPrefetch}
              >
                Lihat peta wilayah
              </button>
            </div>
            <div className="hero-meta">
              <span><CheckIcon />Data agregat</span>
              <span><CheckIcon />Diperbarui otomatis</span>
              <span><CheckIcon />Akses publik</span>
              <span className="hero-visit-count">
                <VisitIcon />
                {visitStats ? `${numberFormat.format(visitStats.total_visits)} kunjungan` : 'Kunjungan tercatat'}
              </span>
            </div>
          </div>

          <SummaryPanel summary={summary} />
        </div>
      </section>

      {!isAdmin && (
        <section className="section-block home-section">
          {flash ? <div className={`notice notice-${flashType}`}>{flash}</div> : null}
          {connectionNotice({ configured, summaryError })}

          <div className="section-heading" data-reveal>
            <div>
              <span className="section-kicker">Eksplorasi data</span>
              <h2>Pilih tampilan yang Anda butuhkan</h2>
              <p>Dua dashboard ringkas untuk membaca pola dan sebaran data pengujian.</p>
            </div>
            <span className="section-chip">2 dashboard</span>
          </div>

          <div className="home-card-grid">
            <Reveal className="home-card-reveal">
              <DashboardCard
                index="01"
                tone="green"
                icon={chartIcon}
                title="Ringkasan Data"
                copy="Baca pola sampel, hasil positif, dan seropositif per metode, waktu, dan wilayah melalui grafik serta tabel yang mudah ditelusuri."
                tags={['Grafik interaktif', 'Filter wilayah', 'Ekspor CSV & PNG']}
                onClick={() => onPage('charts')}
                onPrefetch={onPrefetch}
              />
            </Reveal>
            <Reveal className="home-card-reveal" delay={90}>
              <DashboardCard
                index="02"
                tone="teal"
                icon={mapIcon}
                title="Peta Wilayah"
                copy="Lihat sebaran status pengujian antardaerah dengan peta interaktif, mode presentasi, dan ekspor yang siap digunakan."
                tags={['Peta interaktif', 'Mode presentasi', 'Ekspor QGIS']}
                onClick={() => onPage('map')}
                onPrefetch={onPrefetch}
              />
            </Reveal>
          </div>

          <div className="home-feedback-band" data-reveal>
            <span className="home-feedback-icon" aria-hidden="true">{feedbackIcon}</span>
            <div className="home-feedback-copy">
              <strong>Punya masukan atau saran?</strong>
              <p>Bantu kami membuat tampilan dan layanan data ini lebih baik.</p>
            </div>
            <button className="button home-feedback-button" onClick={onFeedback}>
              Kirim feedback
              <ArrowIcon />
            </button>
          </div>
        </section>
      )}

      <section className="about-panel" data-reveal>
        <div className="about-copy">
          <span className="section-kicker">Transparansi</span>
          <h2>Tentang data ini</h2>
          <p>Angka pada halaman publik merupakan ringkasan agregat. Detail sampel hanya dapat dikelola oleh admin yang berwenang.</p>
        </div>
        <button className="home-about-link" onClick={() => onPage('charts')}>
          Buka ringkasan data
          <ArrowIcon />
        </button>
      </section>
    </main>
  );
}
