import { useState, type FormEvent } from 'react';
import type { FlashType } from '../types';

type LoginPageProps = {
  configured: boolean;
  busy: boolean;
  flash: string;
  flashType: FlashType;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

function noticeIcon(type: FlashType) {
  if (type === 'error') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5.5" />
        <path d="M12 16.4v.1" />
      </svg>
    );
  }
  if (type === 'success') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="m8.2 12.2 2.6 2.6 5-5.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5" />
      <path d="M12 7.6v.1" />
    </svg>
  );
}

export default function LoginPage({ configured: isConfigured, busy, flash, flashType, onSubmit }: LoginPageProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <span className="auth-badge">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3 5 6v5.2c0 4.2 2.8 8.1 7 9.8 4.2-1.7 7-5.6 7-9.8V6l-7-3Z" />
            <path d="m9.2 11.8 2 2 3.6-4" />
          </svg>
          Panel admin
        </span>
        <h1 id="auth-title">Login admin</h1>
        <p className="auth-lead">Masuk untuk menginput dan mengelola data laboratorium veteriner.</p>

        {!isConfigured ? (
          <div className="notice notice-warn auth-notice" role="status">
            <span className="auth-notice-icon">{noticeIcon('error')}</span>
            <span>
              <strong>Supabase belum dikonfigurasi.</strong> Isi <code>.env.local</code> saat menjalankan lokal atau environment variables di Vercel. Lihat README untuk langkah setup.
            </span>
          </div>
        ) : null}

        {flash ? (
          <div className={`notice notice-${flashType} auth-notice`} role="status" aria-live="polite">
            <span className="auth-notice-icon">{noticeIcon(flashType)}</span>
            <span>{flash}</span>
          </div>
        ) : null}

        <form className="form-stack auth-form" onSubmit={onSubmit}>
          <div className="auth-group">
            <label htmlFor="login-email">Email admin</label>
            <span className="auth-field">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2.5" />
                <path d="m3.6 6.5 8.4 6 8.4-6" />
              </svg>
              <input id="login-email" type="email" name="email" autoComplete="username" placeholder="nama@instansi.go.id" required />
            </span>
          </div>

          <div className="auth-group">
            <label htmlFor="login-password">Kata sandi</label>
            <span className="auth-field auth-field-password">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="4" y="10" width="16" height="10.5" rx="2.5" />
                <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
                <path d="M12 14v2.5" />
              </svg>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                required
              />
              <button
                type="button"
                className="auth-eye"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                aria-pressed={showPassword}
                title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.7a2 2 0 0 0 2.7 2.7" />
                    <path d="M9.9 5.2A9.8 9.8 0 0 1 12 5c5 0 8.4 4 9.4 6.2a10.7 10.7 0 0 1-2.3 3.2" />
                    <path d="M6.3 6.4A12.4 12.4 0 0 0 2.6 11.2C3.7 13.4 7.1 17.4 12 17.4a10 10 0 0 0 3.9-.8" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2.6 12C3.7 9.8 7.1 5.8 12 5.8s8.3 4 9.4 6.2c-1.1 2.2-4.5 6.2-9.4 6.2S3.7 14.2 2.6 12Z" />
                    <circle cx="12" cy="12" r="2.8" />
                  </svg>
                )}
              </button>
            </span>
          </div>

          <button className="button button-dark button-full auth-submit" type="submit" disabled={!isConfigured || busy}>
            {busy ? (
              <>
                <span className="loader" aria-hidden="true" />
                Memeriksa…
              </>
            ) : (
              <>
                Masuk ke panel
                <svg className="auth-submit-arrow" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h13" />
                  <path d="m13 6.5 5.5 5.5-5.5 5.5" />
                </svg>
              </>
            )}
          </button>
        </form>

        <div className="auth-foot">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="10" width="16" height="10.5" rx="2.5" />
            <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
          </svg>
          <span>Akses admin dikelola melalui Supabase Authentication. Login perlu diulang setelah halaman dimuat ulang.</span>
        </div>
      </section>
    </main>
  );
}
