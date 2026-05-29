import React,{useEffect,useState} from 'react';
import { createPortal } from 'react-dom';
import { narasumberAPI, buildFileUrl } from '../../services/api';

export default function AdminNarasumberVerificationsPage(){
  const [status,setStatus]=useState('pending');
  const [rows,setRows]=useState([]);
  const [loading,setLoading]=useState(true);
  const [msg,setMsg]=useState('');
  const [reviewingId,setReviewingId]=useState(null);
  const [preview,setPreview]=useState(null);
  const [templateFile,setTemplateFile]=useState(null);
  const [savingTemplate,setSavingTemplate]=useState(false);

  const load=()=>{
    setLoading(true);
    narasumberAPI.adminList(status)
      .then(r=>setRows(r.data||[]))
      .catch(e=>setMsg(e.response?.data?.message||'Gagal memuat data verifikasi narasumber'))
      .finally(()=>setLoading(false));
  };

  useEffect(()=>{load();},[status]);

  const verify=async(id)=>{
    setMsg('');
    setReviewingId(id);
    try{
      await narasumberAPI.adminVerify(id);
      setMsg('Pengajuan narasumber berhasil diverifikasi dan masuk ke Riwayat Verified');
      load();
    }catch(e){setMsg(e.response?.data?.message||'Gagal memverifikasi');}
    finally{setReviewingId(null);}
  };

  const reject=async(id)=>{
    const reason = prompt('Masukkan alasan penolakan pengajuan narasumber:');
    if(!reason||!reason.trim()) return;
    setMsg('');
    setReviewingId(id);
    try{
      await narasumberAPI.adminReject(id,reason.trim());
      setMsg('Pengajuan narasumber ditolak dan masuk ke Riwayat Rejected');
      load();
    }catch(e){setMsg(e.response?.data?.message||'Gagal menolak pengajuan');}
    finally{setReviewingId(null);}
  };

  const handleTemplateFile=e=>{
    const input=e.target;
    const selected=input.files?.[0]||null;
    if(selected&&selected.size>2*1024*1024){
      input.value='';
      setTemplateFile(null);
      setMsg('File terlalu besar. Maks 2MB');
      alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
      return;
    }
    setTemplateFile(selected);
  };

  const saveTemplate=async()=>{
    if(!templateFile) return;
    setSavingTemplate(true);
    setMsg('');
    try{
      const fd=new FormData();
      fd.append('template_file',templateFile);
      await narasumberAPI.adminSetTemplate(fd);
      setTemplateFile(null);
      setMsg('Template surat kesediaan berhasil diperbarui');
    }catch(e){setMsg(e.response?.data?.message||'Gagal memperbarui template');}
    finally{setSavingTemplate(false);}
  };

  const openPreview=(filePath)=>{
    const lower=(filePath||'').toLowerCase();
    const isPdf=lower.endsWith('.pdf');
    setPreview({url:buildFileUrl(filePath),isPdf});
  };

  const closePreview=()=>setPreview(null);

  return (
    <div>
      <div className="ph">
        <div>
          <h1>Verifikasi Narasumber</h1>
          <p>Review surat kesediaan narasumber per periode dan lakukan ACC/Tolak.</p>
        </div>
      </div>

      {msg && <div className={`alert ${msg.includes('berhasil')?'alert-success':'alert-info'}`}>{msg}</div>}

      <div className="card admin-card-section">
        <div className="admin-filter-row" style={{alignItems:'end'}}>
          <div style={{flex:'1 1 320px'}}>
            <label className="form-label">Template Surat Kesediaan (untuk halaman register)</label>
            <input className="form-input" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={handleTemplateFile} />
            <p style={{fontSize:'.72rem',color:'var(--muted)',marginTop:'.3rem'}}>Maksimal 2MB</p>
          </div>
          <button className="btn btn-primary" disabled={!templateFile||savingTemplate} onClick={saveTemplate}>{savingTemplate?'Menyimpan...':'Simpan Template'}</button>
        </div>
      </div>

      <div className="card admin-card-section">
        <div className="admin-filter-row">
          <button className={`btn ${status==='pending'?'btn-primary':'btn-outline'}`} onClick={()=>setStatus('pending')}>Pending</button>
          <button className={`btn ${status==='verified'?'btn-primary':'btn-outline'}`} onClick={()=>setStatus('verified')}>Riwayat Verified</button>
          <button className={`btn ${status==='rejected'?'btn-primary':'btn-outline'}`} onClick={()=>setStatus('rejected')}>Riwayat Rejected</button>
        </div>
      </div>

      {loading ? <div className="spinner"/> : (
        <div className="card">
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Narasumber</th>
                  <th>Periode</th>
                  <th>Surat</th>
                  <th>Status</th>
                  <th>Waktu Submit</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r=>(
                  <tr key={r.id}>
                    <td>
                      <div className="admin-meta-strong">{r.user_name}</div>
                      <div className="admin-meta-sub">{r.user_email}</div>
                    </td>
                    <td>{r.period_label||'—'}</td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={()=>openPreview(r.consent_file)}>
                        Lihat Surat
                      </button>
                    </td>
                    <td>
                      <div>{r.status}</div>
                      {r.reject_reason && <div className="admin-meta-sub">{r.reject_reason}</div>}
                    </td>
                    <td>{new Date(r.created_at).toLocaleString('id-ID')}</td>
                    <td>
                      {status==='pending' ? (
                        <div className="admin-action-group">
                          <button className="btn btn-success btn-sm" disabled={reviewingId===r.id} onClick={()=>verify(r.id)}>{reviewingId===r.id?'...':'ACC'}</button>
                          <button className="btn btn-danger btn-sm" disabled={reviewingId===r.id} onClick={()=>reject(r.id)}>{reviewingId===r.id?'...':'Tolak'}</button>
                        </div>
                      ) : (
                        <div>
                          <div className="admin-meta-strong">{r.reviewed_at?new Date(r.reviewed_at).toLocaleString('id-ID'):'—'}</div>
                          <div className="admin-meta-sub">{r.reviewed_by_name?`oleh ${r.reviewed_by_name}`:'Reviewer tidak tercatat'}</div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={6} className="empty">Tidak ada data</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {preview && createPortal(
        <div className="modal-overlay" onClick={closePreview}>
          <div className="modal admin-modal-lg" onClick={e=>e.stopPropagation()}>
            <div className="modal-hd">
              <span className="modal-title">Preview Surat Kesediaan</span>
              <button className="modal-close" onClick={closePreview}>×</button>
            </div>

            <div className="admin-preview-box">
              {preview.isPdf ? (
                <iframe title="Preview Surat PDF" src={preview.url} style={{width:'100%',height:'100%',border:'none'}}/>
              ) : (
                <img src={preview.url} alt="Surat Kesediaan" style={{width:'100%',height:'100%',objectFit:'contain',background:'#f8fafc'}}/>
              )}
            </div>

            <div className="admin-preview-actions">
              <a className="btn btn-outline" href={preview.url} target="_blank">Buka di Tab Baru</a>
              <button className="btn btn-primary" onClick={closePreview}>Tutup</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
