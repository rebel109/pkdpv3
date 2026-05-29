import React,{useEffect,useState} from 'react';
import { createPortal } from 'react-dom';
import { paymentsAPI, buildFileUrl } from '../../services/api';

export default function AdminPaymentVerificationsPage(){
  const [status,setStatus]=useState('pending');
  const [rows,setRows]=useState([]);
  const [loading,setLoading]=useState(true);
  const [msg,setMsg]=useState('');
  const [reviewingId,setReviewingId]=useState(null);
  const [preview,setPreview]=useState(null);

  const load=()=>{
    setLoading(true);
    paymentsAPI.adminList(status)
      .then(r=>setRows(r.data||[]))
      .catch(e=>setMsg(e.response?.data?.message||'Gagal memuat data verifikasi'))
      .finally(()=>setLoading(false));
  };

  useEffect(()=>{load();},[status]);

  const verify=async(id)=>{
    setMsg('');
    setReviewingId(id);
    try{
      await paymentsAPI.adminVerify(id);
      setMsg('Pembayaran berhasil diverifikasi dan masuk ke Riwayat Verified');
      load();
    }catch(e){setMsg(e.response?.data?.message||'Gagal memverifikasi');}
    finally{setReviewingId(null);}
  };

  const reject=async(id)=>{
    const reason = prompt('Masukkan alasan penolakan pembayaran:');
    if(!reason||!reason.trim()) return;
    setMsg('');
    setReviewingId(id);
    try{
      await paymentsAPI.adminReject(id,reason.trim());
      setMsg('Pembayaran ditolak dan masuk ke Riwayat Rejected');
      load();
    }catch(e){setMsg(e.response?.data?.message||'Gagal menolak pembayaran');}
    finally{setReviewingId(null);}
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
          <h1>Verifikasi Tahap 2</h1>
          <p>Review bukti pembayaran peserta PKDP.</p>
        </div>
      </div>

      {msg && <div className={`alert ${msg.includes('berhasil')?'alert-success':'alert-info'}`}>{msg}</div>}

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
                  <th>Peserta</th>
                  <th>Periode</th>
                  <th>Nominal</th>
                  <th>Bukti</th>
                  <th>Catatan</th>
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
                    <td>{r.amount!=null?`Rp ${Number(r.amount).toLocaleString('id-ID')}`:'—'}</td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={()=>openPreview(r.proof_file)}>
                        Lihat Bukti
                      </button>
                    </td>
                    <td>{r.note||'—'}</td>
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
                {!rows.length && <tr><td colSpan={8} className="empty">Tidak ada data</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {preview && createPortal(
        <div className="modal-overlay" onClick={closePreview}>
          <div className="modal admin-modal-lg" onClick={e=>e.stopPropagation()}>
            <div className="modal-hd">
              <span className="modal-title">Preview Bukti Pembayaran</span>
              <button className="modal-close" onClick={closePreview}>×</button>
            </div>

            <div className="admin-preview-box">
              {preview.isPdf ? (
                <iframe title="Preview Bukti PDF" src={preview.url} style={{width:'100%',height:'100%',border:'none'}}/>
              ) : (
                <img src={preview.url} alt="Bukti Pembayaran" style={{width:'100%',height:'100%',objectFit:'contain',background:'#f8fafc'}}/>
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
