import React,{useEffect,useState}from'react';
import { createPortal } from 'react-dom';
import{periodAPI}from'../../services/api';

export default function AdminPeriodsPage(){
  const[periods,setPeriods]=useState([]);
  const[statusFilter,setStatusFilter]=useState('all');
  const[modal,setModal]=useState(false);
  const[form,setForm]=useState({year:'',label:''});
  const[editId,setEditId]=useState(null);
  const[msg,setMsg]=useState('');

  const load=()=>periodAPI.getAll().then(r=>setPeriods(r.data));
  useEffect(()=>{load();},[]);

  const visiblePeriods=statusFilter==='all'
    ? periods
    : periods.filter(p=>statusFilter==='active'?p.is_active:!p.is_active);

  const open=(p=null)=>{setForm(p?{year:p.year,label:p.label}:{year:new Date().getFullYear()+1,label:''});setEditId(p?.id||null);setModal(true);setMsg('');};
  const save=async e=>{
    e.preventDefault();
    try{editId?await periodAPI.update(editId,form):await periodAPI.create(form);setModal(false);load();}
    catch(e){setMsg(e.response?.data?.message||'Gagal menyimpan');}
  };
  const activate=async id=>{await periodAPI.setActive(id);load();};
  const deactivateAll=async()=>{if(!confirm('Nonaktifkan SEMUA periode? Dosen dan Narasumber tidak akan bisa login/daftar.'))return;try{await periodAPI.deactivateAll();load();}catch(e){alert(e.response?.data?.message||'Gagal menonaktifkan periode');}};
  const remove=async id=>{if(!confirm('Hapus periode ini?'))return;await periodAPI.remove(id);load();};

  return(
    <div>
      <div className="ph"><div><h1>Manajemen Periode</h1><p>Kelola tahun angkatan/periode program PKDP</p></div>
        <div style={{display:'flex',gap:'.5rem'}}>
          <button className="btn btn-danger" onClick={deactivateAll}>⛔ Nonaktifkan Semua</button>
          <button className="btn btn-primary" onClick={()=>open()}>+ Tambah Periode</button>
        </div>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end',marginBottom:'.75rem'}}>
        <select className="form-select" style={{width:'auto'}} value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
          <option value="active">Periode Aktif</option>
          <option value="inactive">Periode Nonaktif</option>
          <option value="all">Semua Periode</option>
        </select>
      </div>
      <div className="card">
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Tahun</th><th>Label</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {visiblePeriods.map(p=>(
                <tr key={p.id}>
                  <td style={{fontWeight:700}}>{p.year}</td>
                  <td>{p.label}</td>
                  <td>{p.is_active?<span className="badge badge-active">Aktif</span>:<span className="badge badge-not_submitted">Tidak Aktif</span>}</td>
                  <td style={{display:'flex',gap:'.4rem'}}>
                    {!p.is_active&&<button className="btn btn-success btn-sm" onClick={()=>activate(p.id)}>Aktifkan</button>}
                    <button className="btn btn-outline btn-sm" onClick={()=>open(p)}>Edit</button>
                    {!p.is_active&&<button className="btn btn-danger btn-sm" onClick={()=>remove(p.id)}>Hapus</button>}
                  </td>
                </tr>
              ))}
              {visiblePeriods.length===0&&<tr><td colSpan={4} className="empty">Tidak ada data periode pada filter ini</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {modal&&createPortal(
        <div className="modal-overlay" onClick={()=>setModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-hd"><span className="modal-title">{editId?'Edit':'Tambah'} Periode</span><button className="modal-close" onClick={()=>setModal(false)}>×</button></div>
            {msg&&<div className="alert alert-error">{msg}</div>}
            <form onSubmit={save}>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Tahun</label><input className="form-input" type="number" value={form.year} onChange={e=>setForm({...form,year:e.target.value})} required/></div>
                <div className="form-group"><label className="form-label">Label</label><input className="form-input" value={form.label} onChange={e=>setForm({...form,label:e.target.value})} placeholder="Angkatan 2025" required/></div>
              </div>
              <div style={{display:'flex',gap:'1rem'}}><button className="btn btn-primary">Simpan</button><button type="button" className="btn btn-ghost" onClick={()=>setModal(false)}>Batal</button></div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
