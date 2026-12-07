import type { AudienceType } from '../types';

/** Batas panjang masukan yang dikirim pengguna. */
export const FEEDBACK_MESSAGE_LIMIT = 500;

export const audienceOptions: Array<{
  value: AudienceType;
  label: string;
  tone: 'neutral' | 'success' | 'warning';
}> = [
  { value: 'masyarakat_umum', label: 'Masyarakat umum', tone: 'neutral' },
  { value: 'instansi_pemerintah', label: 'Instansi pemerintah', tone: 'success' },
  { value: 'lainnya', label: 'Lainnya', tone: 'warning' }
];

export function audienceLabel(value: string): string {
  return audienceOptions.find((option) => option.value === value)?.label ?? 'Lainnya';
}

export function audienceTone(value: string): string {
  return audienceOptions.find((option) => option.value === value)?.tone ?? 'neutral';
}

export function originPlaceholder(audience: AudienceType): string {
  if (audience === 'instansi_pemerintah') return 'Contoh: Dinas Pertanian Provinsi Lampung';
  if (audience === 'lainnya') return 'Contoh: komunitas, media, atau lembaga';
  return 'Contoh: Bandar Lampung';
}
