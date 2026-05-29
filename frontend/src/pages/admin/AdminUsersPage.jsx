import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { usersAPI, periodAPI, authAPI } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [periodsLoaded, setPeriodsLoaded] = useState(false);
  const [filter, setFilter] = useState({ role: '', period_id: '', status: '', search: '' });
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'DOSEN',
    period_id: '',
    status: 'active'
  });
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');
  const [expandedYears, setExpandedYears] = useState({});

  useEffect(() => {
    loadPeriods();
  }, []);

  useEffect(() => {
    if (periodsLoaded) loadUsers();
  }, [filter, periodsLoaded]);

  const loadUsers = () => {
    const params = {};
    if (filter.role) params.role = filter.role;
    if (filter.period_id) params.period_id = filter.period_id;
    if (filter.status) params.status = filter.status;
    if (filter.search.trim()) params.search = filter.search.trim();
    usersAPI.getAll(params).then(r => setUsers(r.data)).catch(err => console.error(err));
  };

  const loadPeriods = () => {
    periodAPI.getAll().then(r => {
      const data = r.data || [];
      setPeriods(data);
      const active = data.find(p => p.is_active);
      if (active) {
        const activeId = String(active.id);
        setFilter(f => f.period_id ? f : { ...f, period_id: activeId });
        setForm(f => f.period_id ? f : { ...f, period_id: activeId });
      }
    }).catch(err => console.error(err)).finally(() => setPeriodsLoaded(true));
  };

  // Group users by year
  const groupedByYear = users.reduce((acc, u) => {
    const year = u.period_year || u.period_label || 'Tanpa Tahun';
    if (!acc[year]) acc[year] = [];
    acc[year].push(u);
    return acc;
  }, {});

  const toggleYear = (year) => setExpandedYears(e => ({ ...e, [year]: !e[year] }));

  const totalByYear = (year) => groupedByYear[year]?.length || 0;
  const activeByYear = (year) => groupedByYear[year]?.filter(u => u.status === 'active').length || 0;

  const openModal = (userData = null) => {
    if (userData) {
      setForm({
        name: userData.name,
        email: userData.email,
        password: '',
        role: userData.role,
        period_id: userData.period_id || '',
        status: userData.status
      });
      setEditId(userData.id);
    } else {
      const active = periods.find(p => p.is_active);
      setForm({
        name: '',
        email: '',
        password: '',
        role: 'DOSEN',
        period_id: active?.id ? String(active.id) : '',
        status: 'active'
      });
      setEditId(null);
    }
    setModal(true);
    setMsg('');
  };

  const closeModal = () => {
    setModal(false);
    setEditId(null);
    setMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      if (editId) {
        await usersAPI.update(editId, {
          ...form,
          period_id: form.period_id || null
        });
      } else {
        await authAPI.register({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          period_id: form.period_id || null
        });
      }
      closeModal();
      loadUsers();
    } catch (e) {
      setMsg(e.response?.data?.message || 'Gagal menyimpan');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus pengguna ini?')) return;
    try {
      await usersAPI.remove(id);
      loadUsers();
    } catch (e) {
      alert(e.response?.data?.message || 'Gagal menghapus');
    }
  };

  const handleBlock = async (id) => {
    try {
      await usersAPI.toggleBlock(id);
      loadUsers();
    } catch (e) {
      alert(e.response?.data?.message || 'Gagal mengubah status');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="ph">
        <div>
          <h1>Manajemen Akun</h1>
          <p>Kelola akun admin, dosen, dan narasumber</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          + Tambah Akun
        </button>
      </div>

      {/* Filter */}
      <div className="card admin-card-section admin-card-spaced">
        <div className="admin-filter-row">
          <input
            className="form-input admin-filter-select"
            placeholder="Cari nama, email, NIP, NIDN, HP, institusi..."
            value={filter.search}
            onChange={e => setFilter(f => ({ ...f, search: e.target.value }))}
          />
          <select
            className="form-select admin-filter-select"
            value={filter.role}
            onChange={e => setFilter(f => ({ ...f, role: e.target.value }))}
          >
            <option value="">Semua Role</option>
            <option value="ADMIN">Admin</option>
            <option value="DOSEN">Dosen</option>
            <option value="NARASUMBER">Narasumber</option>
          </select>
          <select
            className="form-select admin-filter-select"
            value={filter.period_id}
            onChange={e => setFilter(f => ({ ...f, period_id: e.target.value }))}
          >
            <option value="">Semua Periode</option>
            {periods.map(p => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
          <select
            className="form-select admin-filter-select"
            value={filter.status}
            onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}
          >
            <option value="">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="blocked">Diblokir</option>
          </select>
        </div>
      </div>

      <div className="stats-grid admin-stats-spaced">
        <div className="stat-card"><div className="stat-val">{users.length}</div><div className="stat-lbl">Total Akun</div></div>
        <div className="stat-card info"><div className="stat-val">{users.filter(u=>u.role==='ADMIN').length}</div><div className="stat-lbl">Admin</div></div>
        <div className="stat-card success"><div className="stat-val">{users.filter(u=>u.role==='DOSEN').length}</div><div className="stat-lbl">Dosen</div></div>
        <div className="stat-card"><div className="stat-val">{users.filter(u=>u.role==='NARASUMBER').length}</div><div className="stat-lbl">Narasumber</div></div>
      </div>

      {/* Empty State */}
      {Object.keys(groupedByYear).length === 0 && (
        <div className="card">
          <div className="empty">
            <div className="empty-icon">👥</div>
            <p>Belum ada pengguna</p>
          </div>
        </div>
      )}

      {/* Grouped by Year */}
      {Object.keys(groupedByYear)
        .sort((a, b) => b.localeCompare(a))
        .map(year => {
          const isOpen = expandedYears[year] !== false;
          const yearUsers = groupedByYear[year];
          const dosenCount = yearUsers.filter(u => u.role === 'DOSEN').length;
          const narasumberCount = yearUsers.filter(u => u.role === 'NARASUMBER').length;

          return (
            <div key={year} className="card admin-year-card">
              {/* Header Tahun */}
              <div className="admin-year-head" onClick={() => toggleYear(year)}>
                <div className="admin-year-head-left">
                  <span className="admin-year-arrow">{isOpen ? '▼' : '▶'}</span>
                  <div>
                    <span className="admin-year-title">
                      📅 Angkatan {year}
                    </span>
                    <span className="admin-year-meta">
                      {totalByYear(year)} pengguna · {activeByYear(year)} aktif
                    </span>
                  </div>
                </div>
                <div className="admin-year-head-right">
                  {dosenCount > 0 && (
                    <span className="badge badge-ISC1">{dosenCount} Dosen</span>
                  )}
                  {narasumberCount > 0 && (
                    <span className="badge badge-OJC">{narasumberCount} Narasumber</span>
                  )}
                </div>
              </div>

              {/* Tabel Users */}
              {isOpen && (
                <div className="admin-year-table-wrap">
                  <div className="tbl-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Nama</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Periode</th>
                          <th>Status Akun</th>
                          <th>Status Bayar</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {yearUsers.map(u => (
                          <tr key={u.id}>
                            <td className="admin-meta-strong">{u.name}</td>
                            <td className="admin-meta-sub">{u.email}</td>
                            <td>
                              <span className="admin-role-text">{u.role}</span>
                            </td>
                            <td className="admin-period-text">{u.period_label || '—'}</td>
                            <td><StatusBadge status={u.status} /></td>
                            <td>
                              <span className={`badge badge-${u.role==='NARASUMBER'?(u.narasumber_status||'pending'):(u.payment_status||'unpaid')}`}>
                                {(u.role==='NARASUMBER'?(u.narasumber_status||'pending'):(u.payment_status||'unpaid')).toUpperCase()}
                              </span>
                            </td>
                            <td>
                              <div className="admin-action-group-tight">
                                <button
                                  className="btn btn-outline btn-sm"
                                  onClick={() => openModal(u)}
                                >
                                  Edit
                                </button>
                                <button
                                  className={`btn btn-sm ${u.status === 'active' ? 'btn-soft-danger' : 'btn-soft-success'}`}
                                  onClick={() => handleBlock(u.id)}
                                >
                                  {u.status === 'active' ? 'Blokir' : 'Aktifkan'}
                                </button>
                                <button
                                  className="btn btn-danger btn-sm"
                                  onClick={() => handleDelete(u.id)}
                                >
                                  Hapus
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })}

      {/* Modal Tambah/Edit */}
      {modal && createPortal(
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <span className="modal-title">
                {editId ? 'Edit' : 'Tambah'} Pengguna
              </span>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>

            {msg && <div className="alert alert-error">{msg}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Nama</label>
                  <input
                    className="form-input"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    className="form-input"
                    type="email"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Password {editId && '(kosong = tidak ganti)'}
                </label>
                <input
                  className="form-input"
                  type="password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required={!editId}
                  minLength={6}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select
                    className="form-select"
                    value={form.role}
                    onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                  >
                    <option value="ADMIN">Admin</option>
                    <option value="DOSEN">Dosen</option>
                    <option value="NARASUMBER">Narasumber</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Periode</label>
                  <select
                    className="form-select"
                    value={form.period_id}
                    onChange={e => setForm(f => ({ ...f, period_id: e.target.value }))}
                  >
                    <option value="">— Tidak ada —</option>
                    {periods.map(p => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {editId && (
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={form.status}
                    onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                  >
                    <option value="active">Aktif</option>
                    <option value="blocked">Diblokir</option>
                  </select>
                </div>
              )}

              <div className="admin-filter-row admin-modal-actions-end">
                <button type="submit" className="btn btn-primary">
                  Simpan
                </button>
                <button type="button" className="btn btn-ghost" onClick={closeModal}>
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      , document.body)}
    </div>
  );
}