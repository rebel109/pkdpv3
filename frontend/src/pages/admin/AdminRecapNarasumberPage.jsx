import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { usersAPI, periodAPI, narasumberAPI, buildFileUrl } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

const escapeHtml = value => String(value ?? '—').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const formatExportFileName = () => `rekap-narasumber-${new Date().toISOString().slice(0, 10)}.pdf`;
const openPrintPopup = html => {
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  return true;
};
const buildNarasumberExportHtml = ({ rows, periodLabel, accountStatusLabel, searchLabel }) => {
  const bodyRows = rows.map((n, index) => `
    <tr>
      <td class="no">${index + 1}</td>
      <td>${escapeHtml(n.name || '—')}</td>
      <td>${escapeHtml(n.unit_kerja || n.institution || '—')}</td>
      <td>${escapeHtml(n.email || '—')}<br/>${escapeHtml(n.phone || '—')}</td>
      <td>${escapeHtml(n.activity_count || '—')}</td>
      <td>${escapeHtml(n.total_hours || '—')}</td>
      <td>${escapeHtml(n.topic_summary || '—')}</td>
      <td>${escapeHtml(n.last_activity_at ? new Date(n.last_activity_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '—')}</td>
      <td>${escapeHtml(n.rating_avg || '—')}</td>
      <td>${escapeHtml(n.submission_status || n.narasumber_status || n.account_status || '—')}</td>
    </tr>`).join('');
  return `<!doctype html><html><head><title>Rekap Narasumber</title><style>@page{size:A4 landscape;margin:14mm 12mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#172033;margin:0;font-size:12px;background:#fff}.sheet{border:1px solid #d7e3f4;border-radius:18px;overflow:hidden;box-shadow:0 12px 32px rgba(30,64,175,.08)}.header{padding:22px 26px;background:linear-gradient(135deg,#0f5f8f 0%,#1db6e7 55%,#dff7ff 100%);color:#fff;position:relative}.header:after{content:"";position:absolute;right:-42px;top:-50px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.18)}.eyebrow{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.16em;opacity:.9;margin-bottom:7px}h1{font-size:22px;margin:0 0 7px;text-transform:uppercase;letter-spacing:.03em;line-height:1.2}.subtitle{font-size:12px;opacity:.92;max-width:640px;line-height:1.5}.meta{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:14px 18px;background:#f7fbff;border-bottom:1px solid #d7e3f4}.meta-card{padding:10px 12px;border:1px solid #dbeafe;border-radius:12px;background:#fff}.meta-label{font-size:9px;color:#64748b;text-transform:uppercase;letter-spacing:.08em;font-weight:800;margin-bottom:4px}.meta-value{font-size:11px;color:#0f172a;font-weight:700;line-height:1.35}.content{padding:18px}.table-title{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;color:#334155;font-size:11px}.table-title strong{font-size:13px;color:#0f172a}table{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden}th,td{padding:10px 11px;vertical-align:top;line-height:1.4;border-right:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0}th:last-child,td:last-child{border-right:0}tbody tr:last-child td{border-bottom:0}th{background:#123f5c;color:#fff;text-align:left;font-weight:800;font-size:11px;text-transform:uppercase;letter-spacing:.04em}tbody tr:nth-child(even){background:#f8fafc}tbody tr:nth-child(odd){background:#fff}.no{width:44px;text-align:center;font-weight:700;color:#0f5f8f}th.no{color:#fff;text-align:center}.footer{padding:11px 18px;background:#f8fafc;color:#64748b;font-size:10px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;gap:10px}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}.sheet{box-shadow:none}button{display:none}}</style></head><body><div class="sheet"><div class="header"><div class="eyebrow">Rekap Narasumber PKDP</div><h1>Rekap Data Narasumber</h1><div class="subtitle">Ringkasan narasumber sesuai filter aktif pada halaman rekap narasumber.</div></div><div class="meta"><div class="meta-card"><div class="meta-label">Periode</div><div class="meta-value">${escapeHtml(periodLabel)}</div></div><div class="meta-card"><div class="meta-label">Status Akun</div><div class="meta-value">${escapeHtml(accountStatusLabel)}</div></div><div class="meta-card"><div class="meta-label">Pencarian</div><div class="meta-value">${escapeHtml(searchLabel)}</div></div></div><div class="content"><div class="table-title"><strong>Daftar Narasumber</strong><span>Total: ${rows.length} narasumber</span></div><table><thead><tr><th class="no">No</th><th>Nama Narasumber</th><th>Satuan Kerja</th><th>Kontak</th><th>Jumlah Kegiatan</th><th>Total Jam/Sesi</th><th>Topik/Materi</th><th>Terakhir Mengisi</th><th>Rating</th><th>Status Administrasi</th></tr></thead><tbody>${bodyRows}</tbody></table></div><div class="footer"><span>Dicetak dari Sistem PKDP</span><span>${escapeHtml(new Date().toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}</span></div></div><script>window.addEventListener('load',()=>{document.title=${JSON.stringify(formatExportFileName())};window.print();setTimeout(()=>window.close(),300);});</script></body></html>`;
};

export default function AdminRecapNarasumberPage() {
  const [narasumbers, setNarasumbers] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [filter, setFilter] = useState({ period_id: '', account_status: '', search: '' });
  const [selectedNarasumber, setSelectedNarasumber] = useState(null);
  const [detailModal, setDetailModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadPeriods();
  }, []);

  useEffect(() => {
    loadNarasumbers();
  }, [filter]);

  const loadNarasumbers = () => {
    setLoading(true);
    const params = {};
    if (filter.period_id) params.period_id = filter.period_id;
    if (filter.account_status) params.account_status = filter.account_status;
    if (filter.search) params.search = filter.search;
    narasumberAPI.adminRecap(params)
      .then(r => setNarasumbers(r.data || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const loadPeriods = () => {
    periodAPI.getAll().then(r => setPeriods(r.data || [])).catch(err => console.error(err));
  };

  const exportPdf = () => {
    setExporting(true);
    try {
      const periodLabel = periods.find(p => String(p.id) === String(filter.period_id))?.label || 'Semua Periode';
      const accountStatusLabel = filter.account_status === 'active' ? 'Aktif' : filter.account_status === 'blocked' ? 'Diblokir' : 'Semua Akun';
      const searchLabel = filter.search || 'Semua Data';
      const html = buildNarasumberExportHtml({ rows: narasumbers, periodLabel, accountStatusLabel, searchLabel });
      if (!openPrintPopup(html)) alert('Popup diblokir. Izinkan popup untuk export PDF.');
    } finally {
      setExporting(false);
    }
  };

  const openDetail = async (narasumber) => {
    try {
      const [detailRes, historyRes] = await Promise.all([
        usersAPI.getOne(narasumber.user_id),
        narasumberAPI.adminHistory(narasumber.user_id)
      ]);
      setSelectedNarasumber({ ...detailRes.data, history: historyRes.data || [] });
      setDetailModal(true);
    } catch (_e) {
      alert('Gagal memuat detail');
    }
  };

  const closeDetail = () => {
    setDetailModal(false);
    setSelectedNarasumber(null);
  };

  const getAvatarUrl = (url) => {
    if (!url) return null;
    return buildFileUrl(url);
  };

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const formatGolongan = (g) => {
    const labels = { IIIA: 'III A', IIIB: 'III B', IIIC: 'III C', IIID: 'III D', IVA: 'IV A', IVB: 'IV B', IVC: 'IV C', IVD: 'IV D', IVE: 'IV E', LAINNYA: 'Lainnya' };
    return labels[g] || g || '—';
  };

  const getFileUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return getAvatarUrl(url);
  };

  const topNarasumber = narasumbers[0]?.name || '—';
  const stats = {
    total: narasumbers.length,
    active: narasumbers.filter(n => n.account_status === 'active').length,
    sessions: 0,
    top: topNarasumber,
    avgRating: '—'
  };

  return (
    <div>
      <div className="ph">
        <div>
          <h1>Rekap Data Narasumber</h1>
          <p>Ringkasan narasumber, filter periode, dan tabel rekap utama untuk monitoring admin.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <SummaryCard value={stats.total} label="Total Narasumber" color="var(--primary)" />
        <SummaryCard value={stats.active} label="Narasumber Aktif" color="var(--success)" />
        <SummaryCard value={stats.sessions} label="Jumlah Kegiatan/Sesi" color="#0ea5e9" />
        <SummaryCard value={stats.top} label="Paling Sering Mengisi" color="#8b5cf6" compact />
        <SummaryCard value={stats.avgRating} label="Rata-rata Rating" color="#f59e0b" />
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            className="form-input"
            style={{ width: 'auto', minWidth: 260 }}
            placeholder="Cari nama, email, NIP, NIDN, instansi..."
            value={filter.search}
            onChange={e => setFilter(f => ({ ...f, search: e.target.value }))}
          />
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 160 }}
            value={filter.period_id}
            onChange={e => setFilter(f => ({ ...f, period_id: e.target.value }))}
          >
            <option value="">Semua Periode</option>
            {periods.map(p => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 140 }}
            value={filter.account_status}
            onChange={e => setFilter(f => ({ ...f, account_status: e.target.value }))}
          >
            <option value="">Semua Akun</option>
            <option value="active">Aktif</option>
            <option value="blocked">Diblokir</option>
          </select>
          <button className="btn btn-outline btn-sm" onClick={() => setFilter({ period_id: '', account_status: '', search: '' })}>
            Reset Filter
          </button>
          <button className="btn btn-primary btn-sm" onClick={exportPdf} disabled={exporting}>
            {exporting ? 'Mengekspor...' : 'Export PDF'}
          </button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty">
            <div className="spinner" />
            <p>Memuat data...</p>
          </div>
        ) : narasumbers.length === 0 ? (
          <div className="empty">
            <p>Belum ada data narasumber</p>
          </div>
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama Narasumber</th>
                  <th>Satuan Kerja</th>
                  <th>Kontak</th>
                  <th>Jumlah Kegiatan</th>
                  <th>Total Jam/Sesi</th>
                  <th>Topik/Materi</th>
                  <th>Terakhir Mengisi</th>
                  <th>Rating</th>
                  <th>Status Administrasi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {narasumbers.map(n => (
                  <tr key={n.submission_id || n.id || n.user_id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{n.name}</div>
                      <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>
                        {n.nidn ? `NIDN: ${n.nidn}` : n.nip ? `NIP: ${n.nip}` : '—'}
                      </div>
                    </td>
                    <td>{n.unit_kerja || n.institution || '—'}</td>
                    <td>
                      <div style={{ fontSize: '.82rem' }}>{n.email}</div>
                      <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>{n.phone || '—'}</div>
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{n.activity_count || '—'}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{n.total_hours || '—'}</td>
                    <td><TopicList value={n.topic_summary} /></td>
                    <td>{formatDate(n.last_activity_at || n.reviewed_at || n.created_at)}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{n.rating_avg || '—'}</td>
                    <td><StatusBadge status={n.submission_status || n.narasumber_status || n.account_status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap' }}>
                        <button className="btn btn-primary btn-sm" onClick={() => openDetail(n)}>
                          Detail
                        </button>
                        {n.consent_file && <a className="btn btn-outline btn-sm" href={getFileUrl(n.consent_file)} target="_blank" rel="noopener noreferrer">Surat</a>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detailModal && selectedNarasumber && createPortal(
        <div className="modal-overlay" onClick={closeDetail}>
          <div className="modal" style={{ maxWidth: 760 }} onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <span className="modal-title">Detail Profil Narasumber</span>
              <button className="modal-close" onClick={closeDetail}>×</button>
            </div>

            <div style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: '.5rem' }}>
              <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', alignItems: 'flex-start' }}>
                <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'var(--bg)', border: '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                  {selectedNarasumber.avatar_url ? (
                    <img src={getAvatarUrl(selectedNarasumber.avatar_url)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
                  ) : (
                    <span style={{ fontSize: '2.5rem' }}>NS</span>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <h2 style={{ margin: '0 0 .25rem 0', fontSize: '1.3rem' }}>{selectedNarasumber.name}</h2>
                  <p style={{ margin: '0 0 .5rem 0', color: 'var(--muted)', fontSize: '.9rem' }}>{selectedNarasumber.email}</p>
                  <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-ISC1">{selectedNarasumber.role}</span>
                    <StatusBadge status={selectedNarasumber.status} />
                    <span style={{ fontSize: '.75rem', color: 'var(--muted)' }}>{selectedNarasumber.period_label || '—'}</span>
                  </div>
                </div>
              </div>

              <div className="card" style={{ marginBottom: '1rem' }}>
                <div className="card-title">Data Diri</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '.75rem' }}>
                  <InfoRow label="Nama Lengkap" value={selectedNarasumber.name} />
                  <InfoRow label="Email" value={selectedNarasumber.email} />
                  <InfoRow label="NIP" value={selectedNarasumber.nip} />
                  <InfoRow label="NIDN" value={selectedNarasumber.nidn} />
                  <InfoRow label="Satuan Kerja" value={selectedNarasumber.unit_kerja} />
                  <InfoRow label="Instansi" value={selectedNarasumber.institution} />
                </div>
              </div>

              <div className="card" style={{ marginBottom: '1rem' }}>
                <div className="card-title">Administrasi</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '.75rem' }}>
                  <InfoRow label="Golongan" value={formatGolongan(selectedNarasumber.golongan)} />
                  <InfoRow label="NPWP" value={selectedNarasumber.npwp} />
                  <InfoRow label="Nomor HP" value={selectedNarasumber.phone} />
                  <InfoRow label="No Rekening" value={selectedNarasumber.rekening_no} />
                  <InfoRow label="Atas Nama Rekening" value={selectedNarasumber.rekening_name} />
                  <InfoRow label="Nama Bank" value={selectedNarasumber.bank_name} />
                  <InfoRow label="Buku Rekening" value={selectedNarasumber.rekening_file ? 'Lihat file' : '—'} href={getFileUrl(selectedNarasumber.rekening_file)} />
                  <InfoRow label="CV Narasumber" value={selectedNarasumber.cv_file ? 'Lihat file' : '—'} href={getFileUrl(selectedNarasumber.cv_file)} />
                </div>
              </div>

              <div className="card" style={{ marginBottom: '1rem', background: 'var(--bg)' }}>
                <div className="card-title">Info Akun</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '.75rem', fontSize: '.85rem' }}>
                  <InfoRow label="ID User" value={`#${selectedNarasumber.id}`} />
                  <InfoRow label="Periode Aktif" value={selectedNarasumber.period_label} />
                  <InfoRow label="Status Akun" value={selectedNarasumber.status} />
                  <InfoRow label="Terdaftar" value={formatDate(selectedNarasumber.created_at)} />
                </div>
              </div>

              <div className="card" style={{ marginBottom: '1rem' }}>
                <div className="card-title">Riwayat Pendaftaran Narasumber</div>
                <div className="tbl-wrap">
                  <table>
                    <thead><tr><th>Periode</th><th>Status</th><th>Surat</th><th>Review</th></tr></thead>
                    <tbody>
                      {selectedNarasumber.history?.map(h => (
                        <tr key={h.id}>
                          <td>{h.period_label || h.period_year || '—'}</td>
                          <td><StatusBadge status={h.status} /></td>
                          <td>{h.consent_file ? <a href={getFileUrl(h.consent_file)} target="_blank" rel="noopener noreferrer">Lihat surat</a> : '—'}</td>
                          <td>{h.reviewed_at ? `${formatDate(h.reviewed_at)}${h.reviewed_by_name ? ` oleh ${h.reviewed_by_name}` : ''}` : (h.reject_reason || '—')}</td>
                        </tr>
                      ))}
                      {!selectedNarasumber.history?.length && <tr><td colSpan={4} className="empty">Belum ada riwayat</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end', marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
              <button className="btn btn-ghost" onClick={closeDetail}>Tutup</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

function TopicList({ value }) {
  const items = String(value || '').split(',').map(item => item.trim()).filter(Boolean);
  if (!items.length) return '—';
  return (
    <ul style={{ margin: 0, paddingLeft: '1rem' }}>
      {items.map(item => <li key={item} style={{ marginBottom: '.25rem' }}>{item}</li>)}
    </ul>
  );
}

function SummaryCard({ value, label, color, compact }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
      <div style={{ fontSize: compact ? '1rem' : '2rem', fontWeight: 700, color, minHeight: compact ? '2rem' : 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{value}</div>
      <div style={{ fontSize: '.8rem', color: 'var(--muted)' }}>{label}</div>
    </div>
  );
}

function InfoRow({ label, value, href }) {
  return (
    <div>
      <div style={{ fontSize: '.7rem', color: 'var(--muted)', marginBottom: '.15rem', textTransform: 'uppercase', letterSpacing: '.5px' }}>{label}</div>
      <div style={{ fontSize: '.9rem', fontWeight: 500 }}>
        {href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>
            {value || 'Lihat file'}
          </a>
        ) : (value || '—')}
      </div>
    </div>
  );
}
