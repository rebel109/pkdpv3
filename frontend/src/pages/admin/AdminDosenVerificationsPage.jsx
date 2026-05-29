import React,{useEffect,useState} from 'react';
import { createPortal } from 'react-dom';
import { dosenVerificationAPI, buildFileUrl } from '../../services/api';

export default function AdminDosenVerificationsPage(){
  const [status,setStatus]=useState('pending');
  const [rows,setRows]=useState([]);
  const [loading,setLoading]=useState(true);
  const [msg,setMsg]=useState('');
  const [reviewingId,setReviewingId]=useState(null);
  const [preview,setPreview]=useState(null);
  const [deleteTarget,setDeleteTarget]=useState(null);

  const load=()=>{
    setLoading(true);
    dosenVerificationAPI.adminList(status)
      .then(r=>setRows(r.data||[]))
      .catch(e=>setMsg(e.response?.data?.message||'Gagal memuat data verifikasi dosen'))
      .finally(()=>setLoading(false));
  };

  useEffect(()=>{load();},[status]);

  const verify=async(id)=>{
    setMsg('');
    setReviewingId(id);
    try{
      await dosenVerificationAPI.adminVerify(id);
      setMsg('Verifikasi dosen tahap 1 berhasil disetujui dan masuk ke Riwayat Verified');
      load();
    }catch(e){setMsg(e.response?.data?.message||'Gagal memverifikasi');}
    finally{setReviewingId(null);}
  };

  const reject=async(id)=>{
    const reason = prompt('Masukkan catatan revisi verifikasi dosen:');
    if(!reason||!reason.trim()) return;
    setMsg('');
    setReviewingId(id);
    try{
      await dosenVerificationAPI.adminReject(id,reason.trim());
      setMsg('Verifikasi dosen tahap 1 dikembalikan untuk revisi dan masuk ke Riwayat Revisi');
      load();
    }catch(e){setMsg(e.response?.data?.message||'Gagal mengembalikan verifikasi untuk revisi');}
    finally{setReviewingId(null);}
  };

  const openDeleteModal=(id,name)=>setDeleteTarget({id,name});
  const closeDeleteModal=()=>{ if(reviewingId!==deleteTarget?.id) setDeleteTarget(null); };

  const remove=async()=>{
    if(!deleteTarget) return;
    setMsg('');
    setReviewingId(deleteTarget.id);
    try{
      await dosenVerificationAPI.adminDelete(deleteTarget.id);
      setMsg(`Akun peserta ${deleteTarget.name} berhasil dihapus`);
      setDeleteTarget(null);
      load();
    }catch(e){setMsg(e.response?.data?.message||'Gagal menghapus akun peserta');}
    finally{setReviewingId(null);}
  };

  const openPreview=(filePath,label)=>{
    const lower=(filePath||'').toLowerCase();
    const isPdf=lower.endsWith('.pdf');
    setPreview({url:buildFileUrl(filePath),isPdf,label});
  };

  const closePreview=()=>setPreview(null);

  const employeeStatusLabel=(value)=>({PNS:'PNS',PPPK:'PPPK',NON_PNS:'Non PNS'}[value]||value||'—');
  const functionalTitleLabel=(value)=>({ASISTEN_AHLI:'Asisten Ahli',LEKTOR:'Lektor',LEKTOR_KEPALA:'Lektor Kepala'}[value]||value||'—');
  const masaKerjaLabel=(value)=>{
    if(!value) return '—';
    const start=new Date(value);
    if(Number.isNaN(start.getTime())) return '—';
    const today=new Date();
    if(start>today) return '0 tahun 0 bulan 0 hari';

    let years=today.getFullYear()-start.getFullYear();
    let months=today.getMonth()-start.getMonth();
    let days=today.getDate()-start.getDate();

    if(days<0){
      const prevMonth=new Date(today.getFullYear(),today.getMonth(),0);
      days+=prevMonth.getDate();
      months-=1;
    }

    if(months<0){
      months+=12;
      years-=1;
    }

    return `${years} tahun ${months} bulan ${days} hari`;
  };

  return (
    <div>
      <div className="ph">
        <div>
          <h1>Verifikasi Dosen Tahap 1</h1>
          <p>Review SK dosen, TMT SK dosen, dan SK jabatan fungsional peserta.</p>
        </div>
      </div>

      {msg && <div className={`alert ${msg.includes('berhasil')||msg.includes('disetujui')?'alert-success':'alert-info'}`}>{msg}</div>}

      <div className="card admin-card-section">
        <div className="admin-filter-row">
          <button className={`btn ${status==='pending'?'btn-primary':'btn-outline'}`} onClick={()=>setStatus('pending')}>Pending</button>
          <button className={`btn ${status==='verified'?'btn-primary':'btn-outline'}`} onClick={()=>setStatus('verified')}>Riwayat Verified</button>
          <button className={`btn ${status==='rejected'?'btn-primary':'btn-outline'}`} onClick={()=>setStatus('rejected')}>Riwayat Revisi</button>
          <button className={`btn ${status==='unverified'?'btn-primary':'btn-outline'}`} onClick={()=>setStatus('unverified')}>Belum Ajukan</button>
        </div>
      </div>

      {loading ? <div className="spinner"/> : (
        <div className="card">
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Dosen</th>
                  <th>Periode</th>
                  <th>Status Pegawai</th>
                  <th>TMT SK Dosen</th>
                  <th>Masa Kerja</th>
                  <th>Jabatan Fungsional</th>
                  <th>Dokumen</th>
                  <th>Status</th>
                  <th>Waktu Submit</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r=>{
                  const rowStatus=r.dosen_verification_status||'unverified';
                  const rowStatusLabel=({unverified:'Belum Ajukan',pending:'Pending',verified:'Verified',rejected:'Revisi'}[rowStatus]||rowStatus);
                  const reviewedLabel=r.reviewed_by_name?`oleh ${r.reviewed_by_name}`:'—';
                  return (
                    <tr key={r.id}>
                      <td>
                        <div className="admin-meta-strong">{r.user_name}</div>
                        <div className="admin-meta-sub">{r.user_email}</div>
                      </td>
                      <td>{r.period_label||'—'}</td>
                      <td>{employeeStatusLabel(r.employee_status)}</td>
                      <td>{r.tmt_sk_dosen?new Date(r.tmt_sk_dosen).toLocaleDateString('id-ID'):'—'}</td>
                      <td>{masaKerjaLabel(r.tmt_sk_dosen)}</td>
                      <td>{functionalTitleLabel(r.functional_title)}</td>
                      <td>
                        <div className="admin-action-group" style={{flexWrap:'wrap'}}>
                          <button className="btn btn-outline btn-sm" disabled={!r.sk_file} onClick={()=>openPreview(r.sk_file,'SK Dosen')}>SK Dosen</button>
                          <button className="btn btn-outline btn-sm" disabled={!r.functional_title_file} onClick={()=>openPreview(r.functional_title_file,'SK Jabatan Fungsional')}>SK Jabfung</button>
                        </div>
                      </td>
                      <td>
                        <div>{rowStatusLabel}</div>
                        {rowStatus==='rejected' && r.dosen_verification_reject_reason && <div className="admin-meta-sub">{r.dosen_verification_reject_reason}</div>}
                      </td>
                      <td>{r.created_at?new Date(r.created_at).toLocaleString('id-ID'):'—'}</td>
                      <td>
                        {rowStatus==='pending' ? (
                          <div className="admin-action-group">
                            <button className="btn btn-success btn-sm" disabled={reviewingId===r.id} onClick={()=>verify(r.id)}>{reviewingId===r.id?'...':'ACC'}</button>
                            <button className="btn btn-warning btn-sm" disabled={reviewingId===r.id} onClick={()=>reject(r.id)}>{reviewingId===r.id?'...':'Revisi'}</button>
                            <button className="btn btn-danger btn-sm" disabled={reviewingId===r.id} onClick={()=>openDeleteModal(r.id,r.user_name)}>{reviewingId===r.id?'...':'Hapus'}</button>
                          </div>
                        ) : rowStatus==='unverified' ? (
                          <span className="admin-meta-sub">Belum ada pengajuan</span>
                        ) : (
                          <div>
                            <div className="admin-meta-strong">{r.dosen_verification_verified_at?new Date(r.dosen_verification_verified_at).toLocaleString('id-ID'):'—'}</div>
                            <div className="admin-meta-sub">{reviewedLabel}</div>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {!rows.length && <tr><td colSpan={10} className="empty">Tidak ada data</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {preview && createPortal(
        <div className="modal-overlay" onClick={closePreview}>
          <div className="modal admin-modal-lg" onClick={e=>e.stopPropagation()}>
            <div className="modal-hd">
              <span className="modal-title">Preview {preview.label}</span>
              <button className="modal-close" onClick={closePreview}>×</button>
            </div>

            <div className="admin-preview-box">
              {preview.isPdf ? (
                <iframe title={`Preview ${preview.label}`} src={preview.url} style={{width:'100%',height:'100%',border:'none'}}/>
              ) : (
                <img src={preview.url} alt={preview.label} style={{width:'100%',height:'100%',objectFit:'contain',background:'#f8fafc'}}/>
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

      {deleteTarget && createPortal(
        <div className="modal-overlay" onClick={closeDeleteModal}>
          <div className="modal" onClick={e=>e.stopPropagation()} style={{maxWidth:520}}>
            <div className="modal-hd">
              <span className="modal-title">Konfirmasi Hapus Peserta</span>
              <button className="modal-close" onClick={closeDeleteModal}>×</button>
            </div>

            <div style={{padding:'1.1rem 1.2rem 0'}}>
              <div className="alert alert-error" style={{marginBottom:'1rem'}}>
                <strong>Peringatan:</strong> tindakan ini akan menghapus akun peserta dan seluruh data terkait secara permanen.
              </div>
              <p style={{margin:'0 0 .75rem'}}>Anda akan menghapus peserta <strong>{deleteTarget.name}</strong>.</p>
              <p style={{margin:0,color:'var(--muted)'}}>Data yang sudah terhapus tidak bisa dikembalikan lagi. Pastikan tindakan ini memang final.</p>
            </div>

            <div className="admin-preview-actions">
              <button className="btn btn-outline" onClick={closeDeleteModal} disabled={reviewingId===deleteTarget.id}>Batal</button>
              <button className="btn btn-danger" onClick={remove} disabled={reviewingId===deleteTarget.id}>{reviewingId===deleteTarget.id?'Menghapus...':'Ya, Hapus Permanen'}</button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}
