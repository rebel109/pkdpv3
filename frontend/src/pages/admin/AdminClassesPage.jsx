import React,{useEffect,useState}from'react';
import { createPortal } from 'react-dom';
import{classesAPI,periodAPI,usersAPI}from'../../services/api';

const formatExportFileName=()=>`daftar-kelas-peserta-${new Date().toISOString().slice(0,10)}.pdf`;
const openPdfPopup=(popup,blob,fileName)=>{
  const url=URL.createObjectURL(new Blob([blob],{type:'application/pdf'}));
  popup.location.href=url;
  popup.document.title=fileName;
  setTimeout(()=>URL.revokeObjectURL(url),120000);
};
const openLoadingPopup=title=>{
  const w=window.open('','_blank');
  if(!w) return null;
  w.document.open();
  w.document.write(`<!doctype html><html><head><title>${title}</title><style>body{font-family:Arial,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f8fafc;color:#0f172a}</style></head><body>Menyiapkan export PDF...</body></html>`);
  w.document.close();
  return w;
};

const openPrintPopup=html=>{const w=window.open('','_blank');if(!w)return false;w.document.open();w.document.write(html);w.document.close();return true;};


export default function AdminClassesPage(){
  const[classes,setClasses]=useState([]);
  const[periods,setPeriods]=useState([]);
  const[periodsLoaded,setPeriodsLoaded]=useState(false);
  const activePeriods=periods.filter(p=>p.is_active);
  const hasActivePeriod=activePeriods.length>0;
  const[dosens,setDosens]=useState([]);
  const[narasumbers,setNarasumbers]=useState([]);
  const[filter,setFilter]=useState({period_id:'',phase:''});
  const[modal,setModal]=useState(null);
  const[form,setForm]=useState({period_id:'',name:'',phase:'ISC1',description:''});
  const[editId,setEditId]=useState(null);
  const[selClass,setSelClass]=useState(null);
  const[dosenId,setDosenId]=useState('');
  const[nsForm,setNsForm]=useState({narasumber_id:'',material_id:''});
  const[msg,setMsg]=useState('');
  const[genForm,setGenForm]=useState({period_id:'',cohort_no:1,ojc_mode:'2x20'});
  const[tab,setTab]=useState('list');
  const[matrix,setMatrix]=useState({period_id:null,classes:[],materials:[],cells:{}});
  const[matrixLoading,setMatrixLoading]=useState(false);

  const params=()=>{
    const p={};
    if(filter.period_id)p.period_id=filter.period_id;
    if(filter.phase)p.phase=filter.phase;
    return p;
  };

  const load=()=>classesAPI.getAll(params()).then(r=>setClasses(r.data||[]));

  const matrixPhase=tab==='matrix-isc2'?'ISC2':'OJC';
  const loadMatrix=()=>{
    setMatrixLoading(true);
    classesAPI.matrix({...params(),phase:matrixPhase}).then(r=>setMatrix(r.data||{period_id:null,classes:[],materials:[],cells:{},is_visible:false})).finally(()=>setMatrixLoading(false));
  };

  const toggleMatrixVisibility=async(isVisible)=>{
    if(!matrix.period_id)return;
    await classesAPI.setMatrixVisibility({period_id:matrix.period_id,phase:matrixPhase,is_visible:isVisible});
    loadMatrix();
  };

  useEffect(()=>{if(periodsLoaded)load();},[filter,periodsLoaded]);
  useEffect(()=>{if(periodsLoaded&&(tab==='matrix-ojc'||tab==='matrix-isc2'))loadMatrix();},[filter.period_id,tab,periodsLoaded]);
  useEffect(()=>{
    periodAPI.getAll().then(r=>{
      const data=r.data||[];
      setPeriods(data);
      const active=data.find(p=>p.is_active);
      if(active){
        const activeId=String(active.id);
        setFilter(f=>f.period_id?f:{...f,period_id:activeId});
        setGenForm(f=>f.period_id?f:{...f,period_id:activeId});
        setForm(f=>f.period_id?f:{...f,period_id:activeId});
      }
    }).finally(()=>setPeriodsLoaded(true));
  },[]);

  const loadDosen=(periodId)=>{
    if(periodId) usersAPI.getAll({role:'DOSEN',period_id:periodId}).then(r=>setDosens(r.data||[]));
  };

  const loadNarasumber=(periodId)=>{
    if(periodId) usersAPI.getAll({role:'NARASUMBER',status:'active',period_id:periodId}).then(r=>setNarasumbers(r.data||[]));
  };

  const openForm=(c=null)=>{
    const activeId=activePeriods[0]?.id?String(activePeriods[0].id):'';
    setForm(c?{period_id:c.period_id,name:c.name,phase:c.phase,description:c.description||''}:{period_id:activeId,name:'',phase:'ISC1',description:''});
    setEditId(c?.id||null);
    setModal('form');
    setMsg('');
  };

  const saveClass=async e=>{
    e.preventDefault();
    try{
      editId?await classesAPI.update(editId,form):await classesAPI.create(form);
      setModal(null);
      load();
    }catch(e){setMsg(e.response?.data?.message||'Gagal');}
  };

  const remove=async id=>{
    if(!confirm('Hapus kelas?'))return;
    await classesAPI.remove(id);
    load();
  };

  const openDosen=async c=>{
    setSelClass(c);setModal('dosen');setDosenId('');loadDosen(c.period_id);
    const r=await classesAPI.getOne(c.id);
    setSelClass(r.data);
  };

  const openNarasumber=async c=>{
    setSelClass(c);setModal('narasumber');setNsForm({narasumber_id:'',material_id:''});setMsg('');loadNarasumber(c.period_id);
    const r=await classesAPI.getOne(c.id);
    setSelClass(r.data);
  };

  const addDosen=async()=>{
    if(!dosenId)return;
    await classesAPI.addMember(selClass.id,dosenId);
    const r=await classesAPI.getOne(selClass.id);
    setSelClass(r.data);
    setDosenId('');
    load();
  };

  const remDosen=async uid=>{
    await classesAPI.removeMember(selClass.id,uid);
    const r=await classesAPI.getOne(selClass.id);
    setSelClass(r.data);
    load();
  };

  const assignNarasumber=async()=>{
    if(!nsForm.narasumber_id||!nsForm.material_id)return setMsg('Pilih narasumber dan materi.');
    try{
      setMsg('');
      await classesAPI.assignNS(selClass.id,{narasumber_id:nsForm.narasumber_id,material_id:nsForm.material_id});
      const r=await classesAPI.getOne(selClass.id);
      setSelClass(r.data);
      setNsForm({narasumber_id:'',material_id:''});
      load();
      if(tab==='matrix-ojc'||tab==='matrix-isc2')loadMatrix();
    }catch(e){setMsg(e.response?.data?.message||'Gagal menugaskan narasumber');}
  };

  const remNarasumber=async(n)=>{
    await classesAPI.removeNS(selClass.id,n.id,n.material_id);
    const r=await classesAPI.getOne(selClass.id);
    setSelClass(r.data);
    load();
    if(tab==='matrix-ojc'||tab==='matrix-isc2')loadMatrix();
  };

  const generateCohort=async()=>{
    try{
      setMsg('');
      await classesAPI.generateCohort({period_id:genForm.period_id,cohort_no:Number(genForm.cohort_no),ojc_mode:genForm.ojc_mode});
      load();
      alert('Generate cohort berhasil.');
    }catch(e){setMsg(e.response?.data?.message||'Gagal generate cohort');}
  };

  const rebalanceByClass=async(c)=>{
    if(!c.cohort_id) return alert('Kelas ini belum terkait angkatan.');
    if(!confirm(`Rebalance seluruh peserta di Angkatan ${c.cohort_no}? Pembagian pada semua kelas OJC dan ISC2 angkatan ini akan diatur ulang.`)) return;
    try{await classesAPI.rebalanceCohort(c.cohort_id);load();alert('Rebalance angkatan selesai.');}
    catch(e){alert(e.response?.data?.message||'Gagal rebalance angkatan');}
  };

  const removeCohortByClass=async(c)=>{
    if(!c.cohort_id) return alert('Kelas ini belum terkait angkatan.');
    if(!confirm(`Hapus seluruh Angkatan ${c.cohort_no}? Semua kelas dalam angkatan ini akan dihapus.`)) return;
    try{await classesAPI.removeCohort(c.cohort_id);load();alert('Angkatan berhasil dihapus.');}
    catch(e){alert(e.response?.data?.message||'Gagal menghapus angkatan');}
  };

  const cohortOptions=()=>{
    const map=new Map();
    classes.filter(c=>c.cohort_id).forEach(c=>{
      if(!map.has(c.cohort_id)) map.set(c.cohort_id,{cohort_id:c.cohort_id,cohort_no:c.cohort_no,ojc_mode:c.ojc_mode});
    });
    return [...map.values()].sort((a,b)=>(Number(a.cohort_no)||0)-(Number(b.cohort_no)||0));
  };
  const [selectedCohortId,setSelectedCohortId]=useState('');
  const [exportingPdf,setExportingPdf]=useState(false);
  const selectedCohort=()=>cohortOptions().find(c=>String(c.cohort_id)===String(selectedCohortId));
  const rebalanceSelectedCohort=()=>{
    const cohort=selectedCohort();
    if(cohort) rebalanceByClass(cohort);
  };
  const removeSelectedCohort=()=>{
    const cohort=selectedCohort();
    if(cohort) removeCohortByClass(cohort);
  };
  const exportParticipantsPdf=async()=>{
    if(!filter.period_id)return;
    const popup=openLoadingPopup('Daftar Kelas Peserta');
    if(!popup) return alert('Popup diblokir. Izinkan popup untuk export PDF.');
    try{
      setExportingPdf(true);
      const r=await classesAPI.exportParticipantsPdf({period_id:filter.period_id});
      openPdfPopup(popup,r.data,formatExportFileName());
    }catch(e){
      try{popup.close();}catch(_e){}
      alert(e.response?.data?.message||'Gagal export PDF daftar kelas');
    }finally{setExportingPdf(false);}
  };
  const matrixCell=(materialKey,classId)=>matrix.cells?.[`${materialKey}::${classId}`];
  const hasMultipleNames=names=>String(names||'').split(',').map(n=>n.trim()).filter(Boolean).length>1;
  const matrixCohorts=()=>{
    const groups=[];
    const map=new Map();
    (matrix.classes||[]).forEach(c=>{
      const key=c.cohort_no||'Tanpa Angkatan';
      if(!map.has(key)){
        const g={key,label:c.cohort_no?`Angkatan ${c.cohort_no}`:'Tanpa Angkatan',classes:[]};
        map.set(key,g);groups.push(g);
      }
      map.get(key).classes.push(c);
    });
    return groups;
  };
  const formatSlotDate=d=>d?new Date(d).toLocaleDateString('id-ID',{day:'2-digit',month:'2-digit',year:'2-digit'}):'—';
  const formatSlotDay=d=>d?new Date(d).toLocaleDateString('id-ID',{weekday:'long'}):'—';
  const formatSlotTime=s=>s?.slot?`${String(s.slot.start_time).slice(0,5)}-${String(s.slot.end_time).slice(0,5)}`:'—';

  return(
    <div>
      <div className="ph"><div><h1>Manajemen Kelas</h1><p>Kelas dipisah per fase (ISC1/OJC/ISC2), periode, dan angkatan</p></div>
        <button className="btn btn-primary" onClick={()=>openForm()} disabled={!hasActivePeriod}>+ Tambah Kelas</button>
      </div>
      {!hasActivePeriod&&<div className="alert alert-info" style={{marginBottom:'1rem'}}>Aktifkan periode di Manajemen Periode terlebih dahulu untuk menambah kelas atau generate angkatan.</div>}

      <div className="card admin-card-section">
        <div className="admin-meta-strong admin-inline-title">Generate Angkatan Otomatis</div>
        {msg&&<div className="alert alert-error admin-inline-alert">{msg}</div>}
        <div className="admin-filter-row">
          <div className="form-group admin-form-inline"><label className="form-label">Periode</label><select className="form-select" value={genForm.period_id} onChange={e=>setGenForm(f=>({...f,period_id:e.target.value}))}><option value="">— Pilih Periode —</option>{activePeriods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div>
          <div className="form-group admin-form-inline-sm"><label className="form-label">Angkatan Ke</label><input className="form-input" type="number" min={1} value={genForm.cohort_no} onChange={e=>setGenForm(f=>({...f,cohort_no:e.target.value}))}/></div>
          <div className="form-group admin-form-inline-md"><label className="form-label">Mode OJC</label><select className="form-select" value={genForm.ojc_mode} onChange={e=>setGenForm(f=>({...f,ojc_mode:e.target.value}))}><option value="2x20">2 kelas x 20</option><option value="4x10">4 kelas x 10</option></select></div>
          <div className="admin-generate-action"><button className="btn btn-primary admin-generate-btn" onClick={generateCohort} disabled={!genForm.period_id}>Generate</button></div>
        </div>
      </div>

      <div className="admin-filter-row admin-filter-row-bottom">
        <select className="form-select admin-filter-select" value={filter.period_id} onChange={e=>setFilter(f=>({...f,period_id:e.target.value}))}>
          <option value="">Semua Periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <select className="form-select admin-filter-select" value={filter.phase} onChange={e=>setFilter(f=>({...f,phase:e.target.value}))}>
          <option value="">Semua Fase</option><option value="ISC1">ISC1</option><option value="OJC">OJC</option><option value="ISC2">ISC2</option>
        </select>
        <select className="form-select admin-filter-select" value={selectedCohortId} onChange={e=>setSelectedCohortId(e.target.value)}>
          <option value="">Pilih Angkatan</option>{cohortOptions().map(c=><option key={c.cohort_id} value={c.cohort_id}>Angkatan {c.cohort_no}{c.ojc_mode?` (${c.ojc_mode})`:''}</option>)}
        </select>
        <button className="btn btn-sm btn-soft-warning" onClick={rebalanceSelectedCohort} disabled={!selectedCohortId}>Rebalance Angkatan</button>
        <button className="btn btn-sm btn-soft-danger" onClick={removeSelectedCohort} disabled={!selectedCohortId}>Hapus Angkatan</button>
        <button className="btn btn-primary btn-sm" onClick={exportParticipantsPdf} disabled={!filter.period_id||!classes.length||exportingPdf}>{exportingPdf?'Mengekspor...':'Export PDF'}</button>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${tab==='list'?'active':''}`} onClick={()=>setTab('list')}>Daftar Kelas</button>
        <button className={`tab-btn ${tab==='matrix-ojc'?'active':''}`} onClick={()=>setTab('matrix-ojc')}>Matriks Narasumber OJC</button>
        <button className={`tab-btn ${tab==='matrix-isc2'?'active':''}`} onClick={()=>setTab('matrix-isc2')}>Matriks Narasumber ISC2</button>
      </div>

      {tab==='list'&&<div className="card">
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Angkatan</th><th>Nama Kelas</th><th>Fase</th><th>Periode</th><th>Dosen</th><th>Narasumber</th><th>Aksi</th></tr></thead>
            <tbody>
              {classes.map(c=>(
                <tr key={c.id}>
                  <td>{c.cohort_no?`Angkatan ${c.cohort_no}`:'—'}{c.ojc_mode?` (${c.ojc_mode})`:''}</td>
                  <td className="admin-meta-strong">{c.name}</td>
                  <td><span className={`badge badge-${c.phase||'ISC1'}`}>{c.phase||'Semua Fase'}</span></td>
                  <td>{c.period_label||'—'}</td>
                  <td>{c.member_count}</td>
                  <td className="admin-meta-sub">{c.narasumber_names||<span className="admin-badge-empty">—</span>}</td>
                  <td>
                    <div className="admin-action-group">
                      <button className="btn btn-outline btn-sm" onClick={()=>openForm(c)}>Edit</button>
                      <button className="btn btn-sm btn-soft-info" onClick={()=>openNarasumber(c)}>Narasumber</button>
                      <button className="btn btn-sm btn-soft-green" onClick={()=>openDosen(c)}>Dosen</button>
                      <button className="btn btn-danger btn-sm" onClick={()=>remove(c.id)}>Hapus Kelas</button>
                    </div>
                  </td>
                </tr>
              ))}
              {classes.length===0&&<tr><td colSpan={7} className="empty">Belum ada kelas</td></tr>}
            </tbody>
          </table>
        </div>
      </div>}

      {(tab==='matrix-ojc'||tab==='matrix-isc2')&&<div className="card">
        <div className="admin-row-between mb">
          <div>
            <div className="admin-meta-strong">Matriks Penugasan Narasumber {matrixPhase}</div>
            <div className="admin-meta-sub">Tampilan seperti format pendampingan {matrixPhase}: Hari, Tanggal, Jam, Materi, lalu Kel dan Narasumber per angkatan.</div>
          </div>
          <div className="admin-action-group">
            <button className={`btn btn-sm ${matrix.is_visible?'btn-primary':'btn-outline'}`} onClick={()=>toggleMatrixVisibility(true)} disabled={matrixLoading||!matrix.period_id}>Tampilkan</button>
            <button className={`btn btn-sm ${matrix.is_visible?'btn-outline':'btn-danger'}`} onClick={()=>toggleMatrixVisibility(false)} disabled={matrixLoading||!matrix.period_id}>Tidak tampilkan</button>
            <button className="btn btn-outline btn-sm" onClick={loadMatrix} disabled={matrixLoading}>{matrixLoading?'Memuat...':'Refresh'}</button>
          </div>
        </div>
        {matrixLoading?<div className="empty"><div className="spinner"/><p>Memuat matriks...</p></div>:(
          <div className="tbl-wrap admin-matrix-wrap">
            <table className="admin-matrix-schedule">
              <thead>
                <tr>
                  <th rowSpan={2}>Hari</th><th rowSpan={2}>Tanggal</th><th rowSpan={2}>Jam</th><th rowSpan={2}>Materi</th>
                  {matrixCohorts().map(g=><th key={g.key} colSpan={2} className="admin-matrix-cohort-head">{g.label}</th>)}
                </tr>
                <tr>{matrixCohorts().map(g=><React.Fragment key={g.key}><th>Kel</th><th>Narasumber</th></React.Fragment>)}</tr>
              </thead>
              <tbody>
                {matrix.materials.map((m,idx)=><tr key={m.key}>
                  <td>{formatSlotDay(m.slot?.slot_date)}</td>
                  <td>{formatSlotDate(m.slot?.slot_date)}</td>
                  <td>{formatSlotTime(m)}</td>
                  <td className="admin-matrix-material-title"><strong>{idx+1}. {m.title}</strong></td>
                  {matrixCohorts().map(g=>{
                    const classNames=g.classes.map(c=>c.name).join('\n');
                    const values=g.classes.map(c=>matrixCell(m.key,c.id)||'—');
                    const names=values.join('\n');
                    const hasNames=names.replaceAll('—','').trim();
                    const isMulti=values.some(hasMultipleNames);
                    return <React.Fragment key={g.key}><td className="admin-matrix-kel">{classNames}</td><td className={isMulti?'admin-matrix-multi':hasNames?'admin-matrix-filled':'admin-matrix-empty'}>{names}</td></React.Fragment>;
                  })}
                </tr>)}
                {!matrix.materials.length&&<tr><td colSpan={(matrixCohorts().length*2)+4} className="empty">Belum ada tugas {matrixPhase} untuk periode ini</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>}

      {modal==='form'&&createPortal(<div className="modal-overlay" onClick={()=>setModal(null)}><div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-hd"><span className="modal-title">{editId?'Edit':'Tambah'} Kelas</span><button className="modal-close" onClick={()=>setModal(null)}>×</button></div>
        {msg&&<div className="alert alert-error">{msg}</div>}
        <form onSubmit={saveClass}>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Nama Kelas</label><input className="form-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required placeholder="Kelas A"/></div>
            <div className="form-group"><label className="form-label">Fase</label><select className="form-select" value={form.phase} onChange={e=>setForm({...form,phase:e.target.value})}><option value="OJC">OJC</option><option value="ISC2">ISC2</option></select></div>
          </div>
          <div className="form-group"><label className="form-label">Periode</label><select className="form-select" value={form.period_id} onChange={e=>setForm({...form,period_id:e.target.value})} required><option value="">— Pilih Periode —</option>{activePeriods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div>
          <div className="form-group"><label className="form-label">Deskripsi</label><textarea className="form-textarea" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div>
          <div className="admin-form-actions"><button className="btn btn-primary">Simpan</button><button type="button" className="btn btn-ghost" onClick={()=>setModal(null)}>Batal</button></div>
        </form>
      </div></div>,document.body)}

      {modal==='dosen'&&selClass&&createPortal(<div className="modal-overlay" onClick={()=>setModal(null)}><div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-hd"><span className="modal-title">Dosen — {selClass.name} ({selClass.phase})</span><button className="modal-close" onClick={()=>setModal(null)}>×</button></div>
        <div className="admin-form-actions"><select className="form-select" value={dosenId} onChange={e=>setDosenId(e.target.value)}><option value="">— Pilih Dosen —</option>{dosens.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select><button className="btn btn-primary btn-sm" onClick={addDosen}>Tambah</button></div>
        {selClass.members?.map(d=><div key={d.id} className="admin-dosen-row"><span>{d.name} <span className="admin-dosen-inst">{d.institution||''}</span></span><button className="btn btn-danger btn-sm" onClick={()=>remDosen(d.id)}>Hapus</button></div>)}
        {!selClass.members?.length&&<p className="admin-empty-text">Belum ada dosen</p>}
      </div></div>,document.body)}

      {modal==='narasumber'&&selClass&&createPortal(<div className="modal-overlay" onClick={()=>setModal(null)}><div className="modal admin-modal-wide" onClick={e=>e.stopPropagation()}>
        <div className="modal-hd"><span className="modal-title">Narasumber — {selClass.name} ({selClass.phase})</span><button className="modal-close" onClick={()=>setModal(null)}>×</button></div>
        {msg&&<div className="alert alert-error">{msg}</div>}
        <div className="admin-surface-box">
          <div className="admin-surface-row">
            <div className="admin-surface-col-wide"><label className="admin-surface-label">Narasumber</label><select className="form-select" value={nsForm.narasumber_id} onChange={e=>setNsForm(f=>({...f,narasumber_id:e.target.value}))}><option value="">— Pilih Narasumber —</option>{narasumbers.map(n=><option key={n.id} value={n.id}>{n.name}</option>)}</select></div>
            <div className="admin-surface-col-wide"><label className="admin-surface-label">Materi / Tugas</label><select className="form-select" value={nsForm.material_id} onChange={e=>setNsForm(f=>({...f,material_id:e.target.value}))}><option value="">— Pilih Materi —</option>{selClass.tasks?.filter(t=>['OJC','ISC2'].includes(t.phase)&&t.class_id===selClass.id).map(t=><option key={t.id} value={t.id}>{t.title} ({t.phase})</option>)}</select></div>
            <button className="btn btn-primary btn-sm" onClick={assignNarasumber}>Tambah</button>
          </div>
          <div className="admin-inline-note">Jika narasumber bentrok jam dengan kelas lain, sistem akan menolak penugasan.</div>
        </div>
        <div className="admin-section-head">Narasumber yang sudah ditugaskan</div>
        {selClass.narasumber?.map(n=><div key={`${n.id}-${n.material_id||'all'}`} className="admin-dosen-row"><span>{n.name} <span className="admin-dosen-inst">{n.task_name||'Semua materi'}</span></span><button className="btn btn-danger btn-sm" onClick={()=>remNarasumber(n)}>Hapus</button></div>)}
        {!selClass.narasumber?.length&&<p className="admin-empty-text">Belum ada narasumber</p>}
      </div></div>,document.body)}
    </div>
  );
}
