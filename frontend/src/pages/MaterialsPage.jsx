import React,{useEffect,useMemo,useState}from'react';
import{materialsAPI,buildFileUrl}from'../services/api';

const PHASES=['ISC1','OJC','ISC2','GENERAL'];

export default function MaterialsPage(){
  const[materials,setMaterials]=useState([]);
  const[loading,setLoading]=useState(true);
  const[phase,setPhase]=useState('');

  const load=()=>{
    setLoading(true);
    materialsAPI.getAll(phase?{phase}:{}).then(r=>setMaterials(r.data||[])).finally(()=>setLoading(false));
  };
  useEffect(()=>{load();},[phase]);

  const grouped=useMemo(()=>{
    const base={ISC1:[],OJC:[],ISC2:[],GENERAL:[]};
    (materials||[]).forEach(m=>{
      const p=PHASES.includes(m.phase)?m.phase:'GENERAL';
      base[p].push(m);
    });
    return base;
  },[materials]);

  const phaseLabel=p=>p==='GENERAL'?'Dokumen Umum':'Materi '+p;

  if(loading)return<div className="spinner"/>;

  return(
    <div>
      <div className="ph">
        <div><h1>Modul Materi</h1><p>Materi pembelajaran dan dokumen umum program PKDP</p></div>
        <div className="admin-action-group" style={{gap:'.5rem'}}>
          {['','ISC1','OJC','ISC2','GENERAL'].map(p=>(
            <button key={p} className={`btn btn-sm ${phase===p?'btn-primary':'btn-outline'}`} onClick={()=>setPhase(p)}>{p||'Semua'}</button>
          ))}
        </div>
      </div>

      {PHASES.map(p=>{
        if(phase&&phase!==p) return null;
        const items=grouped[p]||[];
        return(
          <div key={p} className="admin-phase-section">
            <div className="admin-phase-head">
              <div className="admin-phase-title-wrap">
                <span className={`badge badge-${p}`}>{p==='GENERAL'?'UMUM':p}</span>
                <div>
                  <div className="admin-phase-title">{phaseLabel(p)}</div>
                  <div className="admin-phase-desc">{p==='GENERAL'?'Dokumen non-materi pembelajaran':'Dokumen materi berdasarkan fase pembelajaran'}</div>
                </div>
              </div>
              <span className="admin-phase-count">{items.length} dokumen</span>
            </div>

            <div className="card">
              <div className="tbl-wrap">
                <table className="materials-table">
                  <thead>
                    <tr>
                      <th>Materi</th>
                      <th>Periode</th>
                      <th>Tanggal Upload</th>
                      <th>Akses</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(m=>(
                      <tr key={m.id}>
                        <td className="materials-title-cell">
                          <div className="admin-meta-strong">{m.title}</div>
                          {m.description&&<div className="admin-meta-sub">{m.description}</div>}
                        </td>
                        <td className="admin-meta-sub materials-period-cell">{m.period_label||'—'}</td>
                        <td className="admin-meta-sub materials-date-cell">{new Date(m.created_at).toLocaleDateString('id-ID')}</td>
                        <td className="materials-action-cell">
                          {m.file_path&&(
                            <a href={buildFileUrl(m.file_path)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm" style={{marginRight:'.35rem'}}>
                              📄 Buka PDF
                            </a>
                          )}
                          {m.link_url&&(
                            <a href={m.link_url} target="_blank" rel="noreferrer" className="btn btn-info btn-sm">
                              🔗 Buka Link
                            </a>
                          )}
                        </td>
                      </tr>
                    ))}
                    {!items.length&&<tr><td colSpan={4} className="empty">Belum ada dokumen pada kategori ini</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
