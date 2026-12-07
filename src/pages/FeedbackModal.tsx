import { useEffect, useRef, useState, type FormEvent } from 'react';
import { submitFeedback } from '../api/feedback';
import { FEEDBACK_MESSAGE_LIMIT, audienceOptions, originPlaceholder } from '../lib/feedback';
import type { AudienceType } from '../types';

type FeedbackModalProps = {
  open: boolean;
  configured: boolean;
  onClose: () => void;
};

const emptyForm = {
  name: '',
  audience: 'masyarakat_umum' as AudienceType,
  origin: '',
  message: ''
};

export default function FeedbackModal({ open, configured, onClose }: FeedbackModalProps) {
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setSent(false);
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !modalRef.current) return;

      const focusable = Array.from(
        modalRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [href]'
        )
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    nameInputRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const remaining = FEEDBACK_MESSAGE_LIMIT - form.message.length;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !configured) return;

    const name = form.name.trim();
    const origin = form.origin.trim();
    const message = form.message.trim();
    if (!name || !origin || !message) {
      setError('Lengkapi nama, asal daerah/instansi, dan masukan Anda.');
      return;
    }
    if (message.length > FEEDBACK_MESSAGE_LIMIT) {
      setError(`Masukan atau saran maksimal ${FEEDBACK_MESSAGE_LIMIT} karakter.`);
      return;
    }

    setBusy(true);
    setError('');
    try {
      await submitFeedback({ name, audience: form.audience, origin, message });
      setSent(true);
      setForm(emptyForm);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : String(submitError));
    } finally {
      setBusy(false);
    }
  }

  function writeAnother() {
    setSent(false);
    setError('');
    window.setTimeout(() => nameInputRef.current?.focus(), 0);
  }

  return (
    <div
      className="modal-backdrop feedback-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="feedback-modal"
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
      >
        <div className="feedback-modal-head">
          <div>
            <span className="eyebrow">Masukan pengguna</span>
            <h2 id="feedback-title">{sent ? 'Masukan terkirim' : 'Bantu kami jadi lebih baik'}</h2>
          </div>
          <button className="feedback-close" type="button" onClick={onClose} aria-label="Tutup formulir masukan">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="feedback-body">
          {sent ? (
            <div className="feedback-success">
              <span className="feedback-success-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" /></svg>
              </span>
              <h3>Terima kasih!</h3>
              <p>
                Masukan dan saran Anda sudah kami terima. Tim Balai Veteriner Lampung akan
                meninjaunya untuk perbaikan layanan dan tampilan data.
              </p>
              <div className="feedback-success-actions">
                <button className="button button-dark" type="button" onClick={onClose}>Tutup</button>
                <button className="button button-outline" type="button" onClick={writeAnother}>Kirim masukan lain</button>
              </div>
            </div>
          ) : (
            <form className="feedback-form" onSubmit={handleSubmit}>
              <label className="feedback-field">
                Nama
                <input
                  ref={nameInputRef}
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  maxLength={120}
                  autoComplete="name"
                  placeholder="Nama lengkap"
                  required
                />
              </label>

              <div className="feedback-meta-row">
                <label className="feedback-field">
                  Asal pengguna
                  <select
                    name="audience"
                    value={form.audience}
                    onChange={(event) => setForm((current) => ({ ...current, audience: event.target.value as AudienceType }))}
                    required
                  >
                    {audienceOptions.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </label>
                <label className="feedback-field">
                  Asal daerah / instansi
                  <input
                    type="text"
                    name="origin"
                    value={form.origin}
                    onChange={(event) => setForm((current) => ({ ...current, origin: event.target.value }))}
                    maxLength={180}
                    placeholder={originPlaceholder(form.audience)}
                    required
                  />
                </label>
              </div>

              <label className="feedback-field">
                Masukan dan saran
                <textarea
                  name="message"
                  value={form.message}
                  onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
                  maxLength={FEEDBACK_MESSAGE_LIMIT}
                  rows={5}
                  placeholder="Tulis masukan, saran, atau kendala yang Anda temui pada aplikasi…"
                  required
                />
                <span className={`feedback-counter${remaining <= 30 ? ' near' : ''}${remaining === 0 ? ' full' : ''}`}>
                  {form.message.length}/{FEEDBACK_MESSAGE_LIMIT} karakter
                </span>
              </label>

              {!configured ? (
                <div className="notice notice-warn">
                  <strong>Supabase belum dikonfigurasi.</strong> Formulir belum dapat mengirim masukan.
                </div>
              ) : null}
              {error ? <div className="notice notice-error">{error}</div> : null}

              <div className="feedback-actions">
                <p className="feedback-privacy">
                  Masukan dibaca oleh admin. Mohon tidak menuliskan data pribadi yang bersifat sensitif.
                </p>
                <button className="button button-dark" type="submit" disabled={!configured || busy}>
                  {busy ? 'Mengirim…' : 'Kirim masukan'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
