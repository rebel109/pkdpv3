import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usersAPI, periodAPI, narasumberAPI, uploadFile, buildFileUrl } from '../../services/api';
import indonesiaRegions from '../../data/indonesia-regions.json';

const REQUIRED_FIELDS = [
  'full_name_with_title','full_name_without_title','avatar_url','gender','nik','nidn','birthplace','birthdate',
  'unit_kerja','province','institution','city','employee_status','sk_file','functional_title','functional_title_file','diploma_file',
  'golongan','npwp','nip','nuptk','phone','address','bio'
];

const FIELD_LABELS = {
  name: 'Nama Lengkap',
  full_name_with_title: 'Nama Lengkap dengan Gelar',
  full_name_without_title: 'Nama Lengkap tanpa Gelar',
  avatar_url: 'Foto Profil',
  gender: 'Jenis Kelamin',
  nik: 'NIK KTP',
  nidn: 'NIDN',
  nip: 'NIP',
  nuptk: 'NUPTK',
  birthplace: 'Tempat Lahir',
  birthdate: 'Tanggal Lahir',
  unit_kerja: 'Unit Kerja',
  institution: 'Asal PT',
  province: 'Provinsi',
  city: 'Kabupaten/Kota',
  employee_status: 'Status Pegawai',
  golongan: 'Golongan',
  npwp: 'NPWP',
  phone: 'No. HP',
  address: 'Alamat',
  bio: 'Bio',
  sk_file: 'SK Pegawai',
  functional_title: 'Jabatan Fungsional',
  functional_title_file: 'SK Jabatan Fungsional',
  diploma_file: 'Ijazah Pendidikan Terakhir'
};

export default function ParticipantProfilePage() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState({});
  const [form, setForm] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(null);
  const [progress, setProgress] = useState(0);
  const [periods, setPeriods] = useState([]);
  const [narasumberForm, setNarasumberForm] = useState({ period_id: '', consent_file: null });
  const [applyingNarasumber, setApplyingNarasumber] = useState(false);
  const [accountHistory, setAccountHistory] = useState([]);
  const [missingFields, setMissingFields] = useState([]);

  useEffect(() => {
    if (user?.id) {
      loadProfile();
      usersAPI.getHistory().then(r => setAccountHistory(r.data?.roles || [])).catch(() => setAccountHistory([]));
    }
  }, [user?.id]);

  useEffect(() => {
    periodAPI.getAll().then(r => {
      const active = (r.data || []).filter(p => p.is_active);
      setPeriods(active);
      if (active.length === 1) setNarasumberForm(f => ({ ...f, period_id: active[0].id }));
    }).catch(() => setPeriods([]));
  }, []);

  const loadProfile = () => {
    if (!user) return;
    usersAPI.getProfile()
      .then(r => {
        const p = r.data || {};
        setProfile(p);
        setForm({
          name: user.name || '',
          full_name_with_title: p.full_name_with_title || '',
          full_name_without_title: p.full_name_without_title || '',
          avatar_url: p.avatar_url || '',
          gender: p.gender || '',
          nik: p.nik || '',
          nidn: p.nidn || '',
          birthplace: p.birthplace || '',
          birthdate: p.birthdate || '',
          unit_kerja: p.unit_kerja || '',
          province: p.province || '',
          institution: p.institution || '',
          city: p.city || '',
          employee_status: p.employee_status || '',
          sk_file: p.sk_file || '',
          tmt_sk_dosen: p.tmt_sk_dosen || '',
          functional_title: p.functional_title || '',
          functional_title_file: p.functional_title_file || '',
          diploma_file: p.diploma_file || '',
          golongan: p.golongan || '',
          npwp: p.npwp || '',
          nip: p.nip || '',
          nuptk: p.nuptk || '',
          phone: p.phone || '',
          address: p.address || '',
          bio: p.bio || ''
        });
        updateProgress(p);
      })
      .catch(err => console.error('Load profile error:', err));
  };

  const updateProgress = (p) => {
    const filled = REQUIRED_FIELDS.filter(f => p[f]).length;
    setProgress(Math.round((filled / REQUIRED_FIELDS.length) * 100));
  };

  const provinceOptions = useMemo(()=>indonesiaRegions.map(r=>r.province),[]);
  const cityOptions = useMemo(()=>{
    if(!form?.province) return [];
    const found = indonesiaRegions.find(r=>r.province===form.province);
    return found?.cities||[];
  },[form?.province]);

  const set = (key, value) => {
    setForm(f => ({ ...f, [key]: value }));
    setMissingFields(fields => fields.filter(f => f !== key));
  };
  const setProvince = (value) => {
    setForm(f => ({ ...f, province: value, city: '' }));
    setMissingFields(fields => fields.filter(f => f !== 'province' && f !== 'city'));
  };
  const isMissing = (field) => missingFields.includes(field);
  const requiredProps = (field) => ({
    className: `form-input${isMissing(field) ? ' field-error' : ''}`,
    'aria-invalid': isMissing(field)
  });
  const requiredSelectProps = (field) => ({
    className: `form-select${isMissing(field) ? ' field-error' : ''}`,
    'aria-invalid': isMissing(field)
  });
  const requiredFileStyle = (field) => isMissing(field) ? {
    border: '1px solid var(--danger)',
    borderRadius: 8,
    padding: '.5rem',
    background: 'rgba(239,68,68,.06)'
  } : undefined;
  const MissingHint = ({ field }) => isMissing(field) ? (
    <p style={{ fontSize: '.72rem', color: 'var(--danger)', marginTop: '.35rem' }}>Wajib diisi</p>
  ) : null;

  const isTooLarge = (file) => file.size > 2 * 1024 * 1024;

  const handleFile = async (field, event) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    if (isTooLarge(file)) {
      input.value = '';
      alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
      setMsg('File terlalu besar. Maks 2MB');
      setMissingFields(fields => fields.includes(field) ? fields : [...fields, field]);
      return;
    }
    setUploading(field);
    setMsg('');
    try {
      const data = await uploadFile(file);
      set(field, data.url);
      setMissingFields(fields => fields.filter(f => f !== field));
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
    const missing = REQUIRED_FIELDS.filter(field => !String(form[field] || '').trim());
    setMissingFields(missing);
    if (missing.length) {
      setMsg(`Lengkapi data wajib: ${missing.map(field => FIELD_LABELS[field] || field).join(', ')}`);
      document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setLoading(true);
    setMsg('');
    try {
      await usersAPI.updateProfile({ ...form, name: user.name });
      await refreshUser();
      setMsg('Profil berhasil disimpan');
      setIsEditing(false);
      loadProfile();
    } catch (e) {
      setMsg(e.response?.data?.message || 'Gagal menyimpan');
    } finally {
      setLoading(false);
    }
  };

  const handleNarasumberConsentFile = (e) => {
    const input = e.target;
    const file = input.files?.[0] || null;
    if (file && isTooLarge(file)) {
      input.value = '';
      setNarasumberForm(f => ({ ...f, consent_file: null }));
      alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
      setMsg('File terlalu besar. Maks 2MB');
      return;
    }
    setNarasumberForm(f => ({ ...f, consent_file: file }));
  };

  const applyAsNarasumber = async (e) => {
    e.preventDefault();
    if (!narasumberForm.period_id) return setMsg('Pilih periode penugasan narasumber');
    if (!narasumberForm.consent_file) return setMsg('Upload surat kesediaan narasumber terlebih dahulu');
    setApplyingNarasumber(true);
    setMsg('');
    try {
      const fd = new FormData();
      fd.append('period_id', narasumberForm.period_id);
      fd.append('consent_file', narasumberForm.consent_file);
      const res = await narasumberAPI.submit(fd);
      setNarasumberForm(f => ({ ...f, consent_file: null }));
      setMsg(res.data?.message || 'Pengajuan narasumber berhasil dikirim');
    } catch (e) {
      setMsg(e.response?.data?.message || 'Gagal mengajukan narasumber');
    } finally {
      setApplyingNarasumber(false);
    }
  };

  const isIncomplete = progress < 100;

  const getAvatarUrl = (url) => {
    if (!url) return null;
    return buildFileUrl(url);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const formatLabel = (field, value) => {
    if (field === 'gender') return value === 'L' ? 'Laki-laki' : value === 'P' ? 'Perempuan' : '—';
    if (field === 'employee_status') {
      const map = { PNS: 'PNS', PPPK: 'PPPK', NON_PNS: 'Non PNS' };
      return map[value] || value || '—';
    }
    if (field === 'functional_title') {
      const map = { ASISTEN_AHLI: 'Asisten Ahli', LEKTOR: 'Lektor', LEKTOR_KEPALA: 'Lektor Kepala' };
      return map[value] || value || '—';
    }
    return value || '—';
  };

  const hasFile = (field) => profile[field] && profile[field].length > 0;

  const DisplayItem = ({ label, value, field, isFile }) => (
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
              <a href={getAvatarUrl(profile[field])} target="_blank" style={{ color: 'var(--primary)' }}>
                📎 Lihat file
              </a>
            ) : '—'
          ) : formatLabel(field, value)}
        </div>
      </div>
      {!isFile && value && <span style={{ color: 'var(--success)', fontSize: '1.2rem' }}>✓</span>}
      {isFile && hasFile(field) && <span style={{ color: 'var(--success)', fontSize: '1.2rem' }}>✓</span>}
    </div>
  );

  if (!form) return <div className="spinner" />;

  // View Mode - Display filled data
  if (!isEditing) {
    return (
      <div style={{ maxWidth: 800 }}>
        <div className="ph">
          <div>
            <h1>Profil Saya</h1>
            <p>Data diri dan informasi kepegawaian</p>
          </div>
          <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
            ✏️ Edit Profil
          </button>
        </div>

        {/* Progress Bar */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ marginBottom: '.5rem', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '.85rem', fontWeight: 600 }}>Kelengkapan Profil</span>
            <span style={{ fontSize: '.85rem', fontWeight: 700, color: isIncomplete ? 'var(--warning)' : 'var(--success)' }}>
              {progress}%
            </span>
          </div>
          <div style={{ height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: isIncomplete ? 'var(--warning)' : 'var(--success)', transition: '.3s' }} />
          </div>
          {isIncomplete && (
            <p style={{ fontSize: '.75rem', color: 'var(--warning)', marginTop: '.5rem' }}>
              Klik "Edit Profil" untuk melengkapi data
            </p>
          )}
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
              width: 100,
              height: 100,
              borderRadius: '50%',
              background: 'var(--bg)',
              border: profile.avatar_url ? '3px solid var(--success)' : '2px dashed var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden'
            }}>
              {profile.avatar_url ? (
                <img src={getAvatarUrl(profile.avatar_url)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
              ) : (
                <span style={{ color: 'var(--muted)', fontSize: '2rem' }}>👤</span>
              )}
            </div>
            {profile.avatar_url && <span style={{ color: 'var(--success)', fontSize: '1.2rem' }}>✓</span>}
          </div>
        </div>

        {/* Data Diri */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Data Diri</div>
          <DisplayItem label="Nama Lengkap Akun" value={profile.name || user?.name} />
          <DisplayItem label="Nama Lengkap dengan Gelar" value={profile.full_name_with_title} />
          <DisplayItem label="Nama Lengkap tanpa Gelar" value={profile.full_name_without_title} />
          <DisplayItem label="Jenis Kelamin" value={formatLabel('gender', profile.gender)} field="gender" />
          <DisplayItem label="NIK KTP" value={profile.nik} />
          <DisplayItem label="NIDN" value={profile.nidn} />
          <DisplayItem label="NIP" value={profile.nip} />
          <DisplayItem label="NUPTK" value={profile.nuptk} />
          <DisplayItem label="Tempat Lahir" value={profile.birthplace} />
          <DisplayItem label="Tanggal Lahir" value={formatDate(profile.birthdate)} />
        </div>

        {/* Unit Kerja & Pendidikan */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Unit Kerja & Pendidikan</div>
          <DisplayItem label="Unit Kerja / Program Studi / Unit Tugas" value={profile.unit_kerja} />
          <DisplayItem label="Provinsi" value={profile.province} />
          <DisplayItem label="Asal Perguruan Tinggi" value={profile.institution} />
          <DisplayItem label="Kabupaten/Kota" value={profile.city} />
        </div>

        {/* Status Kepegawaian */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Status Kepegawaian</div>
          <DisplayItem label="Status Pegawai" value={formatLabel('employee_status', profile.employee_status)} field="employee_status" />
          <DisplayItem label="Golongan" value={profile.golongan} />
          <DisplayItem label="SK Pegawai" value="" field="sk_file" isFile />
          <DisplayItem label="Jabatan Fungsional" value={formatLabel('functional_title', profile.functional_title)} field="functional_title" />
          <DisplayItem label="SK Jabatan Fungsional" value="" field="functional_title_file" isFile />
          <DisplayItem label="Ijazah Pendidikan Terakhir" value="" field="diploma_file" isFile />
        </div>

        {/* Kontak & Lainnya */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Kontak & Lainnya</div>
          <DisplayItem label="NPWP" value={profile.npwp} />
          <DisplayItem label="No. HP" value={profile.phone} />
          <DisplayItem label="Alamat" value={profile.address} />
          <DisplayItem label="Bio" value={profile.bio} />
        </div>

        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Riwayat Keikutsertaan</div>
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Periode</th><th>Sebagai</th><th>Status</th></tr></thead>
              <tbody>
                {accountHistory.map(item => (
                  <tr key={item.id}>
                    <td>{item.period_label || item.period_year || '—'}</td>
                    <td>{item.role === 'DOSEN' ? 'Peserta' : 'Narasumber'}</td>
                    <td>{item.status}</td>
                  </tr>
                ))}
                {!accountHistory.length && <tr><td colSpan={3} className="empty">Belum ada riwayat</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <form className="card" style={{ marginBottom: '1.5rem' }} onSubmit={applyAsNarasumber}>
          <div className="card-title">Ajukan Sebagai Narasumber</div>
          <p style={{ fontSize: '.85rem', color: 'var(--muted)' }}>Gunakan akun peserta ini untuk mengajukan peran narasumber pada periode aktif. Password dan email akun tidak berubah.</p>
          <div className="form-group">
            <label className="form-label">Periode Penugasan</label>
            {periods.length ? (
              <select className="form-select" value={narasumberForm.period_id} onChange={e => setNarasumberForm(f => ({ ...f, period_id: e.target.value }))} required>
                <option value="">— Pilih Periode —</option>
                {periods.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            ) : (
              <div className="form-input" style={{ background: 'var(--bg)', color: 'var(--muted)' }}>Tidak ada periode aktif</div>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">Upload Surat Kesediaan</label>
            <input className="form-input" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={handleNarasumberConsentFile} required />
            <p style={{ fontSize: '.72rem', color: 'var(--muted)', marginTop: '.3rem' }}>Maksimal 2MB</p>
          </div>
          <button className="btn btn-primary" disabled={applyingNarasumber || !periods.length}>
            {applyingNarasumber ? 'Mengirim...' : 'Ajukan Narasumber'}
          </button>
        </form>
      </div>
    );
  }

  // Edit Mode
  return (
    <div style={{ maxWidth: 800 }}>
      <div className="ph">
        <div>
          <h1>Edit Profil</h1>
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
              width: 100,
              height: 100,
              borderRadius: '50%',
              background: 'var(--bg)',
              border: '2px dashed var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden'
            }}>
              {form.avatar_url ? (
                <img src={getAvatarUrl(form.avatar_url)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
              ) : (
                <span style={{ color: 'var(--muted)', fontSize: '2rem' }}>👤</span>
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
          <div className="card-title">Data Diri</div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Nama Lengkap Akun *</label>
              <input {...requiredProps('name')} value={form.name} onChange={e => set('name', e.target.value)} required />
              <MissingHint field="name" />
            </div>
            <div className="form-group">
              <label className="form-label">Nama Lengkap dengan Gelar *</label>
              <input {...requiredProps('full_name_with_title')} value={form.full_name_with_title} onChange={e => set('full_name_with_title', e.target.value)} required />
              <MissingHint field="full_name_with_title" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Nama Lengkap tanpa Gelar *</label>
              <input {...requiredProps('full_name_without_title')} value={form.full_name_without_title} onChange={e => set('full_name_without_title', e.target.value)} required />
              <MissingHint field="full_name_without_title" />
              <p style={{fontSize:'.72rem',color:'var(--muted)',marginTop:'.3rem'}}>Pastikan benar karena dipakai untuk pembuatan sertifikat PKDP.</p>
            </div>
            <div className="form-group">
              <label className="form-label">Jenis Kelamin *</label>
              <select {...requiredSelectProps('gender')} value={form.gender} onChange={e => set('gender', e.target.value)} required>
                <option value="">Pilih</option>
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
              <MissingHint field="gender" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">NIK KTP *</label>
              <input {...requiredProps('nik')} value={form.nik} onChange={e => set('nik', e.target.value)} required maxLength={16} />
              <MissingHint field="nik" />
            </div>
            <div className="form-group">
              <label className="form-label">NIDN *</label>
              <input {...requiredProps('nidn')} value={form.nidn} onChange={e => set('nidn', e.target.value)} required />
              <MissingHint field="nidn" />
              <p style={{fontSize:'.72rem',color:'var(--muted)',marginTop:'.3rem'}}>Isi NIDN dengan benar untuk pembuatan sertifikat PKDP.</p>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">NIP *</label>
              <input {...requiredProps('nip')} value={form.nip} onChange={e => set('nip', e.target.value)} required />
              <MissingHint field="nip" />
            </div>
            <div className="form-group">
              <label className="form-label">NUPTK *</label>
              <input {...requiredProps('nuptk')} value={form.nuptk} onChange={e => set('nuptk', e.target.value)} required />
              <MissingHint field="nuptk" />
              <p style={{fontSize:'.72rem',color:'var(--muted)',marginTop:'.3rem'}}>Jika tidak ada, ketik -</p>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Tempat Lahir *</label>
              <input {...requiredProps('birthplace')} value={form.birthplace} onChange={e => set('birthplace', e.target.value)} required />
              <MissingHint field="birthplace" />
            </div>
            <div className="form-group">
              <label className="form-label">Tanggal Lahir *</label>
              <input {...requiredProps('birthdate')} type="date" value={form.birthdate} onChange={e => set('birthdate', e.target.value)} required />
              <MissingHint field="birthdate" />
            </div>
          </div>
        </div>

        {/* Unit Kerja & Pendidikan */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Unit Kerja & Pendidikan</div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Unit Kerja / Program Studi / Unit Tugas *</label>
              <input {...requiredProps('unit_kerja')} value={form.unit_kerja} onChange={e => set('unit_kerja', e.target.value)} required />
              <MissingHint field="unit_kerja" />
            </div>
            <div className="form-group">
              <label className="form-label">Asal Perguruan Tinggi *</label>
              <input {...requiredProps('institution')} value={form.institution} onChange={e => set('institution', e.target.value)} required />
              <MissingHint field="institution" />
              <p style={{fontSize:'.72rem',color:'var(--muted)',marginTop:'.3rem'}}>Isi Nama PT dengan benar untuk pembuatan sertifikat PKDP.</p>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Provinsi *</label>
              <select {...requiredSelectProps('province')} value={form.province} onChange={e => setProvince(e.target.value)} required>
                <option value="">Pilih Provinsi</option>
                {provinceOptions.map(p=><option key={p} value={p}>{p}</option>)}
              </select>
              <MissingHint field="province" />
            </div>
            <div className="form-group">
              <label className="form-label">Kabupaten/Kota *</label>
              <select {...requiredSelectProps('city')} value={form.city} onChange={e => set('city', e.target.value)} required disabled={!form.province}>
                <option value="">{form.province?'Pilih Kabupaten/Kota':'Pilih provinsi dulu'}</option>
                {cityOptions.map(c=><option key={c} value={c}>{c}</option>)}
              </select>
              <MissingHint field="city" />
            </div>
          </div>
        </div>

        {/* Status Kepegawaian */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Status Kepegawaian</div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Status Pegawai *</label>
              <select {...requiredSelectProps('employee_status')} value={form.employee_status} onChange={e => set('employee_status', e.target.value)} required>
                <option value="">Pilih</option>
                <option value="PNS">PNS</option>
                <option value="PPPK">PPPK</option>
                <option value="NON_PNS">Non PNS</option>
              </select>
              <MissingHint field="employee_status" />
            </div>
            <div className="form-group">
              <label className="form-label">Golongan *</label>
              <select {...requiredSelectProps('golongan')} value={form.golongan} onChange={e => set('golongan', e.target.value)} required>
                <option value="">Pilih</option>
                <option value="IIIA">IIIA</option>
                <option value="IIIB">IIIB</option>
                <option value="IIIC">IIIC</option>
                <option value="IIID">IIID</option>
                <option value="IVA">IVA</option>
                <option value="IVB">IVB</option>
                <option value="IVC">IVC</option>
                <option value="IVD">IVD</option>
                <option value="IVE">IVE</option>
                <option value="LAINNYA">Lainnya</option>
              </select>
              <MissingHint field="golongan" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Upload SK (PNS/PPPK/Non PNS) *</label>
            <input type="file" accept=".pdf,.jpg,.png" onChange={e => handleFile('sk_file', e)} style={requiredFileStyle('sk_file')} aria-invalid={isMissing('sk_file')} />
            <MissingHint field="sk_file" />
            {form.sk_file && (
              <div style={{ marginTop: '.5rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                <span style={{ color: 'var(--success)' }}>✓ File uploaded</span>
                <a href={getAvatarUrl(form.sk_file)} target="_blank" style={{ fontSize: '.8rem', color: 'var(--primary)' }}>Lihat</a>
              </div>
            )}
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Jabatan Fungsional *</label>
              <select {...requiredSelectProps('functional_title')} value={form.functional_title} onChange={e => set('functional_title', e.target.value)} required>
                <option value="">Pilih</option>
                <option value="ASISTEN_AHLI">Asisten Ahli</option>
                <option value="LEKTOR">Lektor</option>
                <option value="LEKTOR_KEPALA">Lektor Kepala</option>
              </select>
              <MissingHint field="functional_title" />
            </div>
            <div className="form-group">
              <label className="form-label">Upload SK Jabatan Fungsional *</label>
              <input type="file" accept=".pdf,.jpg,.png" onChange={e => handleFile('functional_title_file', e)} style={requiredFileStyle('functional_title_file')} aria-invalid={isMissing('functional_title_file')} />
              <MissingHint field="functional_title_file" />
              {form.functional_title_file && (
                <div style={{ marginTop: '.5rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                  <span style={{ color: 'var(--success)' }}>✓ File uploaded</span>
                  <a href={getAvatarUrl(form.functional_title_file)} target="_blank" style={{ fontSize: '.8rem', color: 'var(--primary)' }}>Lihat</a>
                </div>
              )}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Upload Ijazah Pendidikan Terakhir *</label>
            <input type="file" accept=".pdf,.jpg,.png" onChange={e => handleFile('diploma_file', e)} style={requiredFileStyle('diploma_file')} aria-invalid={isMissing('diploma_file')} />
            <MissingHint field="diploma_file" />
            {form.diploma_file && (
              <div style={{ marginTop: '.5rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                <span style={{ color: 'var(--success)' }}>✓ File uploaded</span>
                <a href={getAvatarUrl(form.diploma_file)} target="_blank" style={{ fontSize: '.8rem', color: 'var(--primary)' }}>Lihat</a>
              </div>
            )}
          </div>
        </div>

        {/* Kontak & Lainnya */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Kontak & Lainnya</div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">NPWP *</label>
              <input {...requiredProps('npwp')} value={form.npwp} onChange={e => set('npwp', e.target.value)} required />
              <MissingHint field="npwp" />
            </div>
            <div className="form-group">
              <label className="form-label">No. HP *</label>
              <input {...requiredProps('phone')} type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} required />
              <MissingHint field="phone" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Alamat *</label>
            <input {...requiredProps('address')} value={form.address} onChange={e => set('address', e.target.value)} required />
            <MissingHint field="address" />
          </div>
          <div className="form-group">
            <label className="form-label">Bio *</label>
            <textarea className={`form-textarea${isMissing('bio') ? ' field-error' : ''}`} value={form.bio} onChange={e => set('bio', e.target.value)} required aria-invalid={isMissing('bio')} />
            <MissingHint field="bio" />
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