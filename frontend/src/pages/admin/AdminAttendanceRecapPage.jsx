import React,{useEffect,useMemo,useState}from'react';
import{attendanceAPI,classesAPI,periodAPI}from'../../services/api';

const escapeHtml=value=>String(value??'—').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const formatDateTime=dt=>dt?new Date(dt).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
const safeFilePart=value=>String(value||'semua').replace(/[^a-zA-Z0-9-_]/g,'_');
const formatAttendanceExportName=target=>`rekap-absensi-${safeFilePart(target)}-${new Date().toISOString().slice(0,10)}.pdf`;
const openPrintPopup=html=>{const w=window.open('','_blank');if(!w)return false;w.document.open();w.document.write(html);w.document.close();return true;};
const buildAttendanceExportHtml=({rows,periodLabel,phaseLabel,classLabel,roleLabel,targetLabel})=>{
  const bodyRows=rows.map((person,index)=>`<tr><td class="no">${index+1}</td><td>${escapeHtml(person.role==='DOSEN'?'Peserta':'Narasumber')}</td><td>${escapeHtml(person.name)}</td><td>${escapeHtml(person.cohort_no?`Angkatan ${person.cohort_no}`:'—')}</td><td>${escapeHtml((person.class_name||person.selected_class_name)?`${person.class_name||person.selected_class_name}${(person.class_phase||person.selected_class_phase)?` — ${person.class_phase||person.selected_class_phase}`:''}`:'—')}</td><td>${escapeHtml(`${person.attendedCount}/${person.totalTasks} hadir`)}</td></tr>`).join('');
  return `<!doctype html><html><head><title>Rekap Absensi</title><style>@page{size:A4 landscape;margin:14mm 12mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#172033;margin:0;font-size:12px;background:#fff}.sheet{border:1px solid #d7e3f4;border-radius:18px;overflow:hidden;box-shadow:0 12px 32px rgba(30,64,175,.08)}.header{padding:22px 26px;background:linear-gradient(135deg,#0f5f8f 0%,#1db6e7 55%,#dff7ff 100%);color:#fff;position:relative}.header:after{content:"";position:absolute;right:-42px;top:-50px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.18)}.eyebrow{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.16em;opacity:.9;margin-bottom:7px}h1{font-size:22px;margin:0 0 7px;text-transform:uppercase;letter-spacing:.03em;line-height:1.2}.subtitle{font-size:12px;opacity:.92;max-width:560px;line-height:1.5}.meta{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;padding:14px 18px;background:#f7fbff;border-bottom:1px solid #d7e3f4}.meta-card{padding:10px 12px;border:1px solid #dbeafe;border-radius:12px;background:#fff}.meta-label{font-size:9px;color:#64748b;text-transform:uppercase;letter-spacing:.08em;font-weight:800;margin-bottom:4px}.meta-value{font-size:11px;color:#0f172a;font-weight:700;line-height:1.35}.content{padding:18px}.table-title{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;color:#334155;font-size:11px}.table-title strong{font-size:13px;color:#0f172a}table{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden}th,td{padding:10px 11px;vertical-align:top;line-height:1.4;border-right:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0}th:last-child,td:last-child{border-right:0}tbody tr:last-child td{border-bottom:0}th{background:#123f5c;color:#fff;text-align:left;font-weight:800;font-size:11px;text-transform:uppercase;letter-spacing:.04em}tbody tr:nth-child(even){background:#f8fafc}tbody tr:nth-child(odd){background:#fff}.no{width:44px;text-align:center;font-weight:700;color:#0f5f8f}th.no{color:#fff;text-align:center}.footer{padding:11px 18px;background:#f8fafc;color:#64748b;font-size:10px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;gap:10px}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}.sheet{box-shadow:none}button{display:none}}</style></head><body><div class="sheet"><div class="header"><div class="eyebrow">Rekap Absensi PKDP</div><h1>Rekap Absensi</h1><div class="subtitle">Daftar kehadiran sesuai filter aktif pada halaman rekap absensi.</div></div><div class="meta"><div class="meta-card"><div class="meta-label">Periode</div><div class="meta-value">${escapeHtml(periodLabel)}</div></div><div class="meta-card"><div class="meta-label">Fase</div><div class="meta-value">${escapeHtml(phaseLabel)}</div></div><div class="meta-card"><div class="meta-label">Kelas</div><div class="meta-value">${escapeHtml(classLabel)}</div></div><div class="meta-card"><div class="meta-label">Role</div><div class="meta-value">${escapeHtml(roleLabel)}</div></div><div class="meta-card"><div class="meta-label">Target Export</div><div class="meta-value">${escapeHtml(targetLabel)}</div></div></div><div class="content"><div class="table-title"><strong>Daftar Kehadiran</strong><span>Total: ${rows.length} data</span></div><table><thead><tr><th class="no">No</th><th>Role</th><th>Nama</th><th>Angkatan</th><th>Kelas</th><th>Ringkasan Kehadiran</th></tr></thead><tbody>${bodyRows}</tbody></table></div><div class="footer"><span>Dicetak dari Sistem PKDP</span><span>${escapeHtml(new Date().toLocaleString('id-ID',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}))}</span></div></div><script>window.addEventListener('load',()=>{document.title=${JSON.stringify(formatAttendanceExportName('export'))};window.print();setTimeout(()=>window.close(),300);});</script></body></html>`;
};


const getTaskSchedule=(task)=>{
  if(task.task_type==='PRETEST') return {open:task.pretest_open,close:task.pretest_close};
  if(task.task_type==='POSTTEST') return {open:task.posttest_open,close:task.posttest_close};
  return {open:task.upload_open,close:task.upload_close};
};

const getTaskLabel=task=>{
  const phaseLabel=task.phase?`[${task.phase}] `:'';
  return `${phaseLabel}${task.material_name}`;
};

const buildAttendanceSummary=(rows,tasks)=>{
  const grouped=new Map();

  rows.forEach(row=>{
    const key=`${row.role}-${row.user_id}`;
    if(!grouped.has(key)){
      grouped.set(key,{
        key,
        user_id:row.user_id,
        role:row.role,
        name:row.name,
        cohort_no:row.cohort_no,
        class_name:row.class_name,
        class_phase:row.class_phase,
        selected_class_id:row.selected_class_id,
        selected_class_name:row.selected_class_name,
        selected_class_phase:row.selected_class_phase,
        attendanceByTask:new Map(),
        classKeys:new Set()
      });
    }
    const person=grouped.get(key);
    person.attendanceByTask.set(String(row.task_id),row);
    if(row.class_name) person.classKeys.add(`${row.class_name}::${row.class_phase||''}`);
    if(row.selected_class_name) person.classKeys.add(`${row.selected_class_name}::${row.selected_class_phase||''}`);
    if(!person.class_name&&row.class_name){
      person.class_name=row.class_name;
      person.class_phase=row.class_phase;
    }
    if(!person.selected_class_name&&row.selected_class_name){
      person.selected_class_id=row.selected_class_id;
      person.selected_class_name=row.selected_class_name;
      person.selected_class_phase=row.selected_class_phase;
    }
    if((!person.cohort_no||person.cohort_no===null)&&row.cohort_no) person.cohort_no=row.cohort_no;
  });

  return Array.from(grouped.values())
    .map(person=>{
      const details=tasks
        .filter(task=>{
          if(person.role==='DOSEN'&&task.phase==='ISC1') return true;
          if(!task.class_name) return false;
          return person.classKeys.has(`${task.class_name}::${filterClassPhase(task)||''}`);
        })
        .map(task=>{
          const taskIds=task.task_ids?.length?task.task_ids:[task.task_id];
          const attendance=taskIds.map(id=>person.attendanceByTask.get(String(id))).find(Boolean);
          return{
            task_id:task.task_id,
            label:getTaskLabel(task),
            attended:Boolean(attendance),
            attended_at:attendance?.attended_at||null
          };
        });
      return{
        ...person,
        attendedCount:details.filter(item=>item.attended).length,
        totalTasks:details.length,
        details
      };
    })
    .sort((a,b)=>a.name.localeCompare(b.name,'id-ID')||a.role.localeCompare(b.role,'id-ID'));
};

const filterClassPhase=task=>task.phase==='ISC1'?'ISC1':task.phase==='OJC'?'OJC':task.phase==='ISC2'?'ISC2':null;

export default function AdminAttendanceRecapPage(){
  const[periods,setPeriods]=useState([]);
  const[classes,setClasses]=useState([]);
  const[data,setData]=useState({rows:[],tasks:[]});
  const[loading,setLoading]=useState(false);
  const[togglingId,setTogglingId]=useState(null);
  const[exportingPdf,setExportingPdf]=useState(false);
  const[isTaskControlOpen,setIsTaskControlOpen]=useState(false);
  const[filter,setFilter]=useState({period_id:'',phase:'',class_id:'',role:''});
  const[exportFilter,setExportFilter]=useState({target:'all',material_task_id:''});

  useEffect(()=>{periodAPI.getAll().then(r=>{
    const list=r.data||[];
    setPeriods(list);
    const active=list.find(p=>p.is_active);
    if(active) setFilter(f=>f.period_id?f:{...f,period_id:String(active.id)});
  });},[]);

  useEffect(()=>{
    if(!filter.period_id){setClasses([]);return;}
    classesAPI.getAll({period_id:filter.period_id, ...(filter.phase?{phase:filter.phase}:{})}).then(r=>setClasses(r.data||[]));
  },[filter.period_id,filter.phase]);

  const params=useMemo(()=>{
    const p={};
    if(filter.period_id)p.period_id=filter.period_id;
    if(filter.phase)p.phase=filter.phase;
    if(filter.class_id)p.class_id=filter.class_id;
    if(filter.role)p.role=filter.role;
    return p;
  },[filter]);

  const load=()=>{
    setLoading(true);
    attendanceAPI.adminRecap(params).then(r=>setData(r.data||{rows:[],tasks:[]})).finally(()=>setLoading(false));
  };

  useEffect(()=>{if(filter.period_id) load();},[params.period_id,params.phase,params.class_id,params.role]);

  const attendanceSummary=useMemo(()=>buildAttendanceSummary(data.rows||[],data.tasks||[]),[data.rows,data.tasks]);

  const toggleOverride=async(task)=>{
    try{
      setTogglingId(task.task_id);
      await attendanceAPI.setOverride(task.task_id,!task.is_open_override);
      load();
    }catch(e){
      alert(e.response?.data?.message||'Gagal mengubah status absensi');
    }finally{setTogglingId(null);}
  };

  const exportPdf=()=>{
    try{
      setExportingPdf(true);
      const periodLabel=periods.find(p=>String(p.id)===String(filter.period_id))?.label||'Semua Periode';
      const phaseLabel=filter.phase||'Semua Fase';
      const classLabel=classes.find(c=>String(c.id)===String(filter.class_id))?.name||'Semua Kelas';
      const roleLabel=filter.role==='DOSEN'?'Peserta':filter.role==='NARASUMBER'?'Narasumber':'Peserta & Narasumber';
      const targetLabel=exportFilter.target==='peserta'?'Peserta saja':exportFilter.target==='narasumber'?'Narasumber saja':exportFilter.target==='all-materials'?'Semua materi':exportFilter.target==='material'?(data.tasks||[]).find(task=>String(task.task_id)===String(exportFilter.material_task_id))?.material_name||'Per materi tertentu':'Semua data';
      let rows=attendanceSummary;
      if(exportFilter.target==='peserta') rows=attendanceSummary.filter(person=>person.role==='DOSEN');
      if(exportFilter.target==='narasumber') rows=attendanceSummary.filter(person=>person.role==='NARASUMBER');
      if(exportFilter.target==='material'&&exportFilter.material_task_id){
        rows=attendanceSummary.map(person=>({
          ...person,
          details:person.details.filter(item=>String(item.task_id)===String(exportFilter.material_task_id)),
        })).map(person=>({
          ...person,
          attendedCount:person.details.filter(item=>item.attended).length,
          totalTasks:person.details.length,
        })).filter(person=>person.totalTasks>0);
      }
      const html=buildAttendanceExportHtml({rows,periodLabel,phaseLabel,classLabel,roleLabel,targetLabel});
      if(!openPrintPopup(html)) return alert('Popup diblokir. Izinkan popup untuk export PDF.');
    }finally{setExportingPdf(false);}
  };

  return(
    <div>
      <div className="ph">
        <div>
          <h1>Rekap Absensi</h1>
          <p>Rekap absensi peserta dan narasumber berdasarkan materi dan kelas.</p>
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:'.75rem',marginBottom:'1rem'}}>
        <select className="form-select" value={filter.period_id} onChange={e=>setFilter(f=>({...f,period_id:e.target.value,class_id:''}))}>
          <option value="">Pilih Periode</option>
          {periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <select className="form-select" value={filter.phase} onChange={e=>setFilter(f=>({...f,phase:e.target.value,class_id:''}))}>
          <option value="">Semua Fase</option>
          <option value="ISC1">ISC1</option>
          <option value="OJC">OJC</option>
          <option value="ISC2">ISC2</option>
        </select>
        <select className="form-select" value={filter.class_id} onChange={e=>setFilter(f=>({...f,class_id:e.target.value}))}>
          <option value="">Semua Kelas</option>
          {classes.map(c=><option key={c.id} value={c.id}>{c.name}{c.phase?` — ${c.phase}`:''}</option>)}
        </select>
        <select className="form-select" value={filter.role} onChange={e=>setFilter(f=>({...f,role:e.target.value}))}>
          <option value="">Peserta & Narasumber</option>
          <option value="DOSEN">Peserta</option>
          <option value="NARASUMBER">Narasumber</option>
        </select>
      </div>

      <div className="card" style={{marginBottom:'1rem'}}>
        <div className="attendance-section-head">
          <div>
            <div className="card-title">Ekspor Rekap Absensi PDF</div>
            <div style={{fontSize:'.82rem',color:'var(--muted)'}}>Format PDF berisi ringkasan dan detail kehadiran sesuai filter aktif.</div>
          </div>
          <button type="button" className="btn btn-primary btn-sm" disabled={exportingPdf||!data.tasks?.length} onClick={exportPdf}>
            {exportingPdf?'Mengekspor...':'Ekspor PDF'}
          </button>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'minmax(180px,240px) 1fr',gap:'.75rem',marginTop:'.85rem'}}>
          <select className="form-select" value={exportFilter.target} onChange={e=>setExportFilter(f=>({...f,target:e.target.value,material_task_id:e.target.value==='material'?f.material_task_id:''}))}>
            <option value="all">Semua data</option>
            <option value="peserta">Peserta saja</option>
            <option value="narasumber">Narasumber saja</option>
            <option value="all-materials">Semua materi</option>
            <option value="material">Per materi tertentu</option>
          </select>
          {exportFilter.target==='material'?(
            <select className="form-select" value={exportFilter.material_task_id} onChange={e=>setExportFilter(f=>({...f,material_task_id:e.target.value}))}>
              <option value="">Pilih materi</option>
              {(data.tasks||[]).map(task=><option key={task.task_id} value={task.task_id}>{getTaskLabel(task)}{task.class_name?` — ${task.class_name}`:''}</option>)}
            </select>
          ):(
            <div style={{display:'flex',alignItems:'center',fontSize:'.82rem',color:'var(--muted)'}}>Mengikuti filter periode, fase, kelas, dan role di atas.</div>
          )}
        </div>
      </div>

      <div className="card" style={{marginBottom:'1rem'}}>
        <div className="attendance-section-head">
          <div className="card-title">Kontrol Absensi per Materi</div>
          <button type="button" className="btn btn-outline btn-sm" onClick={()=>setIsTaskControlOpen(v=>!v)}>
            {isTaskControlOpen?'Tutup':'Buka'}
          </button>
        </div>
        {isTaskControlOpen&&(
          loading?<div className="spinner"/>:data.tasks?.length?(
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Materi</th>
                    <th>Angkatan</th>
                    <th>Kelas</th>
                    <th>Jadwal</th>
                    <th>Status</th>
                    <th>Peserta</th>
                    <th>Narasumber</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.tasks.map(task=>{
                    const statusLabel=task.is_open_override?'Dibuka admin':task.is_open?'Aktif otomatis':'Tertutup';
                    const schedule=getTaskSchedule(task);
                    return(
                      <tr key={task.task_id}>
                        <td>{task.material_name}</td>
                        <td>{task.cohort_no?`Angkatan ${task.cohort_no}`:'—'}</td>
                        <td>{task.class_name||'—'}</td>
                        <td>
                          <div>{formatDateTime(schedule.open)}</div>
                          <div>{formatDateTime(schedule.close)}</div>
                        </td>
                        <td>{statusLabel}</td>
                        <td>{task.peserta_hadir}</td>
                        <td>{task.narasumber_hadir}</td>
                        <td>
                          <button className="btn btn-outline btn-sm" disabled={togglingId===task.task_id} onClick={()=>toggleOverride(task)}>
                            {togglingId===task.task_id?'Menyimpan...':task.is_open_override?'Kembalikan Otomatis':'Buka Admin'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ):(<div className="empty"><div className="empty-icon">🗓️</div><p>Belum ada materi absensi pada filter ini.</p></div>)
        )}
      </div>

      <div className="card">
        <div className="card-title">Data Kehadiran</div>
        {loading?<div className="spinner"/>:attendanceSummary.length?(
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Nama</th>
                  <th>Angkatan</th>
                  <th>Kelas</th>
                  <th>Ringkasan</th>
                  <th>Detail Kehadiran</th>
                </tr>
              </thead>
              <tbody>
                {attendanceSummary.map(person=>
                  <tr key={person.key}>
                    <td>{person.role==='DOSEN'?'Peserta':'Narasumber'}</td>
                    <td>{person.name}</td>
                    <td>{person.cohort_no?`Angkatan ${person.cohort_no}`:'—'}</td>
                    <td>{(person.class_name||person.selected_class_name)?`${person.class_name||person.selected_class_name}${(person.class_phase||person.selected_class_phase)?` — ${person.class_phase||person.selected_class_phase}`:''}`:'—'}</td>
                    <td>{person.attendedCount}/{person.totalTasks} hadir</td>
                    <td>
                      {person.details.length?(
                        <details>
                          <summary>Lihat detail</summary>
                          <div style={{display:'grid',gap:'.5rem',marginTop:'.5rem'}}>
                            {person.details.map(item=>
                              <div key={`${person.key}-${item.task_id}`} style={{padding:'.5rem .75rem',border:'1px solid var(--line)',borderRadius:'10px'}}>
                                <div style={{fontWeight:600}}>{item.label}</div>
                                <div style={{color:item.attended?'var(--success)':'var(--muted)'}}>{item.attended?'Sudah hadir':'Belum hadir'}</div>
                                {item.attended&&<div style={{fontSize:'.875rem',color:'var(--muted)'}}>{formatDateTime(item.attended_at)}</div>}
                              </div>
                            )}
                          </div>
                        </details>
                      ):'—'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ):(<div className="empty"><div className="empty-icon">🧾</div><p>Belum ada data absensi.</p></div>)}
      </div>
    </div>
  );
}
