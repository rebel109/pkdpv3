import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { gradesAPI, periodAPI, buildFileUrl } from '../../services/api';

const PHASES = [
  { key: 'ISC1', label: 'In Service Course 1', color: '#3b82f6' },
  { key: 'OJC', label: 'On The Job Course', color: '#f59e0b' },
  { key: 'ISC2', label: 'In Service Course 2', color: '#10b981' }
];

const escapeHtml = value => String(value ?? '—').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const formatScoreValue = score => score !== null && score !== undefined ? `${score}` : '—';
const formatExportFileName = () => `rekap-penilaian-${new Date().toISOString().slice(0, 10)}.pdf`;
const getPhaseAverage = (phases = [], phaseKey) => phases.find(p => p.phase === phaseKey)?.stats?.avg_grade;
const formatAngkatan = dosen => dosen.cohort_no ? `Angkatan ${dosen.cohort_no}` : '—';

const buildExportHtml = ({ rows, periodLabel, phaseLabel }) => {
  const tableRows = rows.map((d, index) => `
    <tr>
      <td class="no">${index + 1}</td>
      <td>${escapeHtml(formatAngkatan(d))}</td>
      <td>${escapeHtml(d.name || '—')}</td>
      <td>${escapeHtml(formatScoreValue(getPhaseAverage(d.phases, 'ISC1')))}</td>
      <td>${escapeHtml(formatScoreValue(getPhaseAverage(d.phases, 'OJC')))}</td>
      <td>${escapeHtml(formatScoreValue(getPhaseAverage(d.phases, 'ISC2')))}</td>
      <td>${escapeHtml(formatScoreValue(d.nk_final))}</td>
      <td>${escapeHtml(d.status_kelulusan || '—')}</td>
    </tr>`).join('');

  return `<!doctype html>
<html>
<head>
  <title>Rekap Penilaian Peserta</title>
  <style>
    @page{size:A4 landscape;margin:14mm 12mm}
    *{box-sizing:border-box}
    body{font-family:Arial,sans-serif;color:#172033;margin:0;font-size:12px;background:#fff}
    .sheet{border:1px solid #d7e3f4;border-radius:18px;overflow:hidden;box-shadow:0 12px 32px rgba(30,64,175,.08)}
    .header{padding:22px 26px;background:linear-gradient(135deg,#1d4ed8 0%,#38bdf8 55%,#dbeafe 100%);color:#fff;position:relative}
    .header:after{content:"";position:absolute;right:-42px;top:-50px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.18)}
    .eyebrow{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.16em;opacity:.9;margin-bottom:7px}
    h1{font-size:22px;margin:0 0 7px;text-transform:uppercase;letter-spacing:.03em;line-height:1.2}
    .subtitle{font-size:12px;opacity:.92;max-width:720px;line-height:1.5}
    .meta{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:14px 18px;background:#f7fbff;border-bottom:1px solid #d7e3f4}
    .meta-card{padding:10px 12px;border:1px solid #dbeafe;border-radius:12px;background:#fff}
    .meta-label{font-size:9px;color:#64748b;text-transform:uppercase;letter-spacing:.08em;font-weight:800;margin-bottom:4px}
    .meta-value{font-size:11px;color:#0f172a;font-weight:700;line-height:1.35}
    .content{padding:18px}
    .table-title{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;color:#334155;font-size:11px}
    .table-title strong{font-size:13px;color:#0f172a}
    table{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden}
    th,td{padding:9px 10px;vertical-align:top;line-height:1.35;border-right:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0}
    th:last-child,td:last-child{border-right:0}
    tbody tr:last-child td{border-bottom:0}
    th{background:#123f5c;color:#fff;text-align:left;font-weight:800;font-size:10px;text-transform:uppercase;letter-spacing:.04em}
    tbody tr:nth-child(even){background:#f8fafc}
    tbody tr:nth-child(odd){background:#fff}
    .no{width:42px;text-align:center;font-weight:700;color:#1d4ed8}
    th.no{color:#fff;text-align:center}
    .footer{padding:11px 18px;background:#f8fafc;color:#64748b;font-size:10px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;gap:10px}
    @media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}.sheet{box-shadow:none}button{display:none}}
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div class="eyebrow">Rekap Penilaian PKDP</div>
      <h1>Rekap Penilaian Peserta</h1>
      <div class="subtitle">Daftar rekap nilai peserta sesuai filter aktif pada halaman admin rekap penilaian.</div>
    </div>
    <div class="meta">
      <div class="meta-card"><div class="meta-label">Periode</div><div class="meta-value">${escapeHtml(periodLabel)}</div></div>
      <div class="meta-card"><div class="meta-label">Fase</div><div class="meta-value">${escapeHtml(phaseLabel)}</div></div>
    </div>
    <div class="content">
      <div class="table-title"><strong>Daftar Rekap Penilaian</strong><span>Total: ${rows.length} peserta</span></div>
      <table>
        <thead>
          <tr>
            <th class="no">No</th>
            <th>Angkatan</th>
            <th>Nama</th>
            <th>Nilai ISC1</th>
            <th>Nilai OJC</th>
            <th>Nilai ISC2</th>
            <th>Nilai Kelulusan</th>
            <th>Keterangan Lulus</th>
          </tr>
        </thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>
    <div class="footer">
      <span>Dicetak dari Sistem PKDP</span>
      <span>${escapeHtml(new Date().toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}</span>
    </div>
  </div>
  <script>
    window.addEventListener('load',()=>{
      document.title=${JSON.stringify(formatExportFileName())};
      window.print();
      setTimeout(()=>window.close(),300);
    });
  </script>
</body>
</html>`;
};

export default function AdminRecapPenilaianPage() {
  const [data, setData] = useState({ dosens: [], summary: {} });
  const [periods, setPeriods] = useState([]);
  const [filter, setFilter] = useState({ period_id: '', phase: '' });
  const [loading, setLoading] = useState(false);
  const [expandedDosen, setExpandedDosen] = useState({});
  const [detailModal, setDetailModal] = useState(null);

  useEffect(() => {
    loadPeriods();
  }, []);

  useEffect(() => {
    loadData();
  }, [filter]);

  const loadPeriods = () => {
    periodAPI.getAll().then(r => setPeriods(r.data)).catch(console.error);
  };

  const loadData = () => {
    setLoading(true);
    const params = {};
    if (filter.period_id) params.period_id = filter.period_id;
    if (filter.phase) params.phase = filter.phase;
    gradesAPI.allSummary(params)
      .then(r => setData(r.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const toggleDosen = (id) => {
    setExpandedDosen(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getScoreColor = (score) => {
    if (score === null || score === undefined) return 'var(--muted)';
    if (score >= 91) return 'var(--success)';
    if (score >= 76) return 'var(--primary)';
    if (score >= 61) return 'var(--warning)';
    return 'var(--error)';
  };

  const predikatBadge = (predikat) => {
    if (!predikat) return <span style={{ color: 'var(--muted)' }}>—</span>;
    const color = predikat === 'Sangat Baik' ? 'var(--success)' : predikat === 'Baik' ? 'var(--primary)' : predikat === 'Cukup' ? 'var(--warning)' : 'var(--error)';
    return <span style={{ fontWeight: 700, color }}>{predikat}</span>;
  };

  const kelulusanBadge = (status) => {
    if (!status) return <span style={{ color: 'var(--muted)' }}>—</span>;
    const ok = status === 'Lulus';
    return <span className={`badge ${ok ? 'badge-approved' : 'badge-revision'}`}>{status}</span>;
  };

  const componentLabel = (key) => {
    const map = {
      OJC_RPS_INSTRUMEN: 'Penyusunan RPS dan Instrumen Penilaian',
      OJC_VIDEO_PEMBELAJARAN_PRAKTIK: 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar',
      OJC_ARTIKEL_ILMIAH: 'Penulisan Artikel Ilmiah',
      OJC_KONTEN_MODERASI: 'Penyusunan konten moderasi beragama pada media sosial',
      ISC2_VIDEO_PRAKTIK: 'Video praktik mengajar',
      ISC2_ARTIKEL_SUBMITTED: 'Artikel ilmiah siap submitted pada jurnal'
    };
    return map[key] || key;
  };

  const formatComponents = (components) => {
    if (!components?.length) return '—';
    return components.map(c => `${componentLabel(c.component_key)} (${c.weight}%): ${c.score !== null ? `${c.score}` : '—'}`).join(' · ');
  };

  const getStatusBadge = (status) => {
    const styles = {
      submitted: { bg: '#dbeafe', color: '#1e40af' },
      reviewed: { bg: '#fef3c7', color: '#92400e' },
      approved: { bg: '#d1fae5', color: '#065f46' },
      revision: { bg: '#fee2e2', color: '#991b1b' }
    };
    const s = styles[status] || { bg: 'var(--bg)', color: 'var(--muted)' };
    const labels = { submitted: 'Submitted', reviewed: 'Reviewed', approved: 'Approved', revision: 'Revisi' };
    return <span style={{ ...s, padding: '.15rem .5rem', borderRadius: 4, fontSize: '.7rem', fontWeight: 600 }}>{labels[status] || status || '—'}</span>;
  };

  const exportPdf = () => {
    if (!data.dosens?.length) return;
    const periodLabel = periods.find(p => String(p.id) === String(filter.period_id))?.label || 'Semua Periode';
    const phaseLabel = PHASES.find(ph => ph.key === filter.phase)?.label ? `${filter.phase} - ${PHASES.find(ph => ph.key === filter.phase)?.label}` : 'Semua Fase';
    const html = buildExportHtml({ rows: data.dosens, periodLabel, phaseLabel });
    const w = window.open('', '_blank');
    if (!w) return alert('Popup diblokir. Izinkan popup untuk export PDF.');
    w.document.open();
    w.document.write(html);
    w.document.close();
  };

  const getInitials = (name) => name?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';

  const getIncompleteInfo = (phases = []) => {
    const incomplete = phases
      .filter(ph => (ph.stats?.required_components || 0) > 0 && (ph.stats?.graded || 0) < (ph.stats?.required_components || 0))
      .map(ph => `${ph.phase}: ${ph.stats?.graded || 0}/${ph.stats?.required_components || 0}`);
    return { incomplete: incomplete.length > 0, label: incomplete.join(' · ') };
  };

  const summary = data.summary || {};
  const avgOverall = Math.round(summary.avg_overall) || 0;

  return (
    <div>
      {/* Header */}
      <div className="ph" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '.75rem', flexWrap: 'wrap' }}>
        <div>
          <h1>Rekap Penilaian Peserta</h1>
          <p>Ringkasan penilaian seluruh peserta dosen per fase</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={exportPdf} disabled={loading || !data.dosens?.length}>
          Export PDF
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ textAlign: 'center', padding: '1.25rem' }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary)' }}>{summary.total_dosen || 0}</div>
          <div style={{ fontSize: '.8rem', color: 'var(--muted)', marginTop: '.25rem' }}>Total Peserta</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1.25rem' }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: getScoreColor(avgOverall) }}>{avgOverall}</div>
          <div style={{ fontSize: '.8rem', color: 'var(--muted)', marginTop: '.25rem' }}>Rata-rata Nilai</div>
        </div>
        {PHASES.map(ph => {
          const count = summary.by_phase?.[ph.key]?.total || 0;
          return (
            <div className="card" key={ph.key} style={{ textAlign: 'center', padding: '1.25rem', borderLeft: `4px solid ${ph.color}` }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: ph.color }}>{count}</div>
              <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: '.25rem' }}>{ph.key}</div>
            </div>
          );
        })}
      </div>

      {/* Filter */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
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
            value={filter.phase}
            onChange={e => setFilter(f => ({ ...f, phase: e.target.value }))}
          >
            <option value="">Semua Fase</option>
            {PHASES.map(ph => (
              <option key={ph.key} value={ph.key}>{ph.key} - {ph.label}</option>
            ))}
          </select>
          <button className="btn btn-outline btn-sm" onClick={() => setFilter({ period_id: '', phase: '' })}>
            Reset
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="empty">
            <div className="spinner" />
            <p>Memuat data...</p>
          </div>
        ) : data.dosens?.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📊</div>
            <p>Belum ada data penilaian</p>
          </div>
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 40 }}></th>
                  <th>Peserta</th>
                  <th>Periode</th>
                  <th style={{ textAlign: 'center' }}>ISC1</th>
                  <th style={{ textAlign: 'center' }}>OJC</th>
                  <th style={{ textAlign: 'center' }}>ISC2</th>
                  <th style={{ textAlign: 'center' }}>Nilai Kelulusan (NK)</th>
                  <th style={{ textAlign: 'center' }}>Predikat</th>
                  <th style={{ textAlign: 'center' }}>Kelulusan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.dosens?.map(d => {
                  const isOpen = expandedDosen[d.id];
                  const phases = d.phases || [];
                  const incompleteInfo = getIncompleteInfo(phases);

                  return (
                    <React.Fragment key={d.id}>
                      <tr style={{ background: isOpen ? 'var(--bg)' : '' }}>
                        <td>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '.25rem', minWidth: 0 }}
                            onClick={() => toggleDosen(d.id)}
                          >
                            {isOpen ? '▼' : '▶'}
                          </button>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                            <div style={{
                              width: 36, height: 36, borderRadius: '50%', background: 'var(--primary)',
                              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '.75rem', fontWeight: 700, flexShrink: 0,
                              backgroundImage: d.avatar_url ? `url(${buildFileUrl(d.avatar_url)})` : 'none',
                              backgroundSize: 'cover'
                            }}>
                              {!d.avatar_url && getInitials(d.name)}
                            </div>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '.4rem', flexWrap: 'wrap' }}>
                                <span style={{ fontWeight: 700, color: incompleteInfo.incomplete ? 'var(--error)' : 'var(--text)' }}>{d.name}</span>
                                {incompleteInfo.incomplete && (
                                  <span title={incompleteInfo.label} style={{ background: '#fee2e2', color: '#991b1b', borderRadius: 999, padding: '.12rem .45rem', fontSize: '.66rem', fontWeight: 800 }}>
                                    Belum lengkap
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '.7rem', color: 'var(--muted)' }}>
                                {d.nidn || d.nip || d.email}
                              </div>
                              {incompleteInfo.incomplete && (
                                <div style={{ fontSize: '.68rem', color: '#991b1b', marginTop: '.12rem', fontWeight: 600 }}>
                                  Kurang nilai: {incompleteInfo.label}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span style={{ fontSize: '.8rem' }}>{d.period_label || '—'}</span>
                          {d.period_year && <div style={{ fontSize: '.7rem', color: 'var(--muted)' }}>{d.period_year}</div>}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <ScoreCell score={getPhaseAverage(phases, 'ISC1')} />
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <ScoreCell score={getPhaseAverage(phases, 'OJC')} />
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <ScoreCell score={getPhaseAverage(phases, 'ISC2')} />
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <ScoreCell score={d.nk_final} large />
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {predikatBadge(d.predikat)}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {kelulusanBadge(d.status_kelulusan)}
                        </td>
                        <td>
                          <button className="btn btn-primary btn-sm" onClick={() => setDetailModal(d)}>
                            Detail
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Rows */}
                      {isOpen && (
                        <tr>
                          <td colSpan={10} style={{ padding: 0 }}>
                            <div style={{ padding: '1rem 1rem 1rem 3rem', background: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                                {PHASES.map(ph => {
                                  const phData = phases.find(p => p.phase === ph.key) || { stats: {}, tasks: [] };
                                  const { stats } = phData;

                                  return (
                                    <div key={ph.key} style={{
                                      background: '#fff', borderRadius: 8, padding: '1rem',
                                      borderLeft: `4px solid ${ph.color}`
                                    }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '.75rem' }}>
                                        <span style={{ fontWeight: 700, fontSize: '.9rem' }}>{ph.key}</span>
                                        <ScoreCell score={stats.avg_grade} />
                                      </div>

                                      <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginBottom: '.5rem' }}>
                                        <div><strong>Nilai:</strong> {stats.avg_grade !== null && stats.avg_grade !== undefined ? `${stats.avg_grade}` : '—'}</div>
                                        <div>Submitted: {stats.submitted || 0}/{stats.total_tasks || 0}</div>
                                        <div>Komponen terisi: {stats.graded || 0}/{stats.required_components || 0}</div>
                                      </div>

                                      {(stats.pretest_score !== undefined || stats.posttest_score !== undefined || !!stats.component_scores?.length) && (
                                        <div style={{ marginTop: '.5rem' }}>
                                          <div style={{ fontSize: '.72rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '.35rem' }}>Nilai Kecil</div>
                                          {stats.pretest_score !== undefined && (
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.75rem', marginBottom: '.25rem' }}>
                                              <span>Pretest</span>
                                              <span style={{ color: getScoreColor(stats.pretest_score) }}>{stats.pretest_score !== null ? `${stats.pretest_score}` : '—'}</span>
                                            </div>
                                          )}
                                          {stats.posttest_score !== undefined && (
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.75rem', marginBottom: '.25rem' }}>
                                              <span>Posttest</span>
                                              <span style={{ color: getScoreColor(stats.posttest_score) }}>{stats.posttest_score !== null ? `${stats.posttest_score}` : '—'}</span>
                                            </div>
                                          )}

                                          {!!stats.component_scores?.length && (
                                            <div style={{ fontSize: '.72rem', color: 'var(--muted)', lineHeight: 1.5 }}>
                                              {stats.component_scores.map(c => (
                                                <div key={c.component_key}>
                                                  {componentLabel(c.component_key)} ({c.weight}%): <strong style={{ color: getScoreColor(c.score) }}>{c.score !== null ? `${c.score}` : '—'}</strong>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      )}

                                      <div style={{ marginTop: '.5rem', fontSize: '.7rem', color: 'var(--muted)' }}>
                                        Nilai kelulusan: NK = ISC1(30%) + OJC(50%) + ISC2(20%)
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailModal && createPortal(
        <div className="modal-overlay" onClick={() => setDetailModal(null)}>
          <div className="modal" style={{ maxWidth: 900 }} onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <span className="modal-title">Detail Penilaian - {detailModal.name}</span>
              <button className="modal-close" onClick={() => setDetailModal(null)}>×</button>
            </div>

            <div style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: '.5rem' }}>
              <div className="card" style={{ marginBottom: '1rem', background: 'var(--bg)' }}>
                <div style={{ fontWeight: 700, marginBottom: '.35rem' }}>Rumus Rekap Nilai</div>
                <div style={{ fontSize: '.85rem', color: 'var(--muted)' }}>
                  Rekap fase: ISC1, OJC, ISC2 · Nilai komponen: ISC1 (Pretest, Posttest), OJC (30/30/25/15), ISC2 (50/50)
                </div>
                <div style={{ fontSize: '.85rem', marginTop: '.25rem' }}>
                  <strong>NK = ISC1(30%) + OJC(50%) + ISC2(20%)</strong>
                </div>
              </div>

              {/* Summary */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{detailModal.period_label || '—'}</div>
                  <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>Periode</div>
                </div>
                <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: getScoreColor(detailModal.nk_final) }}>
                    {detailModal.nk_final !== null ? `${detailModal.nk_final}` : '—'}
                  </div>
                  <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>Nilai Kelulusan (NK)</div>
                </div>
                <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{detailModal.total_submissions || 0}</div>
                  <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>Total Tugas</div>
                </div>
                <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                    {predikatBadge(detailModal.predikat)}
                  </div>
                  <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>Predikat</div>
                  <div style={{ marginTop: '.4rem' }}>{kelulusanBadge(detailModal.status_kelulusan)}</div>
                </div>
              </div>

              {/* Per Phase */}
              {detailModal.phases?.map(ph => (
                <div key={ph.phase} className="card" style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
                    <span className={`badge badge-${ph.phase}`} style={{ fontSize: '.9rem', padding: '.35rem .75rem' }}>
                      {ph.phase}
                    </span>
                    <div style={{ display: 'flex', gap: '1rem', rowGap: '.5rem', flexWrap: 'wrap', justifyContent: 'flex-end', fontSize: '.8rem' }}>
                      <span>Nilai: <strong style={{ color: getScoreColor(ph.stats.avg_grade) }}>
                        {ph.stats.avg_grade !== null ? `${ph.stats.avg_grade}` : '—'}
                      </strong></span>
                      <span>Submitted: <strong>{ph.stats.submitted || 0}/{ph.stats.total_tasks || 0}</strong></span>
                      <span>Nilai Kecil terisi: <strong>{ph.stats.graded || 0}/{ph.stats.required_components || 0}</strong></span>
                      {ph.stats.pretest_score !== undefined && (
                        <span>Pretest: <strong>{ph.stats.pretest_score !== null ? `${ph.stats.pretest_score}` : '—'}</strong></span>
                      )}
                      {ph.stats.posttest_score !== undefined && (
                        <span>Posttest: <strong>{ph.stats.posttest_score !== null ? `${ph.stats.posttest_score}` : '—'}</strong></span>
                      )}
                    </div>
                  </div>

                  {!!ph.stats.component_scores?.length && (
                    <div style={{ marginBottom: '1rem', padding: '.75rem', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--bg)' }}>
                      <div style={{ fontSize: '.78rem', fontWeight: 700, marginBottom: '.55rem' }}>Komponen Penilaian</div>
                      <div style={{ display: 'grid', gap: '.45rem' }}>
                        {ph.stats.component_scores.map(c => (
                          <div key={c.component_key} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: '.6rem', alignItems: 'center', fontSize: '.78rem' }}>
                            <span style={{ color: 'var(--muted)' }}>{componentLabel(c.component_key)}</span>
                            <span className="badge" style={{ background: '#e2e8f0', color: '#334155', fontWeight: 600 }}>{c.weight}%</span>
                            {c.submission_status ? getStatusBadge(c.submission_status) : <span style={{ color: 'var(--muted)', fontSize: '.72rem' }}>—</span>}
                            <strong style={{ color: getScoreColor(c.score), minWidth: 24, textAlign: 'right' }}>{c.score !== null ? `${c.score}` : '—'}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tasks (hanya ISC1) */}
                  {ph.phase === 'ISC1' && (ph.tasks?.length > 0 ? (
                    <div style={{ display: 'grid', gap: '.5rem' }}>
                      {ph.tasks.map(task => (
                        <div key={task.task_id} style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '.5rem .75rem', background: 'var(--bg)', borderRadius: 6, fontSize: '.85rem'
                        }}>
                          <div>
                            <span style={{ fontWeight: 500 }}>{task.title}</span>
                            <span style={{ marginLeft: '.5rem', fontSize: '.7rem', color: 'var(--muted)' }}>{task.task_type}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                            {getStatusBadge(task.submission_status)}
                            <span style={{
                              fontWeight: 700, minWidth: 50, textAlign: 'right',
                              color: task.final_score !== null ? getScoreColor(task.final_score) : 'var(--muted)'
                            }}>
                              {task.final_score !== null ? `${task.final_score}` : '—'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: 'var(--muted)', fontSize: '.85rem', textAlign: 'center', padding: '1rem' }}>
                      Tidak ada tugas di fase ini
                    </p>
                  ))}
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
              <button className="btn btn-ghost" onClick={() => setDetailModal(null)}>Tutup</button>
            </div>
          </div>
        </div>
      , document.body)}
    </div>
  );
}

function ScoreCell({ score, large }) {
  const color = score === null || score === undefined ? 'var(--muted)' :
    score >= 91 ? 'var(--success)' : score >= 76 ? 'var(--primary)' : score >= 61 ? 'var(--warning)' : 'var(--error)';
  return (
    <span style={{
      fontWeight: 700,
      fontSize: large ? '1rem' : '.85rem',
      color
    }}>
      {score !== null && score !== undefined ? `${score}` : '—'}
    </span>
  );
}
