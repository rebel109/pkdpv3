import React,{useEffect,useMemo,useState} from 'react';
import { paymentsAPI, buildFileUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function PaymentVerificationPage(){
  const { refreshUser } = useAuth();
  const [loading,setLoading]=useState(true);
  const [submitting,setSubmitting]=useState(false);
  const [status,setStatus]=useState('unpaid');
  const [data,setData]=useState(null);
  const [form,setForm]=useState({amount:'',note:'',file:null});
  const [msg,setMsg]=useState('');

  const load=()=>{
    setLoading(true);
    paymentsAPI.myStatus()
      .then(r=>{
        setData(r.data);
        setStatus(r.data?.payment_status||'unpaid');
      })
      .catch(e=>setMsg(e.response?.data?.message||'Gagal memuat status pembayaran'))
      .finally(()=>setLoading(false));
  };

  useEffect(()=>{load();},[]);

  const statusLabel = useMemo(()=>({
    unpaid:'Belum Bayar',
    pending:'Menunggu Verifikasi Admin',
    verified:'Terverifikasi',
    rejected:'Ditolak'
  }[status]||status),[status]);

  const statusClass = useMemo(()=>({
    unpaid:'alert-warning',
    pending:'alert-info',
    verified:'alert-success',
    rejected:'alert-error'
  }[status]||'alert-info'),[status]);

  const handleProofFileChange=(e)=>{
    const file=e.target.files?.[0]||null;
    if(!file){
      setForm(f=>({...f,file:null}));
      return;
    }
    const maxSize=2*1024*1024;
    if(file.size>maxSize){
      e.target.value='';
      alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
      setForm(f=>({...f,file:null}));
      return;
    }
    setForm(f=>({...f,file}));
  };

  const submit=async(e)=>{
    e.preventDefault();
    setMsg('');
    if(!form.file){setMsg('Upload bukti pembayaran wajib diisi');return;}

    const fd = new FormData();
    if(form.amount!==''&&form.amount!==null) fd.append('amount',form.amount);
    if(form.note) fd.append('note',form.note);
    fd.append('proof_file',form.file);

    setSubmitting(true);
    try{
      await paymentsAPI.submit(fd);
      await refreshUser();
      setForm({amount:'',note:'',file:null});
      setMsg('Bukti pembayaran berhasil dikirim. Menunggu verifikasi admin.');
      load();
    }catch(err){
      setMsg(err.response?.data?.message||'Gagal mengirim bukti pembayaran');
    }finally{setSubmitting(false);}
  };

  if(loading) return <div className="spinner"/>;

  return (
    <div style={{maxWidth:760}}>
      <div className="ph">
        <div>
          <h1>Verifikasi Pembayaran PKDP</h1>
          <p>Akses fitur pembelajaran dibuka setelah pembayaran diverifikasi admin.</p>
        </div>
      </div>

      <div className={`alert ${statusClass}`}>
        <strong>Status saat ini:</strong> {statusLabel}
      </div>

      {status==='rejected' && data?.payment_reject_reason && (
        <div className="alert alert-error">
          <strong>Alasan penolakan:</strong> {data.payment_reject_reason}
        </div>
      )}

      {data?.latest_submission && (
        <div className="card" style={{marginBottom:'1rem'}}>
          <div className="card-title">Pengajuan Terakhir</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.75rem',fontSize:'.9rem'}}>
            <div><strong>Status:</strong> {data.latest_submission.status}</div>
            <div><strong>Tanggal:</strong> {new Date(data.latest_submission.created_at).toLocaleString('id-ID')}</div>
            <div><strong>Nominal:</strong> {data.latest_submission.amount!=null?`Rp ${Number(data.latest_submission.amount).toLocaleString('id-ID')}`:'—'}</div>
            <div><strong>Bukti:</strong> <a href={buildFileUrl(data.latest_submission.proof_file)} target="_blank" rel="noreferrer">Lihat</a></div>
          </div>
          {data.latest_submission.note && <p style={{marginTop:'.75rem'}}><strong>Catatan:</strong> {data.latest_submission.note}</p>}
          {data.latest_submission.reject_reason && <p style={{marginTop:'.75rem',color:'var(--danger)'}}><strong>Alasan ditolak:</strong> {data.latest_submission.reject_reason}</p>}
        </div>
      )}

      {(status==='unpaid'||status==='rejected') && (
        <div className="card">
          <div className="card-title">Kirim Bukti Pembayaran</div>
          {msg && <div className={`alert ${msg.includes('berhasil')?'alert-success':'alert-error'}`}>{msg}</div>}
          <form onSubmit={submit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Nominal (opsional)</label>
                <input className="form-input" type="number" min="0" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} placeholder="Contoh: 250000"/>
              </div>
              <div className="form-group">
                <label className="form-label">Bukti Pembayaran *</label>
                <input className="form-input" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={handleProofFileChange} required/>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Catatan (opsional)</label>
              <textarea className="form-textarea" value={form.note} onChange={e=>setForm(f=>({...f,note:e.target.value}))} placeholder="Contoh: transfer via bank BSI"/>
            </div>
            <button className="btn btn-primary" disabled={submitting}>{submitting?'Mengirim...':'Kirim Verifikasi'}</button>
          </form>
        </div>
      )}

      {status==='pending' && (
        <div className="card">
          <p style={{color:'var(--muted)'}}>Pengajuan sedang ditinjau admin. Silakan tunggu sampai status berubah menjadi terverifikasi.</p>
        </div>
      )}

      {status==='verified' && (
        <div className="card">
          <p style={{color:'var(--success)',fontWeight:600}}>Pembayaran sudah terverifikasi. Silakan lanjutkan melengkapi profil Anda.</p>
        </div>
      )}
    </div>
  );
}
