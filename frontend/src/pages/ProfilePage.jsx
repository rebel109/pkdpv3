import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ password: '' });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) setForm({ password: '' });
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      await usersAPI.update(user.id, { password: form.password });
      setMsg('Password berhasil diperbarui');
      setForm({ password: '' });
    } catch (e) {
      setMsg(e.response?.data?.message || 'Gagal menyimpan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 680 }}>
      <div className="ph">
        <div>
          <h1>Profil Saya</h1>
          <p>Pengaturan akun Anda</p>
        </div>
      </div>

      {msg && (
        <div className={`alert ${msg.includes('berhasil') ? 'alert-success' : 'alert-error'}`}>
          {msg}
        </div>
      )}

      <div className="card">
        {/* User Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            fontWeight: 700,
            color: '#fff'
          }}>
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{user?.name}</div>
            <div style={{ fontSize: '.85rem', color: 'var(--muted)' }}>{user?.email}</div>
            <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: '.25rem' }}>
              Role: {user?.role}
            </div>
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', marginBottom: '1.25rem' }} />

        {/* Password Form */}
        <div className="card-title">Ganti Password</div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Password Baru</label>
            <input
              className="form-input"
              type="password"
              placeholder="Masukkan password baru"
              value={form.password}
              onChange={e => setForm({ password: e.target.value })}
              required
              minLength={6}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Menyimpan...' : 'Simpan Password'}
          </button>
        </form>
      </div>
    </div>
  );
}