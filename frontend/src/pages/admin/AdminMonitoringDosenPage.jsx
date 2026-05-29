import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { usersAPI, periodAPI, buildFileUrl } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

export default function AdminMonitoringDosenPage() {
  const [dosens, setDosens] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [filter, setFilter] = useState({ period_id: '', status: '', search: '' });
  const [selectedDosen, setSelectedDosen] = useState(null);
  const [detailModal, setDetailModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPeriods();
  }, []);

  useEffect(() => {
    loadDosens();
  }, [filter]);

  const loadDosens = () => {
    setLoading(true);
    const params = { role: 'DOSEN' };
    if (filter.period_id) params.period_id = filter.period_id;
    if (filter.status) params.status = filter.status;
    usersAPI.getAll(params).then(r => {
      let data = r.data;
      if (filter.search) {
        const s = filter.search.toLowerCase();
        data = data.filter(d =>
          d.name?.toLowerCase().includes(s) ||
          d.email?.toLowerCase().includes(s) ||
          d.nip?.toLowerCase().includes(s) ||
          d.nidn?.toLowerCase().includes(s)
        );
      }
      setDosens(data);
    }).catch(err => console.error(err)).finally(() => setLoading(false));
  };

  const loadPeriods = () => {
    periodAPI.getAll().then(r => setPeriods(r.data)).catch(err => console.error(err));
  };

  const openDetail = async (dosen) => {
    try {
      const r = await usersAPI.getOne(dosen.id);
      setSelectedDosen(r.data);
      setDetailModal(true);
    } catch (e) {
      alert('Gagal memuat detail');
    }
  };

  const closeDetail = () => {
    setDetailModal(false);
    setSelectedDosen(null);
  };

  const getAvatarUrl = (url) => {
    if (!url) return null;
    return buildFileUrl(url);
  };

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const getGenderLabel = (g) => {
    if (g === 'L') return 'Laki-laki';
    if (g === 'P') return 'Perempuan';
    return '—';
  };

  const getStatusLabel = (s) => {
    const labels = { PNS: 'PNS', PPPK: 'PPPK', NON_PNS: 'Non PNS' };
    return labels[s] || s || '—';
  };

  const getFunctionalLabel = (f) => {
    const labels = { ASISTEN_AHLI: 'Asisten Ahli', LEKTOR: 'Lektor', LEKTOR_KEPALA: 'Lektor Kepala' };
    return labels[f] || f || '—';
  };

  const getGolonganLabel = (g) => g || '—';

  const stats = {
    total: dosens.length,
    active: dosens.filter(d => d.status === 'active').length,
    blocked: dosens.filter(d => d.status === 'blocked').length
  };

  return (
    <div>
      {/* Header */}
      <div className="ph">
        <div>
          <h1>Monitoring Peserta Dosen</h1>
          <p>Data lengkap seluruh peserta dosen dan narasumber</p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)' }}>{stats.total}</div>
          <div style={{ fontSize: '.8rem', color: 'var(--muted)' }}>Total Peserta</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--success)' }}>{stats.active}</div>
          <div style={{ fontSize: '.8rem', color: 'var(--muted)' }}>Aktif</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--error)' }}>{stats.blocked}</div>
          <div style={{ fontSize: '.8rem', color: 'var(--muted)' }}>Diblokir</div>
        </div>
      </div>

      {/* Filter */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            className="form-input"
            style={{ width: 'auto', minWidth: 200 }}
            placeholder="Cari nama, email, NIP, NIDN..."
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
            value={filter.status}
            onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}
          >
            <option value="">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="blocked">Diblokir</option>
          </select>
          <button className="btn btn-outline btn-sm" onClick={() => setFilter({ period_id: '', status: '', search: '' })}>
            Reset Filter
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
        ) : dosens.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">👨‍🏫</div>
            <p>Belum ada data peserta dosen</p>
          </div>
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Peserta</th>
                  <th>Kontak</th>
                  <th>Periode</th>
                  <th>Unit Kerja</th>
                  <th>Status Akun</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {dosens.map(d => (
                  <tr key={d.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{d.name}</div>
                      <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>
                        {d.nidn ? `NIDN: ${d.nidn}` : d.nip ? `NIP: ${d.nip}` : '—'}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '.82rem' }}>{d.email}</div>
                      <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>{d.phone || '—'}</div>
                    </td>
                    <td>
                      <span className="badge badge-ISC1">{d.period_label || '—'}</span>
                      {d.period_year && <div style={{ fontSize: '.7rem', color: 'var(--muted)', marginTop: '.2rem' }}>{d.period_year}</div>}
                    </td>
                    <td>
                      <div style={{ fontSize: '.82rem' }}>{d.unit_kerja || '—'}</div>
                      <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>{d.institution || '—'}</div>
                    </td>
                    <td><StatusBadge status={d.status} /></td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => openDetail(d)}>
                        Lihat Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailModal && selectedDosen && createPortal(
        <div className="modal-overlay" onClick={closeDetail}>
          <div className="modal" style={{ maxWidth: 700 }} onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <span className="modal-title">Detail Profil Peserta</span>
              <button className="modal-close" onClick={closeDetail}>×</button>
            </div>

            <div style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: '.5rem' }}>
              {/* Avatar & Info Utama */}
              <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', alignItems: 'flex-start' }}>
                <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'var(--bg)', border: '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                  {selectedDosen.avatar_url ? (
                    <img src={getAvatarUrl(selectedDosen.avatar_url)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
                  ) : (
                    <span style={{ fontSize: '2.5rem' }}>👨‍🏫</span>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <h2 style={{ margin: '0 0 .25rem 0', fontSize: '1.3rem' }}>{selectedDosen.name}</h2>
                  <p style={{ margin: '0 0 .5rem 0', color: 'var(--muted)', fontSize: '.9rem' }}>{selectedDosen.email}</p>
                  <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-ISC1">{selectedDosen.role}</span>
                    <StatusBadge status={selectedDosen.status} />
                    <span style={{ fontSize: '.75rem', color: 'var(--muted)' }}>{selectedDosen.period_label || '—'}</span>
                  </div>
                </div>
              </div>

              {/* Data Pribadi */}
              <div className="card" style={{ marginBottom: '1rem' }}>
                <div className="card-title">Data Pribadi</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
                  <InfoRow label="NIK" value={selectedDosen.nik} />
                  <InfoRow label="NIDN" value={selectedDosen.nidn} />
                  <InfoRow label="NIP" value={selectedDosen.nip} />
                  <InfoRow label="NUPTK" value={selectedDosen.nuptk} />
                  <InfoRow label="Jenis Kelamin" value={getGenderLabel(selectedDosen.gender)} />
                  <InfoRow label="Tempat Lahir" value={selectedDosen.birthplace} />
                  <InfoRow label="Tanggal Lahir" value={formatDate(selectedDosen.birthdate)} />
                </div>
              </div>

              {/* Unit Kerja & Institusi */}
              <div className="card" style={{ marginBottom: '1rem' }}>
                <div className="card-title">Unit Kerja & Institusi</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
                  <InfoRow label="Unit Kerja" value={selectedDosen.unit_kerja} />
                  <InfoRow label="Asal PT" value={selectedDosen.institution} />
                  <InfoRow label="Departemen" value={selectedDosen.department} />
                  <InfoRow label="Kabupaten/Kota" value={selectedDosen.city} />
                </div>
              </div>

              {/* Status Kepegawaian */}
              <div className="card" style={{ marginBottom: '1rem' }}>
                <div className="card-title">Status Kepegawaian</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
                  <InfoRow label="Status Pegawai" value={getStatusLabel(selectedDosen.employee_status)} />
                  <InfoRow label="Golongan" value={getGolonganLabel(selectedDosen.golongan)} />
                  <InfoRow label="Jabatan Fungsional" value={getFunctionalLabel(selectedDosen.functional_title)} />
                  <InfoRow label="NPWP" value={selectedDosen.npwp} />
                </div>
                <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  {selectedDosen.sk_file && (
                    <a href={selectedDosen.sk_file} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                      📄 Lihat SK
                    </a>
                  )}
                  {selectedDosen.functional_title_file && (
                    <a href={selectedDosen.functional_title_file} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                      📄 SK Jabatan Fungsional
                    </a>
                  )}
                  {selectedDosen.diploma_file && (
                    <a href={selectedDosen.diploma_file} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                      📄 Ijazah
                    </a>
                  )}
                </div>
              </div>

              {/* Kontak */}
              <div className="card" style={{ marginBottom: '1rem' }}>
                <div className="card-title">Kontak</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
                  <InfoRow label="No. HP" value={selectedDosen.phone} />
                  <InfoRow label="Alamat" value={selectedDosen.address} full />
                </div>
              </div>

              {/* Bio */}
              {selectedDosen.bio && (
                <div className="card" style={{ marginBottom: '1rem' }}>
                  <div className="card-title">Bio</div>
                  <p style={{ margin: 0, fontSize: '.9rem', color: 'var(--text)', whiteSpace: 'pre-wrap' }}>{selectedDosen.bio}</p>
                </div>
              )}

              {/* Info Akun */}
              <div className="card" style={{ marginBottom: '1rem', background: 'var(--bg)' }}>
                <div className="card-title">Info Akun</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem', fontSize: '.85rem' }}>
                  <InfoRow label="ID User" value={`#${selectedDosen.id}`} />
                  <InfoRow label="Terdaftar" value={formatDate(selectedDosen.created_at)} />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end', marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
              <button className="btn btn-ghost" onClick={closeDetail}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, full }) {
  return (
    <div style={full ? { gridColumn: '1 / -1' } : {}}>
      <div style={{ fontSize: '.7rem', color: 'var(--muted)', marginBottom: '.15rem', textTransform: 'uppercase', letterSpacing: '.5px' }}>{label}</div>
      <div style={{ fontSize: '.9rem', fontWeight: 500 }}>{value || '—'}</div>
    </div>
  );
}
