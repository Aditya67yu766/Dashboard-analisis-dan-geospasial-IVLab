import { useMemo, useState, type FormEvent } from 'react';
import '../styles/admin-data.css';
import { numberFormat, provinces, requiredCsvFields } from '../lib/constants';
import type { FlashType, ImportRow, RecordRow } from '../types';

type AdminPageProps = {
  records: RecordRow[];
  recordsLoading: boolean;
  imports: ImportRow[];
  importsLoading: boolean;
  flash: string;
  flashType: FlashType;
  busy: boolean;
  onAddRecord: (event: FormEvent<HTMLFormElement>) => void;
  onImportFile: (file: File) => void;
  onDeleteRecord: (id: string) => void;
  onDeleteImport: (id: string) => void;
  onLogout: () => void;
  onRefreshRecords: () => void;
  onRefreshImports: () => void;
  onDeleteAll: () => void;
};

const importStatus: Record<string, { label: string; tone: string }> = {
  completed: { label: 'Selesai', tone: 'success' },
  partial: { label: 'Sebagian', tone: 'warning' },
  failed: { label: 'Gagal', tone: 'danger' },
  legacy: { label: 'Data lama', tone: 'neutral' },
  processing: { label: 'Diproses', tone: 'neutral' }
};

function resultTone(result: string | null): string {
  const value = (result ?? '').toLowerCase();
  if (!value) return 'neutral';
  if (value.includes('seropositif') || value === 'positif' || value === 'positive' || value === 'positip') return 'danger';
  if (value.includes('negatif') || value.includes('negative') || value.includes('negatip')) return 'success';
  return 'warning';
}

function formatDate(value: string): string {
  if (!value) return '—';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 15.5V4.5M8 8l4-3.5L16 8" />
      <path d="M4.5 14.5v3.6a1.9 1.9 0 0 0 1.9 1.9h11.2a1.9 1.9 0 0 0 1.9-1.9v-3.6" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function FilesIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 3.5h6.5L19 8v9.5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2Z" />
      <path d="M14 3.5V8h4.5M9 12.5h5M9 16h4" />
    </svg>
  );
}

function TableIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <path d="M3.5 9.5h17M9.5 9.5v9.5M15 9.5v9.5" />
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

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 12a8 8 0 1 1-2.6-5.9" />
      <path d="M20 3.5V8h-4.5" />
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

function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 4.5H6.8a1.8 1.8 0 0 0-1.8 1.8v11.4a1.8 1.8 0 0 0 1.8 1.8H14" />
      <path d="M17 8.5l3.5 3.5L17 15.5M20.5 12H10" />
    </svg>
  );
}

function ImportsTable({ imports, onDeleteImport }: { imports: ImportRow[]; onDeleteImport: (id: string) => void }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>File</th>
            <th className="n">Tahun</th>
            <th className="n">Baris</th>
            <th>Status</th>
            <th>Diimpor</th>
            <th className="cell-actions"></th>
          </tr>
        </thead>
        <tbody>
          {imports.map((item) => {
            const status = importStatus[item.status] ?? { label: item.status || 'Diproses', tone: 'neutral' };
            return (
              <tr key={item.id}>
                <td className="cell-wrap">
                  {item.file_name}
                  {item.skipped_province_count ? <small>{numberFormat.format(item.skipped_province_count)} baris tanpa provinsi dilewati</small> : null}
                </td>
                <td className="n">{item.data_year}</td>
                <td className="n">{numberFormat.format(item.record_count)}</td>
                <td><span className={`status-badge ${status.tone}`}>{status.label}</span></td>
                <td>{formatDateTime(item.created_at)}</td>
                <td className="cell-actions">
                  <button className="delete-button" onClick={() => onDeleteImport(item.id)}>
                    {item.status === 'legacy' ? 'Hapus tahun' : 'Hapus file'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function RecordsTable({ records, onDeleteRecord }: { records: RecordRow[]; onDeleteRecord: (id: string) => void }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Tanggal</th>
            <th>Kode sampel</th>
            <th>Nama uji</th>
            <th>Hasil</th>
            <th>Provinsi</th>
            <th className="cell-actions"></th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td>{formatDate(record.registration_date)}</td>
              <td className="cell-wrap">{record.kode_sampel}</td>
              <td className="cell-wrap">{record.nama_uji}</td>
              <td>
                <span className={`status-badge ${resultTone(record.interpretasi_hasil)}`}>
                  {record.interpretasi_hasil || 'Belum ada hasil'}
                </span>
              </td>
              <td>{record.provinsi}</td>
              <td className="cell-actions">
                <button className="delete-button" onClick={() => onDeleteRecord(record.id)} aria-label={`Hapus data ${record.kode_sampel}`}>
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminPage(props: AdminPageProps) {
  const {
    records, recordsLoading, imports, importsLoading, flash, flashType, busy,
    onAddRecord, onImportFile, onDeleteRecord, onDeleteImport, onLogout,
    onRefreshRecords, onRefreshImports, onDeleteAll
  } = props;

  const [recordQuery, setRecordQuery] = useState('');
  const [importQuery, setImportQuery] = useState('');

  const filteredRecords = useMemo(() => {
    const query = recordQuery.trim().toLowerCase();
    if (!query) return records;
    return records.filter((record) =>
      [record.kode_sampel, record.nama_uji, record.provinsi, record.interpretasi_hasil]
        .some((value) => String(value ?? '').toLowerCase().includes(query))
    );
  }, [records, recordQuery]);

  const filteredImports = useMemo(() => {
    const query = importQuery.trim().toLowerCase();
    if (!query) return imports;
    return imports.filter((item) =>
      [item.file_name, String(item.data_year), item.status]
        .some((value) => String(value ?? '').toLowerCase().includes(query))
    );
  }, [imports, importQuery]);

  const totalImportedRows = imports.reduce((sum, item) => sum + Number(item.record_count || 0), 0);

  return (
    <main className="page-content admin-content ad-page">
      <header className="ad-intro">
        <div className="ad-intro-copy">
          <span className="ad-eyebrow">Panel admin</span>
          <h1>Pengelolaan data</h1>
          <p>Impor berkas, tambah sampel, dan kelola data yang tampil di grafik serta peta publik.</p>
        </div>
        <div className="ad-intro-actions">
          <button className="button ad-btn" onClick={onLogout}>
            <LogoutIcon />
            Keluar dari panel
          </button>
        </div>
      </header>

      {flash ? <div className={`notice notice-${flashType}`}>{flash}</div> : null}

      <section className="ad-workspace">
        <article className="ad-card">
          <div className="ad-card-head">
            <span className="ad-card-icon" aria-hidden="true"><UploadIcon /></span>
            <div>
              <h2>Impor CSV / Excel</h2>
              <p>Unggah data uji terbaru ke sistem.</p>
            </div>
          </div>
          <label className={`upload-zone${busy ? ' is-busy' : ''}`} htmlFor="data-file">
            <span className="ad-drop-icon" aria-hidden="true"><UploadIcon /></span>
            <strong>{busy ? 'Memproses file…' : 'Pilih file CSV / Excel'}</strong>
            <small>CSV atau Excel, format baru maupun ekspor lama</small>
            <input
              type="file"
              id="data-file"
              accept=".csv,.xlsx,.xls,.xlsm,.xlsb,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
              disabled={busy}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onImportFile(file);
                event.target.value = '';
              }}
            />
          </label>

          <details className="ad-format">
            <summary>Detail format yang didukung</summary>
            <p>
              CSV dan Excel (<code>.xlsx</code> / <code>.xls</code>) format IV Lab (<code>{requiredCsvFields.join(', ')}</code>) maupun ekspor lama
              dengan kolom seperti <code>prop</code>, <code>targetpenyakit</code>, dan <code>tgljawab</code> diterima tanpa perlu diubah.
              Kolom hasil boleh kosong. File berisi beberapa tahun akan dipecah per tahun; file yang sama jangan diimpor dua kali.
            </p>
          </details>

          <p className="ad-hint">
            Kolom wilayah opsional: <code>kabupaten</code> dan <code>kecamatan</code>. Baris tanpa provinsi atau dengan tanggal tidak valid dilewati otomatis.
          </p>
        </article>

        <article className="ad-card">
          <div className="ad-card-head">
            <span className="ad-card-icon" aria-hidden="true"><PlusIcon /></span>
            <div>
              <h2>Tambah satu sampel</h2>
              <p>Isi data secara manual untuk satu entri.</p>
            </div>
          </div>
          <form className="record-form ad-form" onSubmit={onAddRecord}>
            <label>Tanggal registrasi<input name="registration_date" type="date" required /></label>
            <label>Kode sampel<input name="kode_sampel" placeholder="Contoh: 2026.001" required /></label>
            <label>Nama uji<input name="nama_uji" placeholder="Contoh: Newcastle Disease" required /></label>
            <label>Metode uji<input name="metode_uji" placeholder="Contoh: HI" required /></label>
            <label>Interpretasi hasil<input name="interpretasi_hasil" placeholder="Kosongkan jika belum ada hasil" /></label>
            <label>Provinsi<select name="provinsi" required defaultValue=""><option value="" disabled>Pilih provinsi</option>{provinces.map((province) => <option key={province}>{province}</option>)}</select></label>
            <label>Kabupaten / kota<input name="kabupaten" placeholder="Opsional" /></label>
            <label>Kecamatan<input name="kecamatan" placeholder="Opsional" /></label>
            <details className="optional-fields">
              <summary>Informasi tambahan (opsional)</summary>
              <div>
                <label>No. registrasi<input name="no_registrasi" /></label>
                <label>No. analisis sampel<input name="sample_analysis_number" /></label>
                <label>Jenis hewan<input name="hewan" /></label>
                <label>Jenis layanan<input name="jenis_layanan" /></label>
              </div>
            </details>
            <button className="button ad-submit" type="submit" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan data'}</button>
          </form>
        </article>
      </section>

      <section className="ad-card">
        <div className="ad-card-head ad-table-head">
          <div className="ad-card-title">
            <span className="ad-card-icon" aria-hidden="true"><FilesIcon /></span>
            <div>
              <h2>File data tersimpan</h2>
              <p>Riwayat berkas yang diimpor ke sistem.</p>
            </div>
          </div>
          <button className="button ad-btn" onClick={onRefreshImports} disabled={importsLoading}>
            <RefreshIcon />
            Muat ulang
          </button>
        </div>
        <div className="ad-toolbar">
          <label className="ad-search">
            <SearchIcon />
            <input
              type="search"
              value={importQuery}
              onChange={(event) => setImportQuery(event.target.value)}
              placeholder="Cari nama file atau tahun…"
              aria-label="Cari riwayat impor"
            />
          </label>
          <span className="ad-count">{numberFormat.format(imports.length)} file · {numberFormat.format(totalImportedRows)} baris</span>
        </div>
        {importsLoading
          ? <div className="empty-state"><span className="loader" aria-hidden="true" /> Memuat daftar file…</div>
          : filteredImports.length
            ? <ImportsTable imports={filteredImports} onDeleteImport={onDeleteImport} />
            : <div className="empty-state">{imports.length ? 'Tidak ada file yang cocok dengan pencarian.' : 'Belum ada file impor tersimpan.'}</div>}
        <p className="ad-foot">Menghapus file juga menghapus seluruh baris yang diimpor dari file tersebut.</p>
      </section>

      <section className="ad-card">
        <div className="ad-card-head ad-table-head">
          <div className="ad-card-title">
            <span className="ad-card-icon" aria-hidden="true"><TableIcon /></span>
            <div>
              <h2>Entri terbaru</h2>
              <p>Data sampel yang tersimpan di sistem.</p>
            </div>
          </div>
          <div className="ad-actions">
            <button className="button ad-btn" onClick={onRefreshRecords} disabled={recordsLoading}>
              <RefreshIcon />
              Muat ulang
            </button>
            <button className="button ad-btn ad-danger" onClick={onDeleteAll} disabled={busy}>
              <TrashIcon />
              Hapus semua data
            </button>
          </div>
        </div>
        <div className="ad-toolbar">
          <label className="ad-search">
            <SearchIcon />
            <input
              type="search"
              value={recordQuery}
              onChange={(event) => setRecordQuery(event.target.value)}
              placeholder="Cari kode sampel, uji, atau provinsi…"
              aria-label="Cari data sampel"
            />
          </label>
          <span className="ad-count">Menampilkan {numberFormat.format(filteredRecords.length)} dari {numberFormat.format(records.length)} entri terbaru</span>
        </div>
        {recordsLoading
          ? <div className="empty-state"><span className="loader" aria-hidden="true" /> Memuat data…</div>
          : filteredRecords.length
            ? <RecordsTable records={filteredRecords} onDeleteRecord={onDeleteRecord} />
            : <div className="empty-state">{records.length ? 'Tidak ada entri yang cocok dengan pencarian.' : 'Belum ada data tersimpan.'}</div>}
        <p className="ad-foot">Daftar ini menampilkan maksimal 50 entri terbaru. Gunakan pencarian untuk menemukan data tertentu.</p>
      </section>
    </main>
  );
}
