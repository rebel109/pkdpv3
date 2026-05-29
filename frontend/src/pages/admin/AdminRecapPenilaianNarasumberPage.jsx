import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { gradesAPI, periodAPI, buildFileUrl } from '../../services/api';

const PHASES = [
  { key: 'ISC1', label: 'In Service Course 1', color: '#3b82f6' },
  { key: 'OJC', label: 'On The Job Course', color: '#f59e0b' },
  { key: 'ISC2', label: 'In Service Course 2', color: '#10b981' }
];

export default function AdminRecapPenilaianNarasumberPage() {
  const [data, setData] = useState({ narasumbers: [], summary: {} });
  const [periods, setPeriods] = useState([]);
  const [filter, setFilter] = useState({ period_id: '', phase: '' });
  const [loading, setLoading] = useState(false);
  const [detailModal, setDetailModal] = useState(null);

  useEffect(() => {
    periodAPI.getAll().then(r => setPeriods(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (filter.period_id) params.period_id = filter.period_id;
    if (filter.phase) params.phase = filter.phase;
    gradesAPI.narasumberSummary(params)
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  const getInitials = (name) => name?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
  const summary = data.summary || {};

  return (
    <div>
      <div className="ph">
        <div>
          <h1>Rekap Penilaian Narasumber</h1>
          <p>Daftar narasumber, kelas, fase, peserta, materi, status tugas, dan nilai</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <SummaryCard value={summary.total_narasumber || 0} label="Total Narasumber" color="var(--primary)" />
        <SummaryCard value={summary.total_classes || 0} label="Total Kelas" color="#8b5cf6" />
        <SummaryCard value={summary.total_tasks || 0} label="Total Status Tugas" color="#0ea5e9" />
        <SummaryCard value={summary.total_graded || 0} label="Sudah Dinilai" color="var(--success)" />
        <SummaryCard value={summary.total_revision || 0} label="Revisi" color="var(--warning)" />
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <select className="form-select" style={{ width: 'auto', minWidth: 160 }} value={filter.period_id} onChange={e => setFilter(f => ({ ...f, period_id: e.target.value }))}>
            <option value="">Semua Periode</option>
            {periods.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
          <select className="form-select" style={{ width: 'auto', minWidth: 140 }} value={filter.phase} onChange={e => setFilter(f => ({ ...f, phase: e.target.value }))}>
            <option value="">Semua Fase</option>
            {PHASES.map(ph => <option key={ph.key} value={ph.key}>{ph.key} - {ph.label}</option>)}
          </select>
          <button className="btn btn-outline btn-sm" onClick={() => setFilter({ period_id: '', phase: '' })}>Reset</button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty"><div className="spinner" /><p>Memuat data...</p></div>
        ) : data.narasumbers?.length === 0 ? (
          <div className="empty"><div className="empty-icon">📊</div><p>Belum ada data penilaian narasumber</p></div>
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Narasumber</th>
                  <th>Kelas</th>
                  <th>Fase</th>
                  <th style={{ textAlign: 'center' }}>Peserta</th>
                  <th style={{ textAlign: 'center' }}>Status Tugas</th>
                  <th style={{ textAlign: 'center' }}>Sudah Dinilai</th>
                  <th style={{ textAlign: 'center' }}>Revisi</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {data.narasumbers?.map(ns => (
                  <tr key={ns.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.75rem', fontWeight: 700, flexShrink: 0, backgroundImage: ns.avatar_url ? `url(${buildFileUrl(ns.avatar_url)})` : 'none', backgroundSize: 'cover' }}>
                          {!ns.avatar_url && getInitials(ns.name)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700 }}>{ns.name}</div>
                          <div style={{ fontSize: '.7rem', color: 'var(--muted)' }}>{ns.nidn || ns.nip || ns.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{ns.classes?.map(c => c.name).join(', ') || '—'}</td>
                    <td>{[...new Set(ns.classes?.map(c => c.phase).filter(Boolean))].join(', ') || '—'}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{countParticipants(ns.classes)}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{ns.total_tasks || 0}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--success)' }}>{ns.total_graded || 0}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700, color: ns.total_revision ? 'var(--warning)' : 'var(--muted)' }}>{ns.total_revision || 0}</td>
                    <td><button className="btn btn-primary btn-sm" onClick={() => setDetailModal(ns)}>Details</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detailModal && createPortal(
        <div className="modal-overlay" onClick={() => setDetailModal(null)}>
          <div className="modal" style={{ maxWidth: 1100 }} onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <span className="modal-title">Details Rekap Penilaian - {detailModal.name}</span>
              <button className="modal-close" onClick={() => setDetailModal(null)}>×</button>
            </div>
            <div style={{ maxHeight: '72vh', overflowY: 'auto', paddingRight: '.5rem' }}>
              {detailModal.classes?.map(cls => (
                <ClassDetail key={cls.id} cls={cls} />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
              <button className="btn btn-ghost" onClick={() => setDetailModal(null)}>Tutup</button>
            </div>
          </div>
        </div>, document.body)}
    </div>
  );
}

function ClassDetail({ cls }) {
  const [open, setOpen] = useState(false);
  const gradedCount = cls.participants?.reduce((sum, p) => sum + (p.materials?.filter(m => m.final_score !== null && m.final_score !== undefined).length || 0), 0) || 0;
  const revisionCount = cls.participants?.reduce((sum, p) => sum + (p.materials?.filter(m => m.submission_status === 'revision').length || 0), 0) || 0;

  return (
    <div className="card" style={{ marginBottom: '.75rem', padding: 0, overflow: 'hidden' }}>
      <button type="button" onClick={() => setOpen(v => !v)} style={{ width: '100%', border: 0, background: 'transparent', padding: '1rem', cursor: 'pointer', textAlign: 'left' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', fontWeight: 800, fontSize: '1rem' }}>
              <span>{open ? '▼' : '▶'}</span>
              <span>{cls.name}</span>
            </div>
            <div style={{ color: 'var(--muted)', fontSize: '.78rem', marginTop: '.25rem' }}>
              Fase {cls.phase || '—'} · {cls.period_label || '—'} · {cls.participant_count || 0} peserta · {cls.task_count || 0} materi/tugas · {gradedCount} dinilai · {revisionCount} revisi
            </div>
          </div>
          <span className={`badge badge-${cls.phase}`} style={{ fontSize: '.85rem', padding: '.35rem .75rem' }}>{cls.phase || '—'}</span>
        </div>
      </button>

      {open && (
        <div style={{ padding: '0 1rem 1rem' }}>
          {cls.participants?.length ? cls.participants.map(participant => (
            <ParticipantDetail key={participant.user_id} participant={participant} />
          )) : <p style={{ color: 'var(--muted)', textAlign: 'center', padding: '1rem' }}>Belum ada peserta di kelas ini</p>}
        </div>
      )}
    </div>
  );
}

function ParticipantDetail({ participant }) {
  const [open, setOpen] = useState(false);
  const gradedCount = participant.materials?.filter(m => m.final_score !== null && m.final_score !== undefined).length || 0;
  const revisionCount = participant.materials?.filter(m => m.submission_status === 'revision').length || 0;

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 8, marginBottom: '.75rem', overflow: 'hidden' }}>
      <button type="button" onClick={() => setOpen(v => !v)} style={{ width: '100%', border: 0, background: 'var(--bg)', padding: '.75rem 1rem', cursor: 'pointer', textAlign: 'left' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', fontWeight: 700 }}>
              <span>{open ? '▼' : '▶'}</span>
              <span>{participant.name}</span>
            </div>
            <div style={{ fontSize: '.72rem', color: 'var(--muted)', marginTop: '.18rem' }}>{participant.nidn || participant.nip || participant.email}</div>
          </div>
          <div style={{ fontSize: '.75rem', color: 'var(--muted)', textAlign: 'right' }}>
            <div>{participant.materials?.length || 0} materi/tugas</div>
            <div>{gradedCount} dinilai · {revisionCount} revisi</div>
          </div>
        </div>
      </button>
      {open && (
        <div className="tbl-wrap" style={{ border: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Materi/Tugas</th>
                <th>Fase</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Nilai</th>
              </tr>
            </thead>
            <tbody>
              {participant.materials?.map(material => (
                <tr key={material.task_id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{material.title}</div>
                    <div style={{ color: 'var(--muted)', fontSize: '.7rem' }}>{material.task_type || '—'}</div>
                  </td>
                  <td>{material.phase || '—'}</td>
                  <td><StatusBadge material={material} /></td>
                  <td style={{ textAlign: 'center', fontWeight: 800 }}>{material.final_score ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ material }) {
  const map = {
    not_submitted: { label: 'Belum dikumpulkan', bg: '#f1f5f9', color: '#475569' },
    submitted: { label: 'Sudah dikumpulkan', bg: '#dbeafe', color: '#1e40af' },
    reviewed: { label: 'Sudah dibaca', bg: '#dbeafe', color: '#1e40af' },
    revision: { label: 'Revisi', bg: '#fee2e2', color: '#991b1b' },
    approved: { label: 'Sudah dibaca', bg: '#d1fae5', color: '#065f46' },
    graded: { label: 'Sudah dinilai', bg: '#d1fae5', color: '#065f46' }
  };
  const item = map[material.status] || map[material.submission_status] || { label: material.status || '—', bg: 'var(--bg)', color: 'var(--muted)' };
  return <span style={{ background: item.bg, color: item.color, padding: '.18rem .55rem', borderRadius: 999, fontSize: '.72rem', fontWeight: 700 }}>{item.label}</span>;
}

function SummaryCard({ value, label, color }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '1.25rem' }}>
      <div style={{ fontSize: '2.5rem', fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: '.8rem', color: 'var(--muted)', marginTop: '.25rem' }}>{label}</div>
    </div>
  );
}

function countParticipants(classes = []) {
  const ids = new Set();
  classes.forEach(cls => cls.participants?.forEach(p => ids.add(p.user_id)));
  return ids.size;
}
