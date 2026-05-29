import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usersAPI, narasumberAPI, uploadFile, buildFileUrl } from '../../services/api';

export default function NarasumberProfilePage() {
  const { user, refreshUser, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState({});
  const [form, setForm] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(null);
  const [history, setHistory] = useState([]);

  // Check if accessed from /profile/complete route
  const isFromComplete = location.pathname === '/profile/complete';

  useEffect(() => {
    if (user?.id) {
      loadProfile();
      narasumberAPI.myStatus().then(r => setHistory(r.data?.history || [])).catch(() => setHistory([]));
    }
  }, [user?.id]);

  const loadProfile = () => {
    if (!user) return;
    usersAPI.getProfile()
      .then(r => {
        const p = r.data || {};
        setProfile(p);
        setForm({
          name: p.name || user.name || '',
          email: user.email || '',
          avatar_url: p.avatar_url || '',
          nip: p.nip || '',
          unit_kerja: p.unit_kerja || '',
          institution: p.institution || '',
          golongan: p.golongan || '',
          npwp: p.npwp || '',
          phone: p.phone || '',
          email_profile: p.email || '',
          rekening_no: p.rekening_no || '',
          rekening_name: p.rekening_name || '',
          bank_name: p.bank_name || '',
          cv_file: p.cv_file || '',
          rekening_file: p.rekening_file || ''
        });
      })
      .catch(err => console.error('Load profile error:', err));
  };

  const set = (key, value) => setForm(f => ({ ...f, [key]: value }));

  const handleFile = async (field, event) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      input.value = '';
      alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
      setMsg('File terlalu besar. Maks 2MB');
      return;
    }
    setUploading(field);
    setMsg('');
    try {
      const data = await uploadFile(file);
      set(field, data.url);
      setMsg('Upload berhasil');
    } catch (err) {
      input.value = '';
      setMsg(err.message || 'Upload gagal');
    } finally {
      setUploading(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');

    // Validation for NARASUMBER - all fields including uploads are required
    const requiredFields = ['avatar_url', 'nip', 'unit_kerja', 'golongan', 'npwp', 'phone', 'rekening_no', 'rekening_name', 'bank_name', 'cv_file', 'rekening_file'];
    const missing = requiredFields.filter(f => !form[f] || form[f].toString().trim() === '');

    if (missing.length > 0) {
      setMsg(`Mohon lengkapi semua field yang wajib diisi (${requiredFields.length - missing.length}/${requiredFields.length})`);
      return;
    }

    setLoading(true);
    try {
      await usersAPI.updateProfile({
        name: form.name,
        email: form.email,
        avatar_url: form.avatar_url,
        nip: form.nip,
        unit_kerja: form.unit_kerja,
        institution: form.institution,
        golongan: form.golongan,
        npwp: form.npwp,
        phone: form.phone,
        rekening_no: form.rekening_no,
        rekening_name: form.rekening_name,
        bank_name: form.bank_name,
        cv_file: form.cv_file,
        rekening_file: form.rekening_file
      });
      // Update user state to reflect profile_complete
      setUser({ ...user, profile_complete: true });
      setMsg('Profil berhasil disimpan');
      setIsEditing(false);
      loadProfile();
      // Redirect to dashboard
      setTimeout(() => navigate('/dashboard', { replace: true }), 1500);
    } catch (e) {
      setMsg(e.response?.data?.message || 'Gagal menyimpan');
    } finally {
      setLoading(false);
    }
  };

  const getAvatarUrl = (url) => {
    if (!url) return null;
    return buildFileUrl(url);
  };

  const hasFile = (field) => profile[field] && profile[field].length > 0;

  const formatGolongan = (g) => {
    const labels = { IIIA: 'III A', IIIB: 'III B', IIIC: 'III C', IIID: 'III D', IVA: 'IV A', IVB: 'IV B', IVC: 'IV C', IVD: 'IV D', IVE: 'IV E', LAINNYA: 'Lainnya' };
    return labels[g] || g || '—';
  };

  const formatDate = (date) => date ? new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';

  const DisplayItem = ({ label, value, isFile, field }) => (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '.75rem 0',
      borderBottom: '1px solid var(--border)'
    }}>
      <div>
        <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginBottom: '.25rem' }}>{label}</div>
        <div style={{ fontWeight: 500 }}>
          {isFile ? (
            hasFile(field) ? (
              <a href={getAvatarUrl(profile[field])} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>
                📎 Lihat file
              </a>
            ) : '—'
          ) : (value || '—')}
        </div>
      </div>
      {!isFile && value && <span style={{ color: 'var(--success)', fontSize: '1.2rem' }}>✓</span>}
      {isFile && hasFile(field) && <span style={{ color: 'var(--success)', fontSize: '1.2rem' }}>✓</span>}
    </div>
  );

  if (!form) return <div className="spinner" />;

  // View Mode
  if (!isEditing) {
    return (
      <div style={{ maxWidth: 800 }}>
        <div className="ph">
          <div>
            <h1>Profil Narasumber</h1>
            <p>Data diri dan informasi narasumber</p>
          </div>
          <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
            ✏️ Edit Profil
          </button>
        </div>

        {msg && (
          <div className={`alert ${msg.includes('berhasil') ? 'alert-success' : 'alert-error'}`}>
            {msg}
          </div>
        )}

        {/* Avatar Section */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Foto Profil</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{
              width: 100, height: 100, borderRadius: '50%',
              background: 'var(--bg)',
              border: profile.avatar_url ? '3px solid var(--success)' : '2px dashed var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden'
            }}>
              {profile.avatar_url ? (
                <img src={getAvatarUrl(profile.avatar_url)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
              ) : (
                <span style={{ color: 'var(--muted)', fontSize: '2rem' }}>👨‍🏫</span>
              )}
            </div>
            {profile.avatar_url && <span style={{ color: 'var(--success)', fontSize: '1.2rem' }}>✓</span>}
          </div>
        </div>

        {/* Data Diri */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Data Diri</div>
          <DisplayItem label="Nama Lengkap" value={profile.name || user?.name} />
          <DisplayItem label="Email" value={profile.email || user?.email} />
          <DisplayItem label="NIP" value={profile.nip} />
          <DisplayItem label="Satuan Kerja" value={profile.unit_kerja} />
        </div>

        {/* Kepegawaian */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Kepegawaian</div>
          <DisplayItem label="Golongan" value={formatGolongan(profile.golongan)} />
          <DisplayItem label="NPWP" value={profile.npwp} />
          <DisplayItem label="Nomor HP" value={profile.phone} />
        </div>

        {/* Rekening */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Informasi Bank</div>
          <DisplayItem label="No Rekening" value={profile.rekening_no} />
          <DisplayItem label="Atas Nama (Sesuai Buku Rekening)" value={profile.rekening_name} />
          <DisplayItem label="Nama Bank" value={profile.bank_name} />
          <DisplayItem label="Upload Buku Rekening" value="" isFile field="rekening_file" />
          <DisplayItem label="Upload CV Narasumber" value="" isFile field="cv_file" />
        </div>

        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Riwayat Pendaftaran Periode</div>
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Periode</th><th>Status</th><th>Surat</th><th>Review</th></tr></thead>
              <tbody>
                {history.map(item => (
                  <tr key={item.id}>
                    <td>{item.period_label || item.period_year || '—'}</td>
                    <td>{item.status}</td>
                    <td>{item.consent_file ? <a href={getAvatarUrl(item.consent_file)} target="_blank" rel="noreferrer">Lihat surat</a> : '—'}</td>
                    <td>{item.reviewed_at ? `${formatDate(item.reviewed_at)}${item.reviewed_by_name ? ` oleh ${item.reviewed_by_name}` : ''}` : (item.reject_reason || '—')}</td>
                  </tr>
                ))}
                {!history.length && <tr><td colSpan={4} className="empty">Belum ada riwayat pendaftaran</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Edit Mode
  return (
    <div style={{ maxWidth: 800 }}>
      <div className="ph">
        <div>
          <h1>Edit Profil Narasumber</h1>
          <p>Lengkapi dan perbarui data profil Anda</p>
        </div>
        <button className="btn btn-ghost" onClick={() => { setIsEditing(false); setMsg(''); }}>
          ← Batal
        </button>
      </div>

      {msg && (
        <div className={`alert ${msg.includes('berhasil') ? 'alert-success' : 'alert-error'}`}>
          {msg}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Foto Profil */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Foto Profil</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{
              width: 100, height: 100, borderRadius: '50%',
              background: 'var(--bg)', border: '2px dashed var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden'
            }}>
              {form.avatar_url ? (
                <img src={getAvatarUrl(form.avatar_url)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
              ) : (
                <span style={{ color: 'var(--muted)', fontSize: '2rem' }}>👨‍🏫</span>
              )}
            </div>
            <div>
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }} disabled={uploading === 'avatar_url'}>
                {uploading === 'avatar_url' ? 'Mengupload...' : 'Upload Pas Foto'}
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleFile('avatar_url', e)} disabled={uploading === 'avatar_url'} />
              </label>
              <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: '.5rem' }}>Format: JPG, PNG. Max 2MB</p>
            </div>
          </div>
        </div>

        {/* Data Diri */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Data Diri <span style={{ color: 'var(--accent)' }}>*</span></div>
          <div className="form-group">
            <label className="form-label">Nama Lengkap <span style={{ color: 'var(--accent)' }}>*</span></label>
            <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={form.email} disabled />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">NIP <span style={{ color: 'var(--accent)' }}>*</span></label>
              <input className="form-input" value={form.nip} onChange={e => set('nip', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Satuan Kerja <span style={{ color: 'var(--accent)' }}>*</span></label>
              <input className="form-input" value={form.unit_kerja} onChange={e => set('unit_kerja', e.target.value)} required />
            </div>
          </div>
        </div>

        {/* Kepegawaian */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Kepegawaian <span style={{ color: 'var(--accent)' }}>*</span></div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Golongan <span style={{ color: 'var(--accent)' }}>*</span></label>
              <select className="form-select" value={form.golongan} onChange={e => set('golongan', e.target.value)} required>
                <option value="">Pilih</option>
                <option value="IIIA">III A</option>
                <option value="IIIB">III B</option>
                <option value="IIIC">III C</option>
                <option value="IIID">III D</option>
                <option value="IVA">IV A</option>
                <option value="IVB">IV B</option>
                <option value="IVC">IV C</option>
                <option value="IVD">IV D</option>
                <option value="IVE">IV E</option>
                <option value="LAINNYA">Lainnya</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">NPWP <span style={{ color: 'var(--accent)' }}>*</span></label>
              <input className="form-input" value={form.npwp} onChange={e => set('npwp', e.target.value)} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Nomor HP <span style={{ color: 'var(--accent)' }}>*</span></label>
            <input className="form-input" type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} required />
          </div>
        </div>

        {/* Rekening */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Informasi Bank <span style={{ color: 'var(--accent)' }}>*</span></div>
          <div className="form-group">
            <label className="form-label">No Rekening <span style={{ color: 'var(--accent)' }}>*</span></label>
            <input className="form-input" value={form.rekening_no} onChange={e => set('rekening_no', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Atas Nama (Sesuai Buku Rekening) <span style={{ color: 'var(--accent)' }}>*</span></label>
            <input className="form-input" value={form.rekening_name} onChange={e => set('rekening_name', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Nama Bank <span style={{ color: 'var(--accent)' }}>*</span></label>
            <input className="form-input" value={form.bank_name} onChange={e => set('bank_name', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Upload Buku Rekening <span style={{ color: 'var(--accent)' }}>*</span></label>
            <input type="file" accept=".pdf,.jpg,.png" onChange={e => handleFile('rekening_file', e)} required />
            {form.rekening_file && (
              <div style={{ marginTop: '.5rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                <span style={{ color: 'var(--success)' }}>✓ File uploaded</span>
                <a href={getAvatarUrl(form.rekening_file)} target="_blank" rel="noreferrer" style={{ fontSize: '.8rem', color: 'var(--primary)' }}>Lihat</a>
              </div>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">Upload CV Narasumber <span style={{ color: 'var(--accent)' }}>*</span></label>
            <input type="file" accept=".pdf,.jpg,.png" onChange={e => handleFile('cv_file', e)} required />
            {form.cv_file && (
              <div style={{ marginTop: '.5rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                <span style={{ color: 'var(--success)' }}>✓ File uploaded</span>
                <a href={getAvatarUrl(form.cv_file)} target="_blank" rel="noreferrer" style={{ fontSize: '.8rem', color: 'var(--primary)' }}>Lihat</a>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '.75rem' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Menyimpan...' : '💾 Simpan Profil'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => { setIsEditing(false); setMsg(''); }}>
            Batal
          </button>
        </div>
      </form>
    </div>
  );
}