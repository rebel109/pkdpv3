import React,{useEffect,useMemo,useState} from 'react';
import { dosenVerificationAPI, buildFileUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function DosenVerificationPage(){
  const { refreshUser } = useAuth();
  const [loading,setLoading]=useState(true);
  const [submitting,setSubmitting]=useState(false);
  const [status,setStatus]=useState('unverified');
  const [data,setData]=useState(null);
  const [msg,setMsg]=useState('');
  const [form,setForm]=useState({employee_status:'',tmt_sk_dosen:'',functional_title:'',sk_file:null,functional_title_file:null,sk_file_url:'',functional_title_file_url:''});

  const load=()=>{
    setLoading(true);
    dosenVerificationAPI.myStatus()
      .then(r=>{
        const next=r.data||{};
        const submission=next.submission||{};
        setData(next);
        setStatus(next.dosen_verification_status||'unverified');
        setForm(f=>({
          ...f,
          employee_status:submission.employee_status||'',
          tmt_sk_dosen:submission.tmt_sk_dosen?String(submission.tmt_sk_dosen).slice(0,10):'',
          functional_title:submission.functional_title||'',
          sk_file:null,
          functional_title_file:null,
          sk_file_url:submission.sk_file||'',
          functional_title_file_url:submission.functional_title_file||''
        }));
      })
      .catch(e=>setMsg(e.response?.data?.message||'Gagal memuat status verifikasi dosen'))
      .finally(()=>setLoading(false));
  };

  useEffect(()=>{load();},[]);

  const statusLabel=useMemo(()=>({
    unverified:'Belum Ajukan',
    pending:'Menunggu Verifikasi Admin',
    verified:'Terverifikasi',
    rejected:'Perlu Revisi'
  }[status]||status),[status]);

  const statusClass=useMemo(()=>({
    unverified:'alert-warning',
    pending:'alert-info',
    verified:'alert-success',
    rejected:'alert-error'
  }[status]||'alert-info'),[status]);

  const fileLabel=(url,file,fallback)=>file?.name||url?.split('/').pop()||fallback;

  const handleFile=(field,e)=>{
    const input=e.target;
    const file=input.files?.[0]||null;
    if(!file) return setForm(f=>({...f,[field]:null}));
    const maxSize=2*1024*1024;
    if(file.size>maxSize){
      input.value='';
      alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
      setForm(f=>({...f,[field]:null}));
      return;
    }
    setForm(f=>({...f,[field]:file}));
  };

  const submit=async(e)=>{
    e.preventDefault();
    setMsg('');
    const fd=new FormData();
    fd.append('employee_status',form.employee_status);
    fd.append('tmt_sk_dosen',form.tmt_sk_dosen);
    fd.append('functional_title',form.functional_title);
    if(form.sk_file) fd.append('sk_file',form.sk_file);
    else if(form.sk_file_url) fd.append('sk_file',form.sk_file_url);
    if(form.functional_title_file) fd.append('functional_title_file',form.functional_title_file);
    else if(form.functional_title_file_url) fd.append('functional_title_file',form.functional_title_file_url);

    setSubmitting(true);
    try{
      await dosenVerificationAPI.submit(fd);
      await refreshUser();
      setMsg('Verifikasi dosen tahap 1 berhasil dikirim. Menunggu verifikasi admin.');
      load();
    }catch(err){
      setMsg(err.response?.data?.message||'Gagal mengirim verifikasi dosen tahap 1');
    }finally{setSubmitting(false);}
  };

  if(loading) return <div className="spinner"/>;

  return (
    <div style={{maxWidth:760}}>
      <div className="ph">
        <div>
          <h1>Verifikasi Dosen Tahap 1</h1>
          <p>Lengkapi dokumen kepegawaian sebelum melanjutkan ke verifikasi pembayaran.</p>
        </div>
      </div>

      <div className={`alert ${statusClass}`}>
        <strong>Status saat ini:</strong> {statusLabel}
      </div>

      {status==='rejected' && data?.dosen_verification_reject_reason && (
        <div className="alert alert-error">
          <strong>Alasan penolakan:</strong> {data.dosen_verification_reject_reason}
        </div>
      )}

      {status==='verified' && (
        <div className="card" style={{marginBottom:'1rem'}}>
          <p style={{color:'var(--success)',fontWeight:600}}>Verifikasi dosen tahap 1 sudah disetujui. Silakan lanjut ke verifikasi pembayaran.</p>
        </div>
      )}

      {status==='pending' && (
        <div className="card">
          <div className="card-title">Verifikasi Tahap 1 Sedang Diproses</div>
          <p style={{color:'var(--muted)',marginBottom:'.75rem'}}>Data verifikasi dosen tahap 1 Anda sudah dikirim dan sedang diperiksa admin.</p>
          <p style={{color:'var(--muted)',margin:0}}>Silakan tunggu sampai status berubah. Jika ada kekurangan, admin akan mengembalikan status menjadi perlu revisi.</p>
        </div>
      )}

      {(status==='unverified'||status==='rejected') && (
        <div className="card">
          <div className="card-title">Data Verifikasi Tahap 1</div>
          {msg && <div className={`alert ${msg.includes('berhasil')?'alert-success':'alert-error'}`}>{msg}</div>}
          {status==='rejected' && <div className="alert alert-info">Silakan revisi data atau dokumen yang diminta admin, lalu kirim ulang verifikasi tahap 1.</div>}
          <form onSubmit={submit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Status Pegawai *</label>
                <select className="form-select" value={form.employee_status} onChange={e=>setForm(f=>({...f,employee_status:e.target.value}))} required>
                  <option value="">Pilih</option>
                  <option value="PNS">PNS</option>
                  <option value="PPPK">PPPK</option>
                  <option value="NON_PNS">Non PNS</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">TMT SK Dosen *</label>
                <input className="form-input" type="date" value={form.tmt_sk_dosen} onChange={e=>setForm(f=>({...f,tmt_sk_dosen:e.target.value}))} required/>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Upload SK Dosen *</label>
              <input className="form-input" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={e=>handleFile('sk_file',e)} />
              {(form.sk_file||form.sk_file_url) && <div style={{marginTop:'.5rem',fontSize:'.85rem'}}>File aktif: {fileLabel(form.sk_file_url,form.sk_file,'SK Dosen')}</div>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Jabatan Fungsional *</label>
                <select className="form-select" value={form.functional_title} onChange={e=>setForm(f=>({...f,functional_title:e.target.value}))} required>
                  <option value="">Pilih</option>
                  <option value="ASISTEN_AHLI">Asisten Ahli</option>
                  <option value="LEKTOR">Lektor</option>
                  <option value="LEKTOR_KEPALA">Lektor Kepala</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Upload SK Jabatan Fungsional *</label>
                <input className="form-input" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={e=>handleFile('functional_title_file',e)} />
                {(form.functional_title_file||form.functional_title_file_url) && <div style={{marginTop:'.5rem',fontSize:'.85rem'}}>File aktif: {fileLabel(form.functional_title_file_url,form.functional_title_file,'SK Jabatan Fungsional')}</div>}
              </div>
            </div>

            <button className="btn btn-primary" disabled={submitting}>{submitting?'Mengirim...':status==='rejected'?'Kirim Ulang Verifikasi Tahap 1':'Kirim Verifikasi Tahap 1'}</button>
          </form>
        </div>
      )}

      {status==='verified' && data?.submission && (
        <div className="card">
          <div className="card-title">Data Verifikasi Tahap 1</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.75rem',fontSize:'.9rem'}}>
            <div><strong>Status Pegawai:</strong> {form.employee_status||'—'}</div>
            <div><strong>TMT SK Dosen:</strong> {form.tmt_sk_dosen?new Date(form.tmt_sk_dosen).toLocaleDateString('id-ID'):'—'}</div>
            <div><strong>Jabatan Fungsional:</strong> {form.functional_title==='ASISTEN_AHLI'?'Asisten Ahli':form.functional_title==='LEKTOR'?'Lektor':form.functional_title==='LEKTOR_KEPALA'?'Lektor Kepala':'—'}</div>
            <div><strong>SK Dosen:</strong> {form.sk_file_url?<a href={buildFileUrl(form.sk_file_url)} target="_blank" rel="noreferrer">Lihat</a>:'—'}</div>
            <div><strong>SK Jabatan Fungsional:</strong> {form.functional_title_file_url?<a href={buildFileUrl(form.functional_title_file_url)} target="_blank" rel="noreferrer">Lihat</a>:'—'}</div>
          </div>
        </div>
      )}
    </div>
  );
}
