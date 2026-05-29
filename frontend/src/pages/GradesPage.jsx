import React,{useEffect,useState}from'react';
import{useAuth}from'../context/AuthContext';
import{gradesAPI}from'../services/api';

export default function GradesPage(){
  const{user}=useAuth();
  const[data,setData]=useState(null);
  const[loading,setLoading]=useState(true);
  const[error,setError]=useState(false);

  const hasNoGrades=data&&!data.mcq?.length&&!data.grades?.length;

  useEffect(()=>{
    if(!user?.id) return;
    setLoading(true);
    setError(false);
    gradesAPI.summary(user.id)
      .then(r=>setData(r.data))
      .catch(()=>setError(true))
      .finally(()=>setLoading(false));
  },[user?.id]);

  if(loading)return<div className="spinner"/>;
  if(error||!data)return<div className="alert alert-error">Gagal memuat data nilai</div>;
  if(hasNoGrades)return<div className="empty"><div className="empty-icon">🎯</div><p>Nilai belum ada</p></div>;

  const{grades,mcq,recap}=data;

  const scoreColor=s=>s==null?'var(--muted)':s>=91?'var(--success)':s>=76?'var(--primary)':s>=61?'var(--warning)':'var(--danger)';

  const componentShortLabel=(k)=>({
    OJC_RPS_INSTRUMEN:'RPS + Instrumen',
    OJC_VIDEO_PEMBELAJARAN_PRAKTIK:'Video pembelajaran + praktik',
    OJC_ARTIKEL_ILMIAH:'Artikel ilmiah',
    OJC_KONTEN_MODERASI:'Konten moderasi',
    ISC2_VIDEO_PRAKTIK:'Video praktik',
    ISC2_ARTIKEL_SUBMITTED:'Artikel submitted'
  }[k]||k);

  return(
    <div>
      <div className="ph"><div><h1>Rekap Nilai</h1><p>Nilai seluruh fase program PKDP</p></div></div>

      {/* Ringkasan Kelulusan */}
      <div className="card" style={{marginBottom:'1.5rem'}}>
        <div className="card-title" style={{marginBottom:'1rem'}}>📌 Ringkasan Kelulusan</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:'.75rem'}}>
          <div style={{padding:'.9rem',background:'var(--bg)',borderRadius:'var(--radius)'}}>
            <div style={{fontSize:'.75rem',color:'var(--muted)'}}>ISC1</div>
            <div style={{fontSize:'1.3rem',fontWeight:700,color:scoreColor(recap?.isc1?.score)}}>{recap?.isc1?.score!=null?recap.isc1.score:'—'}</div>
            <div style={{fontSize:'.72rem',color:'var(--muted)'}}>Pretest: {recap?.isc1?.pretest_score!=null?recap.isc1.pretest_score:'—'} · Posttest: {recap?.isc1?.posttest_score!=null?recap.isc1.posttest_score:'—'}</div>
          </div>
          <div style={{padding:'.9rem',background:'var(--bg)',borderRadius:'var(--radius)'}}>
            <div style={{fontSize:'.75rem',color:'var(--muted)'}}>OJC</div>
            <div style={{fontSize:'1.3rem',fontWeight:700,color:scoreColor(recap?.ojc?.score)}}>{recap?.ojc?.score!=null?recap.ojc.score:'—'}</div>
          </div>
          <div style={{padding:'.9rem',background:'var(--bg)',borderRadius:'var(--radius)'}}>
            <div style={{fontSize:'.75rem',color:'var(--muted)'}}>ISC2</div>
            <div style={{fontSize:'1.3rem',fontWeight:700,color:scoreColor(recap?.isc2?.score)}}>{recap?.isc2?.score!=null?recap.isc2.score:'—'}</div>
          </div>
          <div style={{padding:'.9rem',background:'var(--bg)',borderRadius:'var(--radius)'}}>
            <div style={{fontSize:'.75rem',color:'var(--muted)'}}>NK Akhir</div>
            <div style={{fontSize:'1.3rem',fontWeight:700,color:scoreColor(recap?.nk_final)}}>{recap?.nk_final!=null?recap.nk_final:'—'}</div>
            <div style={{fontSize:'.72rem',color:'var(--muted)'}}>{recap?.predikat||'—'}</div>
          </div>
        </div>
      </div>

      {/* ISC1 MCQ */}
      {mcq?.length>0&&<div className="card" style={{marginBottom:'1.5rem'}}>
        <div className="card-title">📝 ISC1 — Pretest & Posttest</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:'1rem'}}>
          {mcq.map(m=>(
            <div key={m.task_id} style={{padding:'1rem',background:'var(--bg)',borderRadius:'var(--radius)',textAlign:'center'}}>
              <div style={{fontSize:'2rem',fontWeight:700,color:scoreColor(m.score)}}>{m.score}</div>
              <div style={{fontSize:'.8rem',fontWeight:600,color:'var(--muted)',marginTop:'.25rem'}}>{m.task_type}</div>
              <div style={{fontSize:'.78rem',color:'var(--muted)',marginTop:'.15rem'}}>{m.correct_q||0}/{m.total_q} benar</div>
              <div style={{fontSize:'.8rem',marginTop:'.25rem'}}>{m.title}</div>
            </div>
          ))}
        </div>
      </div>}

      {/* OJC & ISC2 */}
      {['OJC','ISC2'].map(phase=>{
        const rows=grades?.filter(g=>g.phase===phase);
        if(!rows?.length)return null;
        const avg=rows.filter(r=>r.final_score!=null).reduce((s,r,_,a)=>s+(r.final_score/a.length),0).toFixed(1);
        return(
          <div key={phase} className="card" style={{marginBottom:'1.5rem'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'1rem'}}>
              <div className="card-title" style={{margin:0}}><span className={`badge badge-${phase}`}>{phase}</span> — Rata-rata: {avg}</div>
            </div>
            {phase==='OJC'&&!!recap?.ojc?.components?.length&&(
              <div style={{fontSize:'.78rem',color:'var(--muted)',marginBottom:'.8rem',lineHeight:1.5}}>
                {recap.ojc.components.map(c=><div key={c.component_key}>{componentShortLabel(c.component_key)} ({c.weight}%): <strong style={{color:scoreColor(c.score)}}>{c.score!=null?c.score:'—'}</strong></div>)}
              </div>
            )}
            {phase==='ISC2'&&!!recap?.isc2?.components?.length&&(
              <div style={{fontSize:'.78rem',color:'var(--muted)',marginBottom:'.8rem',lineHeight:1.5}}>
                {recap.isc2.components.map(c=><div key={c.component_key}>{componentShortLabel(c.component_key)} ({c.weight}%): <strong style={{color:scoreColor(c.score)}}>{c.score!=null?c.score:'—'}</strong></div>)}
              </div>
            )}
            <div className="tbl-wrap">
              <table className="grades-phase-table">
                <thead><tr><th>Tugas</th><th>Nilai Akhir</th><th>Status</th></tr></thead>
                <tbody>
                  {rows.map((r,i)=>(
                    <tr key={i}>
                      <td>{r.task_title}</td>
                      <td className="grades-phase-score-cell">
                        {r.final_score!=null
                          ?<span style={{fontWeight:700,color:r.final_score>=70?'var(--success)':'var(--danger)'}}>{r.final_score}</span>
                          :<span style={{color:'var(--muted)'}}>Belum dinilai</span>}
                      </td>
                      <td className="grades-phase-status-cell"><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}

      {!mcq?.length&&!grades?.length&&(
        <div className="empty"><div className="empty-icon">🎯</div><p>Belum ada nilai tersedia</p></div>
      )}
    </div>
  );
}
