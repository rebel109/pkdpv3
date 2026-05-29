import React,{useEffect,useState}from'react';
import{classesAPI}from'../services/api';

export default function SchedulePage(){
  const[data,setData]=useState({period_id:null,matrices:{}});
  const[loading,setLoading]=useState(true);
  const[tab,setTab]=useState('OJC');

  useEffect(()=>{
    classesAPI.myScheduleMatrix().then(r=>setData(r.data||{period_id:null,matrices:{}})).finally(()=>setLoading(false));
  },[]);

  const matrix=data.matrices?.[tab]||{classes:[],materials:[],cells:{},is_visible:false};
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
  const cohorts=matrixCohorts();

  return(
    <div>
      <div className="ph"><div><h1>Jadwal</h1><p>Jadwal pendampingan OJC dan ISC2 yang sudah ditampilkan admin.</p></div></div>
      <div className="tabs">
        <button className={`tab-btn ${tab==='OJC'?'active':''}`} onClick={()=>setTab('OJC')}>Jadwal OJC</button>
        <button className={`tab-btn ${tab==='ISC2'?'active':''}`} onClick={()=>setTab('ISC2')}>Jadwal ISC2</button>
      </div>
      <div className="card">
        <div className="admin-row-between mb">
          <div>
            <div className="admin-meta-strong">Jadwal {tab}</div>
            <div className="admin-meta-sub">Tampilan jadwal read-only untuk Hari, Tanggal, Jam, Materi, Kel, dan Narasumber.</div>
          </div>
        </div>
        {loading?<div className="empty"><div className="spinner"/><p>Memuat jadwal...</p></div>:!matrix.is_visible?(
          <div className="empty">Jadwal {tab} belum ditampilkan admin.</div>
        ):(
          <div className="tbl-wrap admin-matrix-wrap">
            <table className="admin-matrix-schedule">
              <thead>
                <tr>
                  <th rowSpan={2}>Hari</th><th rowSpan={2}>Tanggal</th><th rowSpan={2}>Jam</th><th rowSpan={2}>Materi</th>
                  {cohorts.map(g=><th key={g.key} colSpan={2} className="admin-matrix-cohort-head">{g.label}</th>)}
                </tr>
                <tr>{cohorts.map(g=><React.Fragment key={g.key}><th>Kel</th><th>Narasumber</th></React.Fragment>)}</tr>
              </thead>
              <tbody>
                {(matrix.materials||[]).map((m,idx)=><tr key={m.key}>
                  <td>{formatSlotDay(m.slot?.slot_date)}</td>
                  <td>{formatSlotDate(m.slot?.slot_date)}</td>
                  <td>{formatSlotTime(m)}</td>
                  <td className="admin-matrix-material-title"><strong>{idx+1}. {m.title}</strong></td>
                  {cohorts.map(g=>{
                    const classNames=g.classes.map(c=>c.name).join('\n');
                    const values=g.classes.map(c=>matrixCell(m.key,c.id)||'—');
                    const names=values.join('\n');
                    const hasNames=names.replaceAll('—','').trim();
                    const isMulti=values.some(hasMultipleNames);
                    return <React.Fragment key={g.key}><td className="admin-matrix-kel">{classNames}</td><td className={isMulti?'admin-matrix-multi':hasNames?'admin-matrix-filled':'admin-matrix-empty'}>{names}</td></React.Fragment>;
                  })}
                </tr>)}
                {!(matrix.materials||[]).length&&<tr><td colSpan={(cohorts.length*2)+4} className="empty">Belum ada jadwal {tab} untuk akun ini.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
