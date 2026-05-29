import React,{useEffect,useMemo,useState}from'react';
import { createPortal } from 'react-dom';
import{classesAPI,periodAPI,surveyBanksAPI,surveyFoundationAPI}from'../../services/api';

const toLocalDateTimeInput=value=>{
  if(!value) return '';
  const d=new Date(value);
  if(Number.isNaN(d.getTime())) return String(value).slice(0,16);
  const pad=n=>String(n).padStart(2,'0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const toServerDateTime=value=>value||null;


const cfg={
  isc1:{phase:'ISC1',title:'Survei ISC1',description:'Kelola master materi, master narasumber, dan assignment survei ISC1 per angkatan tanpa mengganggu page Kelas.'},
  ojc:{title:'Survei OJC',description:'Kategori survei global OJC tanpa mapping jadwal materi detail.'},
  activation:{title:'Aktivasi Survei',description:'Buka/tutup survei. Untuk ISC1 cukup pilih assignment survei per angkatan; OJC tetap aktivasi global per kategori.'}
};

const emptyMapping={period_id:'',class_id:'',material_title:'',narasumber_id:'',bank_id:'',is_active:1};
const emptyMaster={period_id:'',name:'',is_active:1};
const emptyOjc={period_id:'',category_key:'narasumber',title:'',description:'',bank_id:'',target_role:'DOSEN',is_active:1};
const emptyActivation={period_id:'',phase:'ISC1',bank_id:'',title:'',description:'',target_role:'DOSEN',ojc_category_id:'',opens_at:'',closes_at:'',is_active:0,lock_required:1,mapping_ids:[]};

export default function AdminSurveyPlaceholderPage({type}){
  if(type==='ojc')return <OjcPage/>;
  if(type==='activation')return <ActivationPage/>;
  return <Isc1Page/>;
}

function useSurveyBaseData(){
  const[periods,setPeriods]=useState([]);
  const[banks,setBanks]=useState([]);
  useEffect(()=>{periodAPI.getAll().then(r=>setPeriods(r.data||[]));surveyBanksAPI.getAll({}).then(r=>setBanks(r.data||[]));},[]);
  const activePeriod=periods.find(p=>p.is_active);
  return{periods,banks,activePeriod};
}

function Isc1Page(){
  const meta=cfg.isc1;
  const{periods,banks,activePeriod}=useSurveyBaseData();
  const[filter,setFilter]=useState({period_id:''});
  const[cohorts,setCohorts]=useState([]);
  const[materials,setMaterials]=useState([]);
  const[narasumbers,setNarasumbers]=useState([]);
  const[rows,setRows]=useState([]);
  const[masterType,setMasterType]=useState('material');
  const[masterModal,setMasterModal]=useState(false);
  const[mappingModal,setMappingModal]=useState(false);
  const[masterForm,setMasterForm]=useState(emptyMaster);
  const[mappingForm,setMappingForm]=useState(emptyMapping);
  const[masterEditId,setMasterEditId]=useState(null);
  const[mappingEditId,setMappingEditId]=useState(null);
  const[msg,setMsg]=useState('');

  useEffect(()=>{if(activePeriod)setFilter(f=>f.period_id?f:{period_id:String(activePeriod.id)});},[activePeriod?.id]);

  const loadAll=async(periodId)=>{
    const pid=periodId||filter.period_id;
    if(!pid) return;
    const [classRes,materialRes,narasumberRes,rowRes]=await Promise.all([
      classesAPI.getAll({period_id:pid}),
      surveyFoundationAPI.getIsc1Materials({period_id:pid}),
      surveyFoundationAPI.getIsc1Narasumbers({period_id:pid}),
      surveyFoundationAPI.getMappings({period_id:pid,phase:'ISC1'})
    ]);
    const cohortMap=new Map();
    (classRes.data||[]).forEach(c=>{ if(c.cohort_id&&!cohortMap.has(String(c.cohort_id))) cohortMap.set(String(c.cohort_id),{id:String(c.cohort_id),label:c.cohort_no?`Angkatan ${c.cohort_no}`:c.name||`Angkatan ${c.cohort_id}`,cohort_no:c.cohort_no||null}); });
    setCohorts([...cohortMap.values()].sort((a,b)=>(Number(a.cohort_no)||9999)-(Number(b.cohort_no)||9999)||a.label.localeCompare(b.label)));
    setMaterials(materialRes.data||[]);
    setNarasumbers(narasumberRes.data||[]);
    setRows(rowRes.data||[]);
  };

  useEffect(()=>{loadAll(filter.period_id);},[filter.period_id]);

  const openMaster=(type,row)=>{
    setMasterType(type);
    setMasterForm(row?{period_id:String(row.period_id),name:row.name||'',is_active:row.is_active?1:0}:{...emptyMaster,period_id:filter.period_id||String(activePeriod?.id||'')});
    setMasterEditId(row?.id||null);
    setMsg('');
    setMasterModal(true);
  };

  const saveMaster=async e=>{
    e.preventDefault();
    try{
      if(masterType==='material'){
        masterEditId?await surveyFoundationAPI.updateIsc1Material(masterEditId,masterForm):await surveyFoundationAPI.createIsc1Material(masterForm);
      }else{
        masterEditId?await surveyFoundationAPI.updateIsc1Narasumber(masterEditId,masterForm):await surveyFoundationAPI.createIsc1Narasumber(masterForm);
      }
      setMasterModal(false);
      await loadAll(masterForm.period_id);
    }catch(e){setMsg(e.response?.data?.message||`Gagal menyimpan ${masterType==='material'?'materi':'narasumber'} ISC1`);}
  };

  const removeMaster=async(type,id)=>{
    if(!confirm(`Hapus ${type==='material'?'materi':'narasumber'} ISC1?`)) return;
    if(type==='material') await surveyFoundationAPI.removeIsc1Material(id);
    else await surveyFoundationAPI.removeIsc1Narasumber(id);
    loadAll();
  };

  const openMapping=row=>{
    setMappingForm(row?{
      period_id:String(row.period_id),
      class_id:String(row.cohort_id||row.class_id),
      material_title:String(row.material_id||''),
      narasumber_id:String(row.narasumber_id),
      bank_id:String(row.bank_id||''),
      is_active:row.is_active?1:0
    }:{...emptyMapping,period_id:filter.period_id||String(activePeriod?.id||''),is_active:1});
    setMappingEditId(row?.id||null);
    setMsg('');
    setMappingModal(true);
  };

  const saveMapping=async e=>{
    e.preventDefault();
    try{
      const payload={...mappingForm,phase:'ISC1'};
      mappingEditId?await surveyFoundationAPI.updateMapping(mappingEditId,payload):await surveyFoundationAPI.createMapping(payload);
      setMappingModal(false);
      await loadAll(mappingForm.period_id);
    }catch(e){setMsg(e.response?.data?.message||'Gagal menyimpan survei ISC1');}
  };

  const removeMapping=async id=>{if(!confirm('Hapus survei ISC1 ini?'))return;await surveyFoundationAPI.removeMapping(id);loadAll();};

  return <div>
    <div className="ph"><div><h1>{meta.title}</h1><p>{meta.description}</p></div><button className="btn btn-primary" onClick={()=>openMapping()}>+ Survei ISC1</button></div>
    <div className="admin-filter-row admin-filter-row-bottom"><select className="form-select admin-filter-select" value={filter.period_id} onChange={e=>setFilter({period_id:e.target.value})}><option value="">Pilih Periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div>

    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem',marginBottom:'1rem'}}>
      <MasterCard
        title="Materi ISC1"
        rows={materials}
        emptyText="Belum ada materi ISC1."
        onAdd={()=>openMaster('material')}
        onEdit={row=>openMaster('material',row)}
        onRemove={id=>removeMaster('material',id)}
      />
      <MasterCard
        title="Narasumber ISC1"
        rows={narasumbers}
        emptyText="Belum ada narasumber ISC1."
        onAdd={()=>openMaster('narasumber')}
        onEdit={row=>openMaster('narasumber',row)}
        onRemove={id=>removeMaster('narasumber',id)}
      />
    </div>

    <div className="card"><div className="tbl-wrap"><table><thead><tr><th>Angkatan</th><th>Materi</th><th>Narasumber</th><th>Instrumen</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.class_name}</td><td>{r.material_name||r.material_title}</td><td>{r.narasumber_name}</td><td>{r.bank_title||'—'}</td><td><span className={`badge ${r.is_active?'badge-active':'badge-blocked'}`}>{r.is_active?'Aktif':'Nonaktif'}</span></td><td><div className="admin-action-group"><button className="btn btn-outline btn-sm" onClick={()=>openMapping(r)}>Edit</button><button className="btn btn-danger btn-sm" onClick={()=>removeMapping(r.id)}>Hapus</button></div></td></tr>)}{!rows.length&&<tr><td colSpan={6} className="empty">Belum ada survei ISC1 per angkatan.</td></tr>}</tbody></table></div></div>

    {masterModal&&createPortal(<div className="modal-overlay" onClick={()=>setMasterModal(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-hd"><span className="modal-title">{masterEditId?'Edit':'Tambah'} {masterType==='material'?'Materi':'Narasumber'} ISC1</span><button className="modal-close" onClick={()=>setMasterModal(false)}>×</button></div>{msg&&<div className="alert alert-error">{msg}</div>}<form onSubmit={saveMaster}><div className="form-group"><label className="form-label">Periode</label><select className="form-select" value={masterForm.period_id} onChange={e=>setMasterForm(f=>({...f,period_id:e.target.value}))} required><option value="">Pilih Periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div><div className="form-group"><label className="form-label">Nama {masterType==='material'?'Materi':'Narasumber'}</label><input className="form-input" value={masterForm.name} onChange={e=>setMasterForm(f=>({...f,name:e.target.value}))} required/></div><Select label="Status" value={masterForm.is_active} onChange={v=>setMasterForm(f=>({...f,is_active:Number(v)}))} options={[[1,'Aktif'],[0,'Nonaktif']]}/><Actions onClose={()=>setMasterModal(false)}/></form></div></div>,document.body)}

    {mappingModal&&createPortal(<div className="modal-overlay" onClick={()=>setMappingModal(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-hd"><span className="modal-title">{mappingEditId?'Edit':'Tambah'} Survei ISC1</span><button className="modal-close" onClick={()=>setMappingModal(false)}>×</button></div>{msg&&<div className="alert alert-error">{msg}</div>}<form onSubmit={saveMapping}><div className="form-group"><label className="form-label">Periode</label><select className="form-select" value={mappingForm.period_id} onChange={e=>setMappingForm(f=>({...f,period_id:e.target.value,class_id:'',material_title:'',narasumber_id:''}))} required><option value="">Pilih Periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div><div className="form-row"><Select label="Angkatan" value={mappingForm.class_id} onChange={v=>setMappingForm(f=>({...f,class_id:v}))} options={cohorts.map(c=>[c.id,c.label])}/><Select label="Materi" value={mappingForm.material_title} onChange={v=>setMappingForm(f=>({...f,material_title:v}))} options={materials.filter(m=>String(m.period_id)===String(mappingForm.period_id||filter.period_id)).map(m=>[m.id,m.name])}/></div><div className="form-row"><Select label="Narasumber" value={mappingForm.narasumber_id} onChange={v=>setMappingForm(f=>({...f,narasumber_id:v}))} options={narasumbers.filter(n=>String(n.period_id)===String(mappingForm.period_id||filter.period_id)).map(n=>[n.id,n.name])}/><Select label="Bank Instrumen" value={mappingForm.bank_id} onChange={v=>setMappingForm(f=>({...f,bank_id:v}))} options={banks.map(b=>[b.id,b.title])}/></div><Select label="Status" value={mappingForm.is_active} onChange={v=>setMappingForm(f=>({...f,is_active:Number(v)}))} options={[[1,'Aktif'],[0,'Nonaktif']]}/><Actions onClose={()=>setMappingModal(false)}/></form></div></div>,document.body)}
  </div>;
}

function MasterCard({title,rows,emptyText,onAdd,onEdit,onRemove}){
  return <div className="card"><div className="ph" style={{marginBottom:'.8rem'}}><div><h3 style={{margin:0}}>{title}</h3></div><button className="btn btn-outline btn-sm" onClick={onAdd}>+ Tambah</button></div><div className="tbl-wrap"><table><thead><tr><th>Nama</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.name}</td><td><span className={`badge ${r.is_active?'badge-active':'badge-blocked'}`}>{r.is_active?'Aktif':'Nonaktif'}</span></td><td><div className="admin-action-group"><button className="btn btn-outline btn-sm" onClick={()=>onEdit(r)}>Edit</button><button className="btn btn-danger btn-sm" onClick={()=>onRemove(r.id)}>Hapus</button></div></td></tr>)}{!rows.length&&<tr><td colSpan={3} className="empty">{emptyText}</td></tr>}</tbody></table></div></div>;
}

function OjcPage(){
  const{periods,banks,activePeriod}=useSurveyBaseData();
  const[rows,setRows]=useState([]),[modal,setModal]=useState(false),[form,setForm]=useState(emptyOjc),[editId,setEditId]=useState(null),[msg,setMsg]=useState(''),[filter,setFilter]=useState({period_id:''});
  useEffect(()=>{if(activePeriod)setFilter(f=>f.period_id?f:{period_id:String(activePeriod.id)});},[activePeriod?.id]);
  const load=()=>surveyFoundationAPI.getOjcCategories(filter).then(r=>setRows(r.data||[]));
  useEffect(()=>{load();},[filter.period_id]);
  const open=row=>{setForm(row?{period_id:String(row.period_id),category_key:row.category_key,title:row.title,description:row.description||'',bank_id:String(row.bank_id),target_role:row.target_role,is_active:row.is_active?1:0}:{...emptyOjc,period_id:filter.period_id||String(activePeriod?.id||'')});setEditId(row?.id||null);setModal(true);setMsg('');};
  const save=async e=>{e.preventDefault();try{editId?await surveyFoundationAPI.updateOjcCategory(editId,form):await surveyFoundationAPI.createOjcCategory(form);setModal(false);load();}catch(e){setMsg(e.response?.data?.message||'Gagal menyimpan kategori OJC');}};
  const remove=async id=>{if(!confirm('Hapus kategori survei OJC?'))return;await surveyFoundationAPI.removeOjcCategory(id);load();};
  return <div><div className="ph"><div><h1>{cfg.ojc.title}</h1><p>{cfg.ojc.description}</p></div><button className="btn btn-primary" onClick={()=>open()}>+ Kategori OJC</button></div><div className="admin-filter-row admin-filter-row-bottom"><select className="form-select admin-filter-select" value={filter.period_id} onChange={e=>setFilter({period_id:e.target.value})}><option value="">Semua Periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div><SimpleTable rows={rows} cols={['Kategori','Judul','Bank Instrumen','Target','Status']} render={r=>[r.category_key,r.title,r.bank_title,r.target_role,r.is_active?'Aktif':'Nonaktif']} onEdit={open} onRemove={remove}/>{modal&&<OjcModal form={form} setForm={setForm} periods={periods} banks={banks} msg={msg} editId={editId} onSave={save} onClose={()=>setModal(false)}/>}</div>;
}

function ActivationPage(){
  const{periods,banks,activePeriod}=useSurveyBaseData();
  const[rows,setRows]=useState([]),[mappings,setMappings]=useState([]),[ojc,setOjc]=useState([]),[modal,setModal]=useState(false),[form,setForm]=useState(emptyActivation),[editId,setEditId]=useState(null),[msg,setMsg]=useState(''),[filter,setFilter]=useState({period_id:'',phase:''});
  useEffect(()=>{if(activePeriod)setFilter(f=>f.period_id?f:{...f,period_id:String(activePeriod.id)});},[activePeriod?.id]);
  const load=()=>surveyFoundationAPI.getActivations(filter).then(r=>setRows(r.data||[]));
  useEffect(()=>{load();},[filter.period_id,filter.phase]);
  useEffect(()=>{surveyFoundationAPI.getMappings({period_id:form.period_id,phase:form.phase}).then(r=>setMappings(r.data||[]));surveyFoundationAPI.getOjcCategories({period_id:form.period_id}).then(r=>setOjc(r.data||[]));},[form.period_id,form.phase]);
  const open=row=>{setForm(row?{period_id:String(row.period_id),phase:row.phase,bank_id:row.bank_id?String(row.bank_id):'',title:row.title,description:row.description||'',target_role:row.target_role,ojc_category_id:row.ojc_category_id?String(row.ojc_category_id):'',opens_at:toLocalDateTimeInput(row.opens_at),closes_at:toLocalDateTimeInput(row.closes_at),is_active:row.is_active?1:0,lock_required:row.lock_required?1:0,mapping_ids:[]}:{...emptyActivation,period_id:filter.period_id||String(activePeriod?.id||'')});setEditId(row?.id||null);setModal(true);setMsg('');};
  const toggleMapping=id=>setForm(f=>({...f,mapping_ids:f.mapping_ids.includes(id)?f.mapping_ids.filter(x=>x!==id):[...f.mapping_ids,id]}));
  const selectAllMappings=()=>setForm(f=>({...f,mapping_ids:[...new Set(mappings.map(m=>m.id))]}));
  const clearAllMappings=()=>setForm(f=>({...f,mapping_ids:[]}));
  const save=async e=>{e.preventDefault();try{const payload={...form,opens_at:toServerDateTime(form.opens_at),closes_at:toServerDateTime(form.closes_at)};editId?await surveyFoundationAPI.updateActivation(editId,payload):await surveyFoundationAPI.createActivation(payload);setModal(false);load();}catch(e){setMsg(e.response?.data?.message||'Gagal menyimpan aktivasi');}};
  const remove=async id=>{if(!confirm('Hapus aktivasi survei?'))return;await surveyFoundationAPI.removeActivation(id);load();};
  return <div><div className="ph"><div><h1>{cfg.activation.title}</h1><p>{cfg.activation.description}</p></div><button className="btn btn-primary" onClick={()=>open()}>+ Buka Survei</button></div><div className="admin-filter-row admin-filter-row-bottom"><select className="form-select admin-filter-select" value={filter.period_id} onChange={e=>setFilter(f=>({...f,period_id:e.target.value}))}><option value="">Semua Periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select><select className="form-select admin-filter-select" value={filter.phase} onChange={e=>setFilter(f=>({...f,phase:e.target.value}))}><option value="">Semua Fase</option><option value="ISC1">ISC1</option><option value="OJC">OJC</option></select></div><SimpleTable rows={rows} cols={['Fase','Judul','Bank','Baris','Status']} render={r=>[r.phase,r.title,r.bank_title,r.mapping_count,r.is_active?'Aktif':'Nonaktif']} onEdit={open} onRemove={remove}/>{modal&&<ActivationModal form={form} setForm={setForm} periods={periods} banks={banks} ojc={ojc} mappings={mappings} toggleMapping={toggleMapping} selectAllMappings={selectAllMappings} clearAllMappings={clearAllMappings} msg={msg} editId={editId} onSave={save} onClose={()=>setModal(false)}/>}</div>;
}

function SimpleTable({rows,cols,render,onEdit,onRemove}){return <div className="card"><div className="tbl-wrap"><table><thead><tr>{cols.map(c=><th key={c}>{c}</th>)}<th>Aksi</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}>{render(r).map((v,i)=><td key={i}>{v}</td>)}<td><div className="admin-action-group"><button className="btn btn-outline btn-sm" onClick={()=>onEdit(r)}>Edit</button><button className="btn btn-danger btn-sm" onClick={()=>onRemove(r.id)}>Hapus</button></div></td></tr>)}{!rows.length&&<tr><td colSpan={cols.length+1} className="empty">Belum ada data.</td></tr>}</tbody></table></div></div>;}

function OjcModal({form,setForm,periods,banks,msg,editId,onSave,onClose}){return createPortal(<div className="modal-overlay" onClick={onClose}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-hd"><span className="modal-title">{editId?'Edit':'Tambah'} Survei OJC</span><button className="modal-close" onClick={onClose}>×</button></div>{msg&&<div className="alert alert-error">{msg}</div>}<form onSubmit={onSave}><div className="form-row"><Select label="Periode" value={form.period_id} onChange={v=>setForm(f=>({...f,period_id:v}))} options={periods.map(p=>[p.id,p.label])}/><Select label="Kategori" value={form.category_key} onChange={v=>setForm(f=>({...f,category_key:v}))} options={['narasumber','panitia','sarpras','lainnya'].map(v=>[v,v])}/></div><div className="form-group"><label className="form-label">Judul</label><input className="form-input" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} required/></div><div className="form-row"><Select label="Bank Instrumen" value={form.bank_id} onChange={v=>setForm(f=>({...f,bank_id:v}))} options={banks.map(b=>[b.id,b.title])}/><Select label="Target" value={form.target_role} onChange={v=>setForm(f=>({...f,target_role:v}))} options={[['DOSEN','DOSEN'],['NARASUMBER','NARASUMBER']]}/></div><div className="form-group"><label className="form-label">Deskripsi</label><textarea className="form-textarea" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/></div><Select label="Status" value={form.is_active} onChange={v=>setForm(f=>({...f,is_active:Number(v)}))} options={[[1,'Aktif'],[0,'Nonaktif']]}/><Actions onClose={onClose}/></form></div></div>,document.body);}

function ActivationModal({form,setForm,periods,banks,ojc,mappings,toggleMapping,selectAllMappings,clearAllMappings,msg,editId,onSave,onClose}){return createPortal(<div className="modal-overlay" onClick={onClose}><div className="modal admin-modal-lg" onClick={e=>e.stopPropagation()}><div className="modal-hd"><span className="modal-title">{editId?'Edit':'Tambah'} Aktivasi Survei</span><button className="modal-close" onClick={onClose}>×</button></div>{msg&&<div className="alert alert-error">{msg}</div>}<form onSubmit={onSave}><div className="form-row"><Select label="Periode" value={form.period_id} onChange={v=>setForm(f=>({...f,period_id:v,mapping_ids:[]}))} options={periods.map(p=>[p.id,p.label])}/><Select label="Fase" value={form.phase} onChange={v=>setForm(f=>({...f,phase:v,mapping_ids:[],ojc_category_id:''}))} options={['ISC1','OJC'].map(v=>[v,v])}/></div>{form.phase==='OJC'&&<><div className="form-row"><Select label="Target" value={form.target_role} onChange={v=>setForm(f=>({...f,target_role:v}))} options={[['DOSEN','DOSEN'],['NARASUMBER','NARASUMBER']]}/></div><div className="form-group"><label className="form-label">Judul</label><input className="form-input" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} required/></div><div className="form-group"><label className="form-label">Deskripsi</label><textarea className="form-textarea" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/></div></>}{form.phase!=='OJC'&&<Select label="Target" value={form.target_role} onChange={v=>setForm(f=>({...f,target_role:v}))} options={[['DOSEN','DOSEN']]}/>} {form.phase==='OJC'?<Select label="Kategori OJC" value={form.ojc_category_id} onChange={v=>setForm(f=>({...f,ojc_category_id:v}))} options={ojc.map(o=>[o.id,`${o.category_key} — ${o.title}`])}/>:<div className="form-group"><label className="form-label">Survei ISC1 per Angkatan</label><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'.75rem',marginBottom:'.4rem',flexWrap:'wrap'}}><div className="admin-meta-sub">{form.mapping_ids.length}/{mappings.length} dipilih</div><div style={{display:'flex',gap:'.5rem',flexWrap:'wrap',fontSize:'.85rem'}}><button type="button" className="btn btn-ghost btn-sm" onClick={selectAllMappings} disabled={!mappings.length}>Conteng semua</button><button type="button" className="btn btn-ghost btn-sm" onClick={clearAllMappings} disabled={!form.mapping_ids.length}>Reset</button></div></div><div style={{display:'grid',gap:'.35rem',maxHeight:220,overflow:'auto'}}>{mappings.map(m=><label key={m.id} style={{display:'flex',gap:'.45rem',alignItems:'center'}}><input type="checkbox" checked={form.mapping_ids.includes(m.id)} onChange={()=>toggleMapping(m.id)}/><span>{m.class_name} — {m.material_name||m.material_title} — {m.narasumber_name} · {m.bank_title||'Belum ada instrumen'}</span></label>)}{!mappings.length&&<span className="admin-meta-sub">Belum ada survei ISC1 untuk periode ini.</span>}</div></div>}<div className="form-row"><div className="form-group"><label className="form-label">Dibuka</label><input className="form-input" type="datetime-local" value={form.opens_at} onChange={e=>setForm(f=>({...f,opens_at:e.target.value}))}/></div><div className="form-group"><label className="form-label">Ditutup</label><input className="form-input" type="datetime-local" value={form.closes_at} onChange={e=>setForm(f=>({...f,closes_at:e.target.value}))}/></div></div><div className="form-row"><Select label="Status" value={form.is_active} onChange={v=>setForm(f=>({...f,is_active:Number(v)}))} options={[[1,'Aktif'],[0,'Nonaktif']]}/><Select label="Lock Wajib" value={form.lock_required} onChange={v=>setForm(f=>({...f,lock_required:Number(v)}))} options={[[1,'Ya'],[0,'Tidak']]}/></div><Actions onClose={onClose}/></form></div></div>,document.body);}

function Select({label,value,onChange,options}){return <div className="form-group"><label className="form-label">{label}</label><select className="form-select" value={value} onChange={e=>onChange(e.target.value)} required><option value="">Pilih {label}</option>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>;}
function Actions({onClose}){return <div style={{display:'flex',gap:'1rem'}}><button className="btn btn-primary">Simpan</button><button type="button" className="btn btn-ghost" onClick={onClose}>Batal</button></div>;}
