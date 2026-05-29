import React,{useEffect,useMemo,useState}from'react';
import { certificatesAPI, periodAPI, usersAPI, classesAPI } from '../../services/api';

const downloadBlob=(blob,fileName)=>{
  const url=window.URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;
  link.download=fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

const certificateFileName=(row)=>{
  const baseName=row?.payload_json?.full_name||row?.user_name||row?.certificate_no||`certificate-${row?.id||'file'}`;
  return `${String(baseName).replace(/[^a-zA-Z0-9-_]/g,'_')}.pdf`;
};

const copyText=async text=>{
  await navigator.clipboard.writeText(text);
};

export default function AdminCertificatesPublishedPage(){
  const[list,setList]=useState([]);
  const[periods,setPeriods]=useState([]);
  const[classes,setClasses]=useState([]);
  const[users,setUsers]=useState([]);
  const[msg,setMsg]=useState('');
  const[msgType,setMsgType]=useState('info');
  const[saving,setSaving]=useState(false);
  const[loading,setLoading]=useState(true);
  const[downloadingId,setDownloadingId]=useState(null);
  const[withdrawingId,setWithdrawingId]=useState(null);
  const[removingId,setRemovingId]=useState(null);
  const[dist,setDist]=useState({mode:'BATCH',targetType:'PESERTA',period_id:'',class_id:'',user_id:''});

  const load=()=>Promise.all([
    certificatesAPI.adminList({status:'published'}),
    periodAPI.getAll(),
    usersAPI.getAll()
  ]).then(([l,p,u])=>{
    setList(l.data||[]);
    setPeriods(p.data||[]);
    setUsers(u.data||[]);
  }).finally(()=>setLoading(false));

  useEffect(()=>{load();},[]);

  useEffect(()=>{
    if(!dist.period_id){setClasses([]);return;}
    classesAPI.getAll({period_id:dist.period_id})
      .then(r=>setClasses(r.data||[]))
      .catch(()=>setClasses([]));
  },[dist.period_id]);

  const eligibleUsers=useMemo(
    ()=>users.filter(u=>dist.targetType==='PESERTA'?String(u.role||'').toUpperCase()==='DOSEN':String(u.role||'').toUpperCase()==='NARASUMBER'),
    [users,dist.targetType]
  );

  const handleDownload=async row=>{
    try{
      setDownloadingId(row.id);
      const response=await certificatesAPI.download(row.id);
      downloadBlob(response.data,certificateFileName(row));
    }catch(err){
      setMsgType('info');
      setMsg(err.response?.data?.message||'Gagal mengunduh sertifikat');
    }finally{
      setDownloadingId(null);
    }
  };

  const copyVerifyLink=async row=>{
    try{
      if(!row?.verification_token){
        setMsgType('info');
        setMsg('Token verifikasi tidak tersedia');
        return;
      }
      await copyText(certificatesAPI.verifyUrl(row.verification_token));
      setMsgType('success');
      setMsg(`Link verifikasi ${row.certificate_no} berhasil disalin.`);
    }catch{
      setMsgType('info');
      setMsg('Gagal menyalin link verifikasi');
    }
  };

  const withdrawCertificate=async row=>{
    if(!confirm(`Tarik sertifikat ${row.certificate_no} dari ${row.user_name}?`)) return;
    try{
      setWithdrawingId(row.id);
      setMsg('');
      await certificatesAPI.withdraw(row.id);
      setMsgType('success');
      setMsg(`Sertifikat ${row.certificate_no} berhasil ditarik.`);
      await load();
    }catch(err){
      setMsgType('info');
      setMsg(err.response?.data?.message||'Gagal menarik sertifikat');
    }finally{
      setWithdrawingId(null);
    }
  };

  const removeCertificate=async row=>{
    if(!confirm(`Hapus permanen sertifikat ${row.certificate_no} milik ${row.user_name}?`)) return;
    try{
      setRemovingId(row.id);
      setMsg('');
      await certificatesAPI.remove(row.id);
      setMsgType('success');
      setMsg(`Sertifikat ${row.certificate_no} berhasil dihapus.`);
      await load();
    }catch(err){
      setMsgType('info');
      setMsg(err.response?.data?.message||'Gagal menghapus sertifikat');
    }finally{
      setRemovingId(null);
    }
  };

  const distribute=async()=>{
    setSaving(true);setMsg('');setMsgType('info');
    try{
      const payload={};
      if(dist.mode==='BATCH'){
        if(dist.period_id) payload.period_id=Number(dist.period_id);
        if(dist.class_id) payload.class_id=Number(dist.class_id);
      }else{
        if(!dist.user_id){setMsg('Pilih user untuk distribusi individu');setSaving(false);return;}
        payload.user_ids=[Number(dist.user_id)];
      }
      const response=dist.targetType==='PESERTA'
        ? await certificatesAPI.distributeParticipant(payload)
        : await certificatesAPI.distributeNarasumber(payload);
      const summary=response?.data?.summary||{};
      const totalTarget=Number(summary.total_target||0);
      const totalPublished=Number(summary.published||0);
      const totalCreated=Number(summary.created||0);
      const totalSkipped=Number(summary.skipped||0);
      if(totalPublished===0){
        setMsgType('info');
        setMsg(`Distribusi selesai, tetapi belum ada sertifikat terbit (target ${totalTarget}, dibuat ${totalCreated}, terbit ${totalPublished}, skip ${totalSkipped}). Untuk peserta, hanya yang sudah lulus yang akan terbit.`);
      }else{
        setMsgType('success');
        setMsg(`Distribusi berhasil: target ${totalTarget}, dibuat ${totalCreated}, terbit ${totalPublished}, skip ${totalSkipped}.`);
      }
      await load();
    }catch(err){
      setMsgType('info');
      setMsg(err.response?.data?.message||'Distribusi gagal');
    }finally{setSaving(false);}
  };

  return <div>
    <div className="ph">
      <div>
        <h1>Sertifikat Terbit</h1>
        <p>Distribusikan sertifikat secara batch atau individual lalu unduh hasil terbit.</p>
      </div>
    </div>

    {msg&&<div className={`alert ${msgType==='success'?'alert-success':'alert-info'}`}>{msg}</div>}

    <div className="card admin-card-section">
      <h2 className="card-title">Distribusi Sertifikat</h2>
      <div className="form-row">
        <div className="form-group"><label className="form-label">Jenis</label><select className="form-select" value={dist.targetType} onChange={e=>setDist(v=>({...v,targetType:e.target.value,user_id:''}))}><option value="PESERTA">Peserta (hanya lulus)</option><option value="NARASUMBER">Narasumber</option></select></div>
        <div className="form-group"><label className="form-label">Mode</label><select className="form-select" value={dist.mode} onChange={e=>setDist(v=>({...v,mode:e.target.value}))}><option value="BATCH">Batch</option><option value="INDIVIDUAL">Individual</option></select></div>
      </div>

      {dist.mode==='BATCH'
        ? <div className="form-row">
            <div className="form-group"><label className="form-label">Periode</label><select className="form-select" value={dist.period_id} onChange={e=>setDist(v=>({...v,period_id:e.target.value,class_id:''}))}><option value="">Semua</option>{periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Kelas</label><select className="form-select" value={dist.class_id} onChange={e=>setDist(v=>({...v,class_id:e.target.value}))}><option value="">Semua</option>{classes.map(c=><option key={c.id} value={c.id}>{c.name}{c.phase?` — ${c.phase}`:''}</option>)}</select></div>
          </div>
        : <div className="form-group"><label className="form-label">Pilih User</label><select className="form-select" value={dist.user_id} onChange={e=>setDist(v=>({...v,user_id:e.target.value}))}><option value="">Pilih user</option>{eligibleUsers.map(u=><option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}</select>{!eligibleUsers.length&&<div className="admin-inline-note" style={{marginTop:'.35rem'}}>Tidak ada user untuk tipe ini.</div>}</div>}

      <button className="btn btn-success" disabled={saving} onClick={distribute}>{saving?'Memproses...':'Jalankan Distribusi'}</button>
    </div>

    <div className="card">
      <h2 className="card-title">Daftar Sertifikat Terbit</h2>
      <div className="tbl-wrap">
        <table>
          <thead><tr><th>No Sertifikat</th><th>Penerima</th><th>Tipe</th><th>Status</th><th>Tanggal</th><th>Unduh</th><th>Verifikasi</th><th>Aksi</th></tr></thead>
          <tbody>
            {list.map(r=><tr key={r.id}><td>{r.certificate_no}</td><td><div className="admin-meta-strong">{r.user_name}</div><div className="admin-meta-sub">{r.email}</div></td><td>{r.certificate_type}</td><td>{r.status}</td><td>{r.published_at?new Date(r.published_at).toLocaleString('id-ID'):'-'}</td><td>{r.pdf_file?<button type="button" className="btn btn-outline btn-sm" onClick={()=>handleDownload(r)} disabled={downloadingId===r.id}>{downloadingId===r.id?'Mengunduh...':'Download'}</button>:'-'}</td><td><button type="button" className="btn btn-outline btn-sm" onClick={()=>copyVerifyLink(r)} disabled={!r.verification_token}>Salin Link</button></td><td><div style={{display:'flex',gap:'.45rem',flexWrap:'wrap'}}><button type="button" className="btn btn-warning btn-sm" onClick={()=>withdrawCertificate(r)} disabled={withdrawingId===r.id||removingId===r.id}>{withdrawingId===r.id?'Menarik...':'Tarik Sertifikat'}</button><button type="button" className="btn btn-danger btn-sm" onClick={()=>removeCertificate(r)} disabled={removingId===r.id||withdrawingId===r.id}>{removingId===r.id?'Menghapus...':'Hapus Sertifikat'}</button></div></td></tr>)}
            {!list.length&&!loading&&<tr><td colSpan={8} className="empty">Belum ada data sertifikat</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  </div>;
}
