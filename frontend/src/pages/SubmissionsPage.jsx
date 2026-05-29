import React,{useEffect,useMemo,useState}from'react';
import{Link}from'react-router-dom';
import{submissionsAPI}from'../services/api';
import{useAuth}from'../context/AuthContext';
import StatusBadge from'../components/StatusBadge';

export default function SubmissionsPage(){
  const{user}=useAuth();
  const[subs,setSubs]=useState([]);
  const[loading,setLoading]=useState(true);
  const[phase,setPhase]=useState('');
  const[status,setStatus]=useState('');

  const load=()=>{
    const p={};
    if(phase)p.phase=phase;
    if(status)p.status=status;
    submissionsAPI.getAll(p).then(r=>setSubs(r.data)).finally(()=>setLoading(false));
  };
  useEffect(()=>{load();},[phase,status]);

  const isNS=user?.role==='NARASUMBER';
  const isAdmin=user?.role==='ADMIN';
  const isDosen=user?.role==='DOSEN';

  const groupedSubs=useMemo(()=>{
    if(!isNS)return[];
    const map=new Map();
    subs.forEach(s=>{
      const num=Number(s.cohort_no);
      const hasCohort=Number.isFinite(num)&&num>0;
      const key=hasCohort?String(num):'uncategorized';
      if(!map.has(key)){
        map.set(key,{
          key,
          sortValue:hasCohort?num:Number.MAX_SAFE_INTEGER,
          label:hasCohort?`Angkatan ${num}`:'Tanpa Angkatan',
          items:[]
        });
      }
      map.get(key).items.push(s);
    });
    return Array.from(map.values()).sort((a,b)=>a.sortValue-b.sortValue||a.label.localeCompare(b.label));
  },[isNS,subs]);

  const isRemedialAwaitingSubmission=s=>s.status==='remedial_open';
  const remedialPendingSubmission=subs.filter(isRemedialAwaitingSubmission);

  // Hitung ringkasan untuk narasumber
  const pending=subs.filter(s=>s.status==='submitted').length;
  const revision=subs.filter(s=>s.status==='revision').length;
  const approved=subs.filter(s=>s.status==='approved').length;
  const remedial=subs.filter(s=>String(s.status||'').startsWith('remedial_')).length;

  if(loading)return<div className="spinner"/>;

  return(
    <div>
      <div className="ph">
        <div>
          <h1>{isNS?'Evaluasi Tugas Dosen':isDosen?'Pengumpulan Tugas Saya':'Semua Pengumpulan'}</h1>
          <p>{isNS?'Tugas dari dosen yang perlu Anda review dan nilai':isDosen?'Riwayat semua tugas yang sudah dikumpulkan':'Monitoring semua pengumpulan tugas'}</p>
        </div>
      </div>

      {/* Ringkasan untuk narasumber */}
      {isNS&&(
        <div className="stats-grid" style={{marginBottom:'1.25rem'}}>
          <div className="stat-card accent" style={{cursor:'pointer'}} onClick={()=>{setStatus('submitted');setPhase('');}}>
            <div className="stat-val">{pending}</div>
            <div className="stat-lbl">Menunggu Review</div>
          </div>
          <div className="stat-card" style={{borderTopColor:'var(--warning)',cursor:'pointer'}} onClick={()=>{setStatus('revision');setPhase('');}}>
            <div className="stat-val">{revision}</div>
            <div className="stat-lbl">Sedang Revisi</div>
          </div>
          <div className="stat-card success" style={{cursor:'pointer'}} onClick={()=>{setStatus('approved');setPhase('');}}>
            <div className="stat-val">{approved}</div>
            <div className="stat-lbl">Disetujui</div>
          </div>
          <div className="stat-card" style={{borderTopColor:'var(--danger)',cursor:'pointer'}} onClick={()=>{setStatus('remedial_submitted');setPhase('');}}>
            <div className="stat-val">{remedial}</div>
            <div className="stat-lbl">Remedial</div>
          </div>
          <div className="stat-card info" style={{cursor:'pointer'}} onClick={()=>{setStatus('');setPhase('');}}>
            <div className="stat-val">{subs.length}</div>
            <div className="stat-lbl">Total</div>
          </div>
        </div>
      )}

      {isNS&&remedialPendingSubmission.length>0&&(
        <div className="alert alert-warning" style={{marginBottom:'1.25rem'}}>
          Ada {remedialPendingSubmission.length} tugas remidial yang belum dikumpulkan peserta. Narasumber belum bisa meninjau sampai peserta mengunggah tugas remidinya.
        </div>
      )}

      {/* Filter */}
      <div style={{display:'flex',gap:'.5rem',marginBottom:'1.25rem',flexWrap:'wrap',alignItems:'center'}}>
        <span style={{fontSize:'.8rem',color:'var(--muted)',fontWeight:600}}>FASE:</span>
        {(isNS?['','OJC','ISC2']:['','ISC1','OJC','ISC2']).map(p=>(
          <button key={p} className={`btn btn-sm ${phase===p?'btn-primary':'btn-outline'}`} onClick={()=>setPhase(p)}>
            {p||'Semua'}
          </button>
        ))}
        <span style={{margin:'0 .25rem',color:'var(--border)'}}>|</span>
        <span style={{fontSize:'.8rem',color:'var(--muted)',fontWeight:600}}>STATUS:</span>
        {(isNS?['']:['','not_submitted','submitted','reviewed','revision','approved','remedial_open','remedial_submitted','remedial_reviewed','remedial_approved']).map(s=>(
          <button key={s} className={`btn btn-sm ${status===s?'btn-accent':'btn-ghost'}`} onClick={()=>setStatus(s)}>
            {s||'Semua'}
            {s==='submitted'&&pending>0&&isNS&&(
              <span style={{marginLeft:'.3rem',background:'var(--danger)',color:'#fff',borderRadius:10,padding:'0 .35rem',fontSize:'.68rem',fontWeight:700}}>
                {pending}
              </span>
            )}
          </button>
        ))}
        {(phase||status)&&(
          <button className="btn btn-ghost btn-sm" onClick={()=>{setPhase('');setStatus('');}}>✕ Reset</button>
        )}
      </div>

      {/* Tabel */}
      {subs.length===0?(
        <div className="card">
          <div className="empty">
            <div className="empty-icon">{isNS?'📋':'📤'}</div>
            <p>
              {isNS&&!phase&&!status?'Tidak ada tugas dari dosen di kelas Anda. Pastikan Admin sudah menugaskan Anda ke kelas.':
               isNS?'Tidak ada pengumpulan dengan filter ini.':
               'Belum ada pengumpulan.'}
            </p>
            {isNS&&!phase&&!status&&(
              <p style={{fontSize:'.82rem',marginTop:'.5rem',color:'var(--muted)'}}>
                Hubungi Admin untuk memastikan Anda sudah ditugaskan ke kelas dan dosen sudah bergabung ke kelas tersebut.
              </p>
            )}
          </div>
        </div>
      ):isNS?(
        groupedSubs.map(group=>(
          <div key={group.key} className="admin-phase-section">
            <div className="admin-phase-head">
              <div className="admin-phase-title-wrap">
                <span className="badge badge-ISC1">NS</span>
                <div>
                  <div className="admin-phase-title">{group.label}</div>
                  <div className="admin-phase-desc">Evaluasi tugas peserta untuk angkatan ini</div>
                </div>
              </div>
              <span className="admin-phase-count">{group.items.length} pengumpulan</span>
            </div>
            <div className="card">
              <div className="tbl-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Nama Dosen</th>
                      <th>Tugas</th>
                      <th>Fase</th>
                      <th>Kelas</th>
                      <th>Status</th>
                      <th>Nilai</th>
                      <th>Tanggal</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.items.map((s,i)=>{
                      const remedialAwaitingSubmission=isRemedialAwaitingSubmission(s);
                      return(
                      <tr key={s.id||`${s.user_id}-${s.task_id}-${i}`} style={{
                        background:s.status==='submitted'?'#fffbeb':remedialAwaitingSubmission?'#fff7ed':'transparent'
                      }}>
                        <td style={{fontWeight:500}}>
                          {s.dosen_name}
                          {s.status==='submitted'&&(
                            <span style={{marginLeft:'.4rem',fontSize:'.7rem',background:'var(--accent)',color:'#fff',borderRadius:4,padding:'1px 5px',fontWeight:700}}>
                              BARU
                            </span>
                          )}
                          {remedialAwaitingSubmission&&(
                            <span style={{marginLeft:'.4rem',fontSize:'.7rem',background:'var(--warning)',color:'#fff',borderRadius:4,padding:'1px 5px',fontWeight:700}}>
                              MENUNGGU REMIDI
                            </span>
                          )}
                        </td>
                        <td style={{maxWidth:220,fontSize:'.875rem'}}>{s.task_title}</td>
                        <td><span className={`badge badge-${s.phase}`}>{s.phase}</span></td>
                        <td style={{fontSize:'.82rem',color:'var(--muted)'}}>{s.class_name||'—'}</td>
                        <td>
                          <StatusBadge status={s.status}/>
                          {remedialAwaitingSubmission&&(
                            <div style={{marginTop:'.35rem',fontSize:'.73rem',lineHeight:1.35,color:'#9a3412',fontWeight:600}}>
                              Peserta belum kumpulkan tugas remidi.
                            </div>
                          )}
                        </td>
                        <td style={{fontWeight:700,color:(s.effective_final_score??s.final_score)>=70?'var(--success)':(s.effective_final_score??s.final_score)?'var(--danger)':'var(--muted)'}}>
                          {s.effective_final_score!=null?s.effective_final_score:s.final_score!=null?s.final_score:'—'}
                        </td>
                        <td style={{fontSize:'.8rem',color:'var(--muted)',whiteSpace:'nowrap'}}>
                          {s.submitted_at?new Date(s.submitted_at).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'—'}
                        </td>
                        <td>
                          {s.id?(
                            <Link to={`/submissions/${s.id}`}
                              className={`btn btn-sm ${
                                s.status==='submitted'
                                  ?'btn-primary'
                                  :remedialAwaitingSubmission
                                    ?'btn-outline'
                                    :String(s.status||'').startsWith('remedial_')
                                      ?'btn-danger'
                                      :'btn-outline'
                              }`}>
                              {s.status==='submitted'
                                ?'📋 Review'
                                :remedialAwaitingSubmission
                                  ?'Menunggu Upload'
                                  :String(s.status||'').startsWith('remedial_')
                                    ?'Remidial'
                                    :'Detail'}
                            </Link>
                          ):(
                            <span className="btn btn-sm btn-ghost" style={{pointerEvents:'none',opacity:.7}}>Belum kumpul</span>
                          )}
                        </td>
                      </tr>
                    )})}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ))
      ):(
        <div className="card">
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  {!isDosen&&<th>Nama Dosen</th>}
                  <th>Tugas</th>
                  <th>Fase</th>
                  <th>Kelas</th>
                  <th>Status</th>
                  {(isNS||isAdmin)&&<th>Nilai</th>}
                  <th>Tanggal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {subs.map(s=>(
                  <tr key={s.id} style={{
                    background: s.status==='submitted'&&isNS ? '#fffbeb' : 'transparent'
                  }}>
                    {!isDosen&&(
                      <td style={{fontWeight:500}}>
                        {s.dosen_name}
                        {s.status==='submitted'&&isNS&&(
                          <span style={{marginLeft:'.4rem',fontSize:'.7rem',background:'var(--accent)',color:'#fff',borderRadius:4,padding:'1px 5px',fontWeight:700}}>
                            BARU
                          </span>
                        )}
                      </td>
                    )}
                    <td style={{maxWidth:220,fontSize:'.875rem'}}>{s.task_title}</td>
                    <td><span className={`badge badge-${s.phase}`}>{s.phase}</span></td>
                    <td style={{fontSize:'.82rem',color:'var(--muted)'}}>{s.class_name||'—'}</td>
                    <td><StatusBadge status={s.status}/></td>
                    {(isNS||isAdmin)&&(
                      <td style={{fontWeight:700,color:(s.effective_final_score??s.final_score)>=70?'var(--success)':(s.effective_final_score??s.final_score)?'var(--danger)':'var(--muted)'}}>
                        {s.effective_final_score!=null?s.effective_final_score:s.final_score!=null?s.final_score:'—'}
                      </td>
                    )}
                    <td style={{fontSize:'.8rem',color:'var(--muted)',whiteSpace:'nowrap'}}>
                      {new Date(s.submitted_at).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}
                    </td>
                    <td>
                      <Link to={`/submissions/${s.id}`}
                        className={`btn btn-sm ${
                          s.status==='submitted'&&isNS
                            ?'btn-primary'
                            :(isNS&&String(s.status||'').startsWith('remedial_'))||(!isNS&&s.status==='remedial_open')
                              ?'btn-danger'
                              :'btn-outline'
                        }`}>
                        {isNS&&s.status==='submitted'
                          ?'📋 Review'
                          :(isNS&&String(s.status||'').startsWith('remedial_'))||(!isNS&&s.status==='remedial_open')
                            ?'Remidial'
                            :'Detail'}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
