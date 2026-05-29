import React,{useEffect,useMemo,useState}from'react';
import { createPortal } from 'react-dom';
import{classesAPI,gradesAPI,periodAPI,usersAPI,buildFileUrl}from'../../services/api';

const fileUrl=f=>buildFileUrl(f);
const formatDate=dateStr=>dateStr?new Date(dateStr).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'—';
const formatDateTime=dateStr=>dateStr?new Date(dateStr).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
const scopeLabelMap={all:'Semua Tugas',submitted:'Sudah Submit',not_submitted:'Belum Submit'};
const statusLabelMap={submitted:'Submitted',reviewed:'Reviewed',revision:'Revision',approved:'Approved',not_submitted:'Belum Submit'};
const statusToneMap={submitted:'badge-submitted',reviewed:'badge-reviewed',revision:'badge-revision',approved:'badge-approved',not_submitted:'badge-not_submitted'};
const escapeHtml=value=>String(value??'—').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const formatIdentity=r=>r.nidn||r.nuptk||'—';
const formatInstitution=r=>r.institution||'—';
const formatExportFileName=()=>`data-peserta-${new Date().toISOString().slice(0,10)}.pdf`;
const formatValue=(field,value)=>{
  if(field==='gender')return value==='L'?'Laki-laki':value==='P'?'Perempuan':'—';
  if(field==='employee_status')return ({PNS:'PNS',PPPK:'PPPK',NON_PNS:'Non PNS'}[value]||value||'—');
  if(field==='functional_title')return ({ASISTEN_AHLI:'Asisten Ahli',LEKTOR:'Lektor',LEKTOR_KEPALA:'Lektor Kepala'}[value]||value||'—');
  return value||'—';
};
const DetailItem=({label,value,field,isFile})=>{
  const url=isFile?fileUrl(value):null;
  return <div style={{display:'flex',justifyContent:'space-between',gap:'.75rem',padding:'.6rem 0',borderBottom:'1px solid var(--border)'}}>
    <div>
      <div style={{fontSize:'.75rem',color:'var(--muted)',marginBottom:'.2rem'}}>{label}</div>
      <div style={{fontWeight:500}}>{isFile?(url?<a href={url} target="_blank" rel="noreferrer" style={{color:'var(--primary)'}}>Lihat file</a>:'—'):formatValue(field,value)}</div>
    </div>
  </div>;
};

export default function AdminRecapPesertaPage(){
  const[periods,setPeriods]=useState([]);
  const[classes,setClasses]=useState([]);
  const[data,setData]=useState({summary:null,rows:[]});
  const[loading,setLoading]=useState(false);
  const[detail,setDetail]=useState(null);
  const[taskDetail,setTaskDetail]=useState({open:false,loading:false,rows:[],scope:'all',user:null});
  const[filter,setFilter]=useState({period_id:'',phase:'',class_id:''});

  useEffect(()=>{periodAPI.getAll().then(r=>{
    const list=r.data||[];
    setPeriods(list);
    const active=list.find(p=>p.is_active);
    if(active) setFilter(f=>f.period_id?f:{...f,period_id:String(active.id)});
  });},[]);

  useEffect(()=>{
    if(!filter.period_id){setClasses([]);return;}
    classesAPI.getAll({period_id:filter.period_id}).then(r=>{
      const all=r.data||[];
      const filtered=filter.phase?all.filter(c=>!c.phase||c.phase===filter.phase):all;
      setClasses(filtered.length?filtered:all);
    });
  },[filter.period_id,filter.phase]);

  const params=useMemo(()=>{
    const p={};
    if(filter.period_id)p.period_id=filter.period_id;
    if(filter.phase)p.phase=filter.phase;
    if(filter.class_id)p.class_id=filter.class_id;
    return p;
  },[filter]);

  const load=()=>{
    if(!filter.period_id) return;
    setLoading(true);
    gradesAPI.participantRecap(params)
      .then(r=>setData(r.data||{summary:null,rows:[]}))
      .finally(()=>setLoading(false));
  };

  useEffect(()=>{load();},[params.period_id,params.phase,params.class_id]);

  const openDetail=async(userId)=>{
    const r=await usersAPI.getOne(userId);
    setDetail(r.data);
  };

  const openTaskDetail=async(user,scope)=>{
    setTaskDetail({open:true,loading:true,rows:[],scope,user});
    try{
      const r=await gradesAPI.participantRecapTasksDetail({...params,user_id:user.user_id,scope});
      setTaskDetail({open:true,loading:false,rows:r.data?.rows||[],scope,user});
    }catch(e){
      setTaskDetail({open:true,loading:false,rows:[],scope,user});
    }
  };

  const closeTaskDetail=()=>setTaskDetail({open:false,loading:false,rows:[],scope:'all',user:null});

  const exportParticipantPdf=()=>{
    if(!data.rows?.length)return;
    const periodLabel=periods.find(p=>String(p.id)===String(filter.period_id))?.label||'Semua Periode';
    const phaseLabel=filter.phase||'Semua Fase';
    const classLabel=classes.find(c=>String(c.id)===String(filter.class_id))?.name||'Semua Kelas';
    const rows=data.rows.map((r,i)=>`
      <tr>
        <td class="no">${i+1}</td>
        <td>${escapeHtml(formatIdentity(r))}</td>
        <td>${escapeHtml(r.name||'—')}</td>
        <td>${escapeHtml(formatInstitution(r))}</td>
      </tr>`).join('');
    const html=`<!doctype html>
<html>
<head>
  <title>Data Peserta</title>
  <style>
    @page{size:A4;margin:14mm 12mm}
    *{box-sizing:border-box}
    body{font-family:Arial,sans-serif;color:#172033;margin:0;font-size:12px;background:#fff}
    .sheet{border:1px solid #d7e3f4;border-radius:18px;overflow:hidden;box-shadow:0 12px 32px rgba(30,64,175,.08)}
    .header{padding:22px 26px;background:linear-gradient(135deg,#0f5f8f 0%,#1db6e7 55%,#dff7ff 100%);color:#fff;position:relative}
    .header:after{content:"";position:absolute;right:-42px;top:-50px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.18)}
    .eyebrow{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.16em;opacity:.9;margin-bottom:7px}
    h1{font-size:22px;margin:0 0 7px;text-transform:uppercase;letter-spacing:.03em;line-height:1.2}
    .subtitle{font-size:12px;opacity:.92;max-width:560px;line-height:1.5}
    .meta{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:14px 18px;background:#f7fbff;border-bottom:1px solid #d7e3f4}
    .meta-card{padding:10px 12px;border:1px solid #dbeafe;border-radius:12px;background:#fff}
    .meta-label{font-size:9px;color:#64748b;text-transform:uppercase;letter-spacing:.08em;font-weight:800;margin-bottom:4px}
    .meta-value{font-size:11px;color:#0f172a;font-weight:700;line-height:1.35}
    .content{padding:18px}
    .table-title{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;color:#334155;font-size:11px}
    .table-title strong{font-size:13px;color:#0f172a}
    table{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden}
    th,td{padding:10px 11px;vertical-align:top;line-height:1.4;border-right:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0}
    th:last-child,td:last-child{border-right:0}
    tbody tr:last-child td{border-bottom:0}
    th{background:#123f5c;color:#fff;text-align:left;font-weight:800;font-size:11px;text-transform:uppercase;letter-spacing:.04em}
    tbody tr:nth-child(even){background:#f8fafc}
    tbody tr:nth-child(odd){background:#fff}
    .no{width:44px;text-align:center;font-weight:700;color:#0f5f8f}
    th.no{color:#fff;text-align:center}
    .identity{width:132px}
    .name{width:215px}
    .footer{padding:11px 18px;background:#f8fafc;color:#64748b;font-size:10px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;gap:10px}
    @media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}.sheet{box-shadow:none}button{display:none}}
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div class="eyebrow">Rekap Peserta PKDP</div>
      <h1>Data Peserta</h1>
      <div class="subtitle">Daftar peserta sesuai filter aktif pada halaman rekap peserta.</div>
    </div>
    <div class="meta">
      <div class="meta-card"><div class="meta-label">Periode</div><div class="meta-value">${escapeHtml(periodLabel)}</div></div>
      <div class="meta-card"><div class="meta-label">Fase</div><div class="meta-value">${escapeHtml(phaseLabel)}</div></div>
      <div class="meta-card"><div class="meta-label">Kelas</div><div class="meta-value">${escapeHtml(classLabel)}</div></div>
    </div>
    <div class="content">
      <div class="table-title"><strong>Daftar Peserta</strong><span>Total: ${data.rows.length} peserta</span></div>
      <table>
        <thead>
          <tr>
            <th class="no">No</th>
            <th class="identity">NIDN/NUPTK</th>
            <th class="name">Nama Peserta</th>
            <th>Asal Perguruan Tinggi</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="footer">
      <span>Dicetak dari Sistem PKDP</span>
      <span>${escapeHtml(new Date().toLocaleString('id-ID',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}))}</span>
    </div>
  </div>
  <script>
    window.addEventListener('load',()=>{
      document.title=${JSON.stringify(formatExportFileName())};
      window.print();
      setTimeout(()=>window.close(),300);
    });
  </script>
</body>
</html>`;
    const w=window.open('','_blank');
    if(!w)return alert('Popup diblokir. Izinkan popup untuk export PDF.');
    w.document.open();
    w.document.write(html);
    w.document.close();
  };

  return(
    <div>
      <div className="ph">
        <div>
          <h1>Rekap Data Peserta</h1>
          <p>Monitoring progres tugas dan performa nilai per peserta (dosen).</p>
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:'.75rem',marginBottom:'1rem'}}>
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
      </div>

      <div className="stats-grid" style={{marginBottom:'1rem'}}>
        <div className="stat-card info"><div className="stat-val">{data.summary?.total_peserta??0}</div><div className="stat-lbl">Total Peserta</div></div>
        <div className="stat-card accent"><div className="stat-val">{data.summary?.total_submitted??0}</div><div className="stat-lbl">Total Submit</div></div>
        <div className="stat-card"><div className="stat-val">{data.summary?.total_not_submitted??0}</div><div className="stat-lbl">Belum Submit</div></div>
        <div className="stat-card success"><div className="stat-val">{data.summary?.avg_score??'—'}</div><div className="stat-lbl">Nilai Kelulusan</div></div>
      </div>

      <div className="card">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'.75rem',marginBottom:'1rem',flexWrap:'wrap'}}>
          <div>
            <div style={{fontWeight:700}}>Data Peserta</div>
            <div style={{fontSize:'.8rem',color:'var(--muted)'}}>{data.rows?.length||0} peserta sesuai filter</div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={exportParticipantPdf} disabled={loading||!data.rows?.length}>Export PDF</button>
        </div>
        {loading?<div className="spinner"/>:data.rows?.length?(
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Peserta</th>
                  <th>Profil</th>
                  <th>Kelas</th>
                  <th>Total Tugas</th>
                  <th>Sudah Submit</th>
                  <th>Belum Submit</th>
                  <th>Nilai Kelulusan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map(r=>(
                  <tr key={r.user_id}>
                    <td>
                      <div style={{fontWeight:600}}>{r.name}</div>
                      <div style={{fontSize:'.78rem',color:'var(--muted)'}}>{r.email}</div>
                    </td>
                    <td style={{fontSize:'.8rem'}}>
                      <div>NIDN: {r.nidn||'—'}</div>
                      <div>NIP: {r.nip||'—'}</div>
                      <div>{r.institution||'—'}{r.unit_kerja?` / ${r.unit_kerja}`:''}</div>
                    </td>
                    <td>{r.class_name?`${r.class_name}${r.class_phase?` — ${r.class_phase}`:''}`:'—'}</td>
                    <td>
                      <button className="btn btn-ghost btn-sm" disabled={taskDetail.loading&&taskDetail.user?.user_id===r.user_id} onClick={()=>openTaskDetail(r,'all')} style={{padding:0,fontWeight:700,color:'var(--text)'}}>
                        {r.total_tasks}
                      </button>
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm" disabled={taskDetail.loading&&taskDetail.user?.user_id===r.user_id} onClick={()=>openTaskDetail(r,'submitted')} style={{padding:0,fontWeight:700,color:'var(--success)'}}>
                        {r.submitted_count}
                      </button>
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm" disabled={taskDetail.loading&&taskDetail.user?.user_id===r.user_id} onClick={()=>openTaskDetail(r,'not_submitted')} style={{padding:0,fontWeight:700,color:'var(--danger)'}}>
                        {r.not_submitted_count}
                      </button>
                    </td>
                    <td style={{fontWeight:700}}>{r.avg_final_score??'—'}</td>
                    <td><button className="btn btn-outline btn-sm" onClick={()=>openDetail(r.user_id)}>Detail</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ):(
          <div className="empty">
            <div className="empty-icon">📊</div>
            <p>Tidak ada data rekap untuk filter ini.</p>
          </div>
        )}
      </div>

      {taskDetail.open&&createPortal(<div className="modal-overlay" onClick={closeTaskDetail}>
        <div className="modal" style={{maxWidth:900}} onClick={e=>e.stopPropagation()}>
          <div className="modal-hd">
            <span className="modal-title">{scopeLabelMap[taskDetail.scope]} - {taskDetail.user?.name||'Peserta'}</span>
            <button className="modal-close" onClick={closeTaskDetail}>×</button>
          </div>
          <div className="card" style={{padding:'.85rem',marginBottom:'.8rem'}}>
            <div style={{fontSize:'.8rem',color:'var(--muted)'}}>Filter aktif</div>
            <div style={{marginTop:'.35rem',display:'flex',gap:'.5rem',flexWrap:'wrap'}}>
              <span className="badge badge-UPLOAD">{periods.find(p=>String(p.id)===String(filter.period_id))?.label||'—'}</span>
              <span className="badge badge-ISC1">{filter.phase||'Semua Fase'}</span>
              <span className="badge badge-GENERAL">{classes.find(c=>String(c.id)===String(filter.class_id))?.name||'Semua Kelas'}</span>
            </div>
          </div>
          {taskDetail.loading?<div className="spinner"/>:taskDetail.rows.length?(
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Tugas</th><th>Fase</th><th>Tipe</th><th>Kelas</th><th>Status</th><th>Tanggal Submit</th></tr></thead>
                <tbody>
                  {taskDetail.rows.map(row=>(
                    <tr key={`${row.task_id}-${row.submission_status}`}>
                      <td style={{fontWeight:600}}>{row.title}</td>
                      <td><span className={`badge badge-${row.phase}`}>{row.phase}</span></td>
                      <td><span className={`badge badge-${row.task_type}`}>{row.task_type}</span></td>
                      <td>{row.class_name||'Umum'}</td>
                      <td><span className={`badge ${statusToneMap[row.submission_status]||'badge-not_submitted'}`}>{statusLabelMap[row.submission_status]||row.submission_status}</span></td>
                      <td>{formatDateTime(row.submitted_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ):(
            <div className="empty">
              <div className="empty-icon">📋</div>
              <p>Tidak ada tugas pada kategori ini.</p>
            </div>
          )}
        </div></div>,document.body)}

      {detail&&createPortal(<div className="modal-overlay" onClick={()=>setDetail(null)}>
        <div className="modal" style={{maxWidth:760}} onClick={e=>e.stopPropagation()}>
          <div className="modal-hd"><span className="modal-title">Detail Profil Peserta</span><button className="modal-close" onClick={()=>setDetail(null)}>×</button></div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:'1rem'}}>
            <div className="card" style={{padding:'.85rem'}}>
              <div style={{fontWeight:600,marginBottom:'.4rem'}}>Foto Profil</div>
              <div style={{width:96,height:96,borderRadius:'50%',background:'var(--bg)',overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center'}}>
                {fileUrl(detail.avatar_url)?<img src={fileUrl(detail.avatar_url)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>:<span style={{color:'var(--muted)',fontSize:'2rem'}}>👤</span>}
              </div>
            </div>
            <div className="card" style={{padding:'.85rem'}}>
              <div style={{fontWeight:600,marginBottom:'.4rem'}}>Akun</div>
              <DetailItem label="Nama Lengkap Akun" value={detail.name}/>
              <DetailItem label="Email" value={detail.email}/>
              <DetailItem label="Periode" value={detail.period_label}/>
            </div>
          </div>

          <div className="card" style={{padding:'.85rem',marginTop:'.8rem'}}>
            <div style={{fontWeight:600,marginBottom:'.4rem'}}>Data Diri</div>
            <DetailItem label="Nama Lengkap dengan Gelar" value={detail.full_name_with_title}/>
            <DetailItem label="Nama Lengkap tanpa Gelar" value={detail.full_name_without_title}/>
            <DetailItem label="Jenis Kelamin" value={detail.gender} field="gender"/>
            <DetailItem label="NIK KTP" value={detail.nik}/>
            <DetailItem label="NIDN" value={detail.nidn}/>
            <DetailItem label="NIP" value={detail.nip}/>
            <DetailItem label="NUPTK" value={detail.nuptk}/>
            <DetailItem label="Tempat Lahir" value={detail.birthplace}/>
            <DetailItem label="Tanggal Lahir" value={formatDate(detail.birthdate)}/>
          </div>

          <div className="card" style={{padding:'.85rem',marginTop:'.8rem'}}>
            <div style={{fontWeight:600,marginBottom:'.4rem'}}>Unit Kerja & Pendidikan</div>
            <DetailItem label="Unit Kerja / Program Studi / Unit Tugas" value={detail.unit_kerja}/>
            <DetailItem label="Provinsi" value={detail.province}/>
            <DetailItem label="Asal Perguruan Tinggi" value={detail.institution}/>
            <DetailItem label="Kabupaten/Kota" value={detail.city}/>
          </div>

          <div className="card" style={{padding:'.85rem',marginTop:'.8rem'}}>
            <div style={{fontWeight:600,marginBottom:'.4rem'}}>Status Kepegawaian</div>
            <DetailItem label="Status Pegawai" value={detail.employee_status} field="employee_status"/>
            <DetailItem label="Golongan" value={detail.golongan}/>
            <DetailItem label="SK Pegawai" value={detail.sk_file} isFile/>
            <DetailItem label="Jabatan Fungsional" value={detail.functional_title} field="functional_title"/>
            <DetailItem label="SK Jabatan Fungsional" value={detail.functional_title_file} isFile/>
            <DetailItem label="Ijazah Pendidikan Terakhir" value={detail.diploma_file} isFile/>
          </div>

          <div className="card" style={{padding:'.85rem',marginTop:'.8rem'}}>
            <div style={{fontWeight:600,marginBottom:'.4rem'}}>Kontak & Lainnya</div>
            <DetailItem label="NPWP" value={detail.npwp}/>
            <DetailItem label="No. HP" value={detail.phone}/>
            <DetailItem label="Alamat" value={detail.address}/>
            <DetailItem label="Bio" value={detail.bio}/>
          </div>
        </div></div>,document.body)}
    </div>
  );
}
