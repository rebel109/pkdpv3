import React,{useEffect,useMemo,useState}from'react';
import { createPortal } from 'react-dom';
import{materialsAPI,periodAPI,buildFileUrl}from'../../services/api';

const PHASES=[
  {value:'ISC1',label:'ISC1'},
  {value:'OJC',label:'OJC'},
  {value:'ISC2',label:'ISC2'},
  {value:'GENERAL',label:'Umum (bukan materi)'}
];

export default function AdminMaterialsPage(){
  const[materials,setMaterials]=useState([]);
  const[periods,setPeriods]=useState([]);
  const activePeriods=periods.filter(p=>p.is_active);
  const hasActivePeriod=activePeriods.length>0;
  const[filter,setFilter]=useState({period_id:'',phase:''});
  const[modal,setModal]=useState(false);
  const[form,setForm]=useState({period_id:'',title:'',description:'',phase:'ISC1',link_url:''});
  const[file,setFile]=useState(null);
  const[editId,setEditId]=useState(null);
  const[msg,setMsg]=useState('');

  const load=()=>{
    const p={};
    if(filter.period_id)p.period_id=filter.period_id;
    if(filter.phase)p.phase=filter.phase;
    materialsAPI.getAll(p).then(r=>setMaterials(r.data||[]));
  };

  useEffect(()=>{load();},[filter]);
  useEffect(()=>{periodAPI.getAll().then(r=>setPeriods(r.data||[]));},[]);

  const open=(m=null)=>{
    setForm(m?{period_id:m.period_id,title:m.title,description:m.description||'',phase:m.phase,link_url:m.link_url||''}:{period_id:'',title:'',description:'',phase:'ISC1',link_url:''});
    setFile(null);
    setEditId(m?.id||null);
    setModal(true);
    setMsg('');
  };

  const handleFile=e=>{
    const input=e.target;
    const selected=input.files?.[0]||null;
    if(selected&&selected.size>2*1024*1024){
      input.value='';
      setFile(null);
      setMsg('File terlalu besar. Maks 2MB');
      alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
      return;
    }
    setFile(selected);
  };

  const save=async e=>{
    e.preventDefault();
    setMsg('');
    try{
      const fd=new FormData();
      Object.entries(form).forEach(([k,v])=>{if(v!==undefined&&v!==null&&v!=='')fd.append(k,v);});
      if(file)fd.append('file',file);
      if(editId) await materialsAPI.update(editId,fd);
      else await materialsAPI.create(fd);
      setModal(false);
      load();
    }catch(e){setMsg(e.response?.data?.message||'Gagal menyimpan');}
  };

  const remove=async id=>{
    if(!confirm('Hapus materi ini?'))return;
    await materialsAPI.remove(id);
    load();
  };


  const grouped=useMemo(()=>{
    const order=['ISC1','OJC','ISC2','GENERAL'];
    const base={ISC1:[],OJC:[],ISC2:[],GENERAL:[]};
    (materials||[]).forEach(m=>{
      const p=order.includes(m.phase)?m.phase:'GENERAL';
      base[p].push(m);
    });
    return base;
  },[materials]);

  const sectionTitle=phase=>phase==='GENERAL'?'Upload Umum (bukan materi)':`Materi ${phase}`;

  return(
    <div>
      <div className="ph">
        <div><h1>Manajemen Materi</h1><p>Dokumen dikelompokkan per fase dan upload umum</p></div>
        <button className="btn btn-primary" onClick={()=>open()} disabled={!hasActivePeriod}>+ Upload Materi</button>
      </div>
      {!hasActivePeriod&&<div className="alert alert-info" style={{marginBottom:'1rem'}}>Aktifkan periode di Manajemen Periode terlebih dahulu untuk menambah materi.</div>}

      <div className="admin-filter-row admin-filter-row-bottom">
        <select className="form-select admin-filter-select" value={filter.period_id} onChange={e=>setFilter(f=>({...f,period_id:e.target.value}))}>
          <option value="">Semua Periode</option>
          {periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <select className="form-select admin-filter-select" value={filter.phase} onChange={e=>setFilter(f=>({...f,phase:e.target.value}))}>
          <option value="">Semua Kategori</option>
          {PHASES.map(p=><option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
      </div>

      {['ISC1','OJC','ISC2','GENERAL'].map(phase=>{
        if(filter.phase&&filter.phase!==phase) return null;
        const items=grouped[phase]||[];
        return(
          <div key={phase} className="admin-phase-section">
            <div className="admin-phase-head">
              <div className="admin-phase-title-wrap">
                <span className={`badge badge-${phase}`}>{phase==='GENERAL'?'UMUM':phase}</span>
                <div>
                  <div className="admin-phase-title">{sectionTitle(phase)}</div>
                  <div className="admin-phase-desc">{phase==='GENERAL'?'Dokumen umum non-materi pembelajaran':'Materi pembelajaran sesuai fase'}</div>
                </div>
              </div>
              <span className="admin-phase-count">{items.length} dokumen</span>
            </div>

            <div className="card">
              <div className="tbl-wrap">
                <table>
                  <thead><tr><th>Judul</th><th>Periode</th><th>File / Link</th><th>Dibuat</th><th>Aksi</th></tr></thead>
                  <tbody>
                    {items.map(m=>(
                      <tr key={m.id}>
                        <td className="admin-meta-strong">{m.title}</td>
                        <td className="admin-meta-sub">{m.period_label}</td>
                        <td>
                          {m.file_path&&<a href={buildFileUrl(m.file_path)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm" style={{marginRight:'.3rem'}}>📄 PDF</a>}
                          {m.link_url&&<a href={m.link_url} target="_blank" rel="noreferrer" className="btn btn-info btn-sm">🔗 Link</a>}
                        </td>
                        <td className="admin-meta-sub">{new Date(m.created_at).toLocaleDateString('id-ID')}</td>
                        <td>
                          <div className="admin-action-group-tight">
                            <button className="btn btn-outline btn-sm" onClick={()=>open(m)}>Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={()=>remove(m.id)}>Hapus</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!items.length&&<tr><td colSpan={5} className="empty">Belum ada dokumen pada kategori ini</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })}

      {modal&&createPortal(
        <div className="modal-overlay" onClick={()=>setModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-hd"><span className="modal-title">{editId?'Edit':'Upload'} Materi</span><button className="modal-close" onClick={()=>setModal(false)}>×</button></div>
            {msg&&<div className="alert alert-error">{msg}</div>}
            <form onSubmit={save}>
              <div className="form-group"><label className="form-label">Judul</label><input className="form-input" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Kategori</label>
                  <select className="form-select" value={form.phase} onChange={e=>setForm({...form,phase:e.target.value})}>
                    {PHASES.map(p=><option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </div>
                <div className="form-group"><label className="form-label">Periode</label>
                  <select className="form-select" value={form.period_id} onChange={e=>setForm({...form,period_id:e.target.value})} required>
                    <option value="">— Pilih —</option>{activePeriods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group"><label className="form-label">Deskripsi</label><textarea className="form-textarea" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div>
              <div className="form-group"><label className="form-label">Upload PDF (opsional, maks 2MB)</label><input type="file" accept="application/pdf" className="form-input" onChange={handleFile}/></div>
              <div className="form-group"><label className="form-label">Link (Google Drive / YouTube)</label><input className="form-input" type="url" placeholder="https://..." value={form.link_url} onChange={e=>setForm({...form,link_url:e.target.value})}/></div>
              <div className="admin-form-actions"><button className="btn btn-primary">Simpan</button><button type="button" className="btn btn-ghost" onClick={()=>setModal(false)}>Batal</button></div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
