import React,{useEffect,useState}from'react';
import { createPortal } from 'react-dom';
import{instrumentAPI,periodAPI}from'../../services/api';

export default function AdminInstrumentsPage(){
  const[instruments,setInstruments]=useState([]);
  const[periods,setPeriods]=useState([]);
  const activePeriods=periods.filter(p=>p.is_active);
  const hasActivePeriod=activePeriods.length>0;
  const[filter,setFilter]=useState({period_id:'',phase:''});
  const[modal,setModal]=useState(null);
  const[form,setForm]=useState({period_id:'',phase:'OJC',title:'',description:'',max_score:90});
  const[editId,setEditId]=useState(null);
  const[selIns,setSelIns]=useState(null);
  const[aForm,setAForm]=useState({aspect_name:'',score_3:'Baik',score_2:'Cukup',score_1:'Kurang',order_no:1});
  const[msg,setMsg]=useState('');

  const load=()=>{const p={};if(filter.period_id)p.period_id=filter.period_id;if(filter.phase)p.phase=filter.phase;instrumentAPI.getAll(p).then(r=>setInstruments(r.data));};
  useEffect(()=>{load();},[filter]);
  useEffect(()=>{periodAPI.getAll().then(r=>setPeriods(r.data));},[]);

  const openForm=(ins=null)=>{
    setForm(ins?{period_id:ins.period_id,phase:ins.phase,title:ins.title,description:ins.description||'',max_score:ins.max_score}:{period_id:'',phase:'OJC',title:'',description:'',max_score:90});
    setEditId(ins?.id||null);setModal('form');setMsg('');
  };
  const saveIns=async e=>{
    e.preventDefault();
    try{editId?await instrumentAPI.update(editId,form):await instrumentAPI.create(form);setModal(null);load();}
    catch(e){setMsg(e.response?.data?.message||'Gagal');}
  };
  const removeIns=async id=>{if(!confirm('Hapus instrumen ini beserta semua aspeknya?'))return;await instrumentAPI.remove(id);load();};

  const openAspects=async ins=>{const r=await instrumentAPI.getOne(ins.id);setSelIns(r.data);setAForm({aspect_name:'',score_3:'Baik',score_2:'Cukup',score_1:'Kurang',order_no:(r.data.aspects?.length||0)+1});setModal('aspects');setMsg('');};
  const addAspect=async e=>{
    e.preventDefault();
    try{await instrumentAPI.addAspect(selIns.id,aForm);const r=await instrumentAPI.getOne(selIns.id);setSelIns(r.data);setAForm(f=>({...f,aspect_name:'',order_no:f.order_no+1}));}
    catch(e){setMsg(e.response?.data?.message||'Gagal menambah aspek');}
  };
  const removeAspect=async aid=>{await instrumentAPI.removeAspect(selIns.id,aid);const r=await instrumentAPI.getOne(selIns.id);setSelIns(r.data);};

  return(
    <div>
      <div className="ph">
        <div><h1>Instrumen Penilaian</h1><p>Kelola instrumen dan aspek penilaian untuk OJC dan ISC2</p></div>
        <button className="btn btn-primary" onClick={()=>openForm()} disabled={!hasActivePeriod}>+ Buat Instrumen</button>
      </div>
      {!hasActivePeriod&&<div className="alert alert-info" style={{marginBottom:'1rem'}}>Aktifkan periode di Manajemen Periode terlebih dahulu untuk membuat instrumen.</div>}
      <div className="alert alert-info" style={{marginBottom:'1.25rem'}}>
        📊 Instrumen penilaian terdiri dari beberapa <strong>aspek</strong> (seperti 30 aspek di contoh Excel). Narasumber akan memberi skor 1, 2, atau 3 untuk setiap aspek.
      </div>
      <div style={{display:'flex',gap:'.75rem',marginBottom:'1.25rem'}}>
        <select className="form-select" style={{width:'auto'}} value={filter.period_id} onChange={e=>setFilter(f=>({...f,period_id:e.target.value}))}>
          <option value="">Semua Periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        {['','OJC','ISC2'].map(p=><button key={p} className={`btn btn-sm ${filter.phase===p?'btn-primary':'btn-outline'}`} onClick={()=>setFilter(f=>({...f,phase:p}))}>{p||'Semua'}</button>)}
      </div>
      <div className="card">
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Judul Instrumen</th><th>Fase</th><th>Periode</th><th>Jumlah Aspek</th><th>Skor Maks</th><th>Aksi</th></tr></thead>
            <tbody>
              {instruments.map(ins=>(
                <tr key={ins.id}>
                  <td style={{fontWeight:600}}>{ins.title}</td>
                  <td><span className={`badge badge-${ins.phase}`}>{ins.phase}</span></td>
                  <td style={{fontSize:'.82rem'}}>{ins.period_label}</td>
                  <td style={{fontWeight:700,color:'var(--primary)'}}>{ins.aspect_count}</td>
                  <td>{ins.max_score}</td>
                  <td style={{display:'flex',gap:'.4rem'}}>
                    <button className="btn btn-sm" style={{background:'#ede9fe',color:'#5b21b6'}} onClick={()=>openAspects(ins)}>📋 Aspek ({ins.aspect_count})</button>
                    <button className="btn btn-outline btn-sm" onClick={()=>openForm(ins)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={()=>removeIns(ins.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
              {instruments.length===0&&<tr><td colSpan={6} className="empty">Belum ada instrumen</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Instrumen */}
      {modal==='form'&&createPortal(<div className="modal-overlay" onClick={()=>setModal(null)}>
        <div className="modal" onClick={e=>e.stopPropagation()}>
          <div className="modal-hd"><span className="modal-title">{editId?'Edit':'Buat'} Instrumen</span><button className="modal-close" onClick={()=>setModal(null)}>×</button></div>
          {msg&&<div className="alert alert-error">{msg}</div>}
          <form onSubmit={saveIns}>
            <div className="form-group"><label className="form-label">Judul Instrumen</label><input className="form-input" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required placeholder="Instrumen Penilaian RPS dan Instrumen"/></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Fase</label>
                <select className="form-select" value={form.phase} onChange={e=>setForm({...form,phase:e.target.value})}>
                  <option value="OJC">OJC</option><option value="ISC2">ISC2</option>
                </select>
              </div>
              <div className="form-group"><label className="form-label">Periode</label>
                <select className="form-select" value={form.period_id} onChange={e=>setForm({...form,period_id:e.target.value})} required>
                  <option value="">— Pilih —</option>{activePeriods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group"><label className="form-label">Skor Maksimal</label><input className="form-input" type="number" value={form.max_score} onChange={e=>setForm({...form,max_score:e.target.value})} required/></div>
            <div className="form-group"><label className="form-label">Deskripsi</label><textarea className="form-textarea" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div>
            <div style={{display:'flex',gap:'1rem'}}><button className="btn btn-primary">Simpan</button><button type="button" className="btn btn-ghost" onClick={()=>setModal(null)}>Batal</button></div>
          </form>
        </div>
      </div>,document.body)}

      {/* Modal Aspek */}
      {modal==='aspects'&&selIns&&createPortal(<div className="modal-overlay" onClick={()=>setModal(null)}>
        <div className="modal" style={{maxWidth:700}} onClick={e=>e.stopPropagation()}>
          <div className="modal-hd">
            <span className="modal-title">Aspek Penilaian — {selIns.title}</span>
            <button className="modal-close" onClick={()=>setModal(null)}>×</button>
          </div>
          <p style={{fontSize:'.82rem',color:'var(--muted)',marginBottom:'1rem'}}>
            Skor maks: <strong>{selIns.max_score}</strong> · Total aspek: <strong>{selIns.aspects?.length}</strong>
          </p>

          {/* List aspek */}
          <div style={{maxHeight:300,overflowY:'auto',marginBottom:'1.25rem',border:'1px solid var(--border)',borderRadius:'var(--radius)'}}>
            <table style={{margin:0}}>
              <thead><tr><th>#</th><th>Nama Aspek</th><th>Skor 3</th><th>Skor 2</th><th>Skor 1</th><th></th></tr></thead>
              <tbody>
                {selIns.aspects?.map(a=>(
                  <tr key={a.id}>
                    <td style={{width:40,color:'var(--muted)'}}>{a.order_no}</td>
                    <td style={{maxWidth:250,fontSize:'.82rem'}}>{a.aspect_name}</td>
                    <td style={{fontSize:'.78rem',color:'var(--success)'}}>{a.score_3}</td>
                    <td style={{fontSize:'.78rem',color:'var(--warning)'}}>{a.score_2}</td>
                    <td style={{fontSize:'.78rem',color:'var(--danger)'}}>{a.score_1}</td>
                    <td><button className="btn btn-danger btn-sm" onClick={()=>removeAspect(a.id)}>✕</button></td>
                  </tr>
                ))}
                {!selIns.aspects?.length&&<tr><td colSpan={6} className="empty">Belum ada aspek</td></tr>}
              </tbody>
            </table>
          </div>

          {/* Form tambah aspek */}
          <div style={{borderTop:'1px solid var(--border)',paddingTop:'1rem'}}>
            <p style={{fontWeight:600,marginBottom:'.75rem',fontSize:'.9rem'}}>Tambah Aspek #{aForm.order_no}</p>
            {msg&&<div className="alert alert-error">{msg}</div>}
            <form onSubmit={addAspect}>
              <div className="form-group">
                <label className="form-label">Nama Aspek Penilaian</label>
                <textarea className="form-textarea" style={{minHeight:60}} value={aForm.aspect_name} onChange={e=>setAForm({...aForm,aspect_name:e.target.value})} required placeholder="Contoh: Kelengkapan Unsur RPS"/>
              </div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Deskripsi Skor 3 (Baik)</label><input className="form-input" value={aForm.score_3} onChange={e=>setAForm({...aForm,score_3:e.target.value})}/></div>
                <div className="form-group"><label className="form-label">Deskripsi Skor 2 (Cukup)</label><input className="form-input" value={aForm.score_2} onChange={e=>setAForm({...aForm,score_2:e.target.value})}/></div>
              </div>
              <div className="form-group"><label className="form-label">Deskripsi Skor 1 (Kurang)</label><input className="form-input" value={aForm.score_1} onChange={e=>setAForm({...aForm,score_1:e.target.value})}/></div>
              <button className="btn btn-primary">+ Tambah Aspek</button>
            </form>
          </div>
        </div>
      </div>,document.body)}
    </div>
  );
}
