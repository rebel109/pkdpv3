import React,{useEffect,useState}from'react';
import{useAuth}from'../context/AuthContext';
import{attendanceAPI,dashboardAPI}from'../services/api';
import StatusBadge from'../components/StatusBadge';

const formatAttendanceTime=dt=>dt?new Date(dt).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'—';

function AttendanceCard({title,subtitle,buttonLabel,disabled,onClick,statusLabel,attendedAt,badgeLabel}){
  return(
    <div className="attendance-card">
      <div className="attendance-card-main">
        <div className="attendance-card-title">{title}</div>
        <div className="attendance-card-subtitle">{subtitle}</div>
        <div className="attendance-card-meta">
          {badgeLabel&&<span className="badge badge-ISC1">{badgeLabel}</span>}
          <span className="badge badge-UPLOAD">{statusLabel}</span>
          {attendedAt&&<span className="attendance-card-time">Hadir: {formatAttendanceTime(attendedAt)}</span>}
        </div>
      </div>
      <button type="button" className="btn btn-primary btn-sm attendance-card-btn" disabled={disabled} onClick={onClick}>{buttonLabel}</button>
    </div>
  );
}

function AttendanceSection({title,items,allItems,buildSubtitle,onMarking,onAttend,onOpenDetails}){
  return(
    <div className="card dashboard-card-spaced">
      <div className="attendance-section-head">
        <div className="card-title">{title}</div>
        {!!allItems?.length&&<button type="button" className="btn btn-ghost btn-sm" onClick={onOpenDetails}>Details</button>}
      </div>
      {items?.length?(
        <div className="attendance-grid">
          {items.map(item=>{
            const disabled=!item.can_attend||onMarking===item.task_id;
            return(
              <AttendanceCard
                key={item.task_id}
                title={item.nama_materi}
                subtitle={buildSubtitle(item)}
                statusLabel={item.status_label}
                attendedAt={item.attended_at}
                badgeLabel={item.badge_label}
                disabled={disabled}
                buttonLabel={onMarking===item.task_id?'Menyimpan...':'Hadir'}
                onClick={()=>onAttend(item.task_id)}
              />
            );
          })}
        </div>
      ):(
        <div className="dashboard-empty-note">Tidak ada absensi aktif saat ini.</div>
      )}
    </div>
  );
}

function AttendanceDetailsModal({title,items,buildSubtitle,onClose}){
  if(!items?.length) return null;
  return(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal admin-modal-medium" onClick={e=>e.stopPropagation()}>
        <div className="modal-hd">
          <span className="modal-title">{title}</span>
          <button type="button" className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="attendance-details-list">
          {items.map(item=> (
            <div key={item.task_id} className="attendance-details-item">
              <div className="attendance-details-head">
                <div>
                  <div className="attendance-card-title">{item.nama_materi}</div>
                  <div className="attendance-card-subtitle">{buildSubtitle(item)}</div>
                </div>
                <div className="attendance-card-meta">
                  {item.badge_label&&<span className="badge badge-ISC1">{item.badge_label}</span>}
                  <span className="badge badge-UPLOAD">{item.status_label}</span>
                </div>
              </div>
              {item.attended_at&&<div className="attendance-card-time">Hadir: {formatAttendanceTime(item.attended_at)}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminAttendanceRecap({items}){
  const[open,setOpen]=useState(false);
  if(!items?.length) return null;
  return(
    <div className="card dashboard-card-spaced">
      <button
        type="button"
        className="btn btn-ghost dashboard-toggle-btn"
        onClick={()=>setOpen(v=>!v)}
      >
        {open?'▼':'▶'} Rekap Absensi Sesi
      </button>
      {open&&(
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Materi</th><th>Kelas</th><th>Peserta</th><th>Narasumber</th><th>Status</th></tr></thead>
            <tbody>
              {items.map(item=>{
                const isOpen=item.is_open;
                return(
                  <tr key={item.task_id}>
                    <td>{item.material_name}</td>
                    <td>{item.class_name||'—'}</td>
                    <td>{item.peserta_hadir}</td>
                    <td>{item.narasumber_hadir}</td>
                    <td>{isOpen?'Dibuka':'Ditutup'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage(){
  const{user}=useAuth();
  const[stats,setStats]=useState(null);
  const[attendance,setAttendance]=useState([]);
  const[loading,setLoading]=useState(true);
  const[markingId,setMarkingId]=useState(null);
  const[kelasOpen,setKelasOpen]=useState(false);
  const[attendanceDetailsOpen,setAttendanceDetailsOpen]=useState(false);

  const visibleAttendance=attendance.filter(item=>!item?.attended_at);

  const loadAttendance=()=>attendanceAPI.myAttendance().then(r=>setAttendance(r.data||[])).catch(()=>setAttendance([]));

  useEffect(()=>{
    const requests=[dashboardAPI.getStats()];
    if(user?.role==='DOSEN'||user?.role==='NARASUMBER'||user?.role==='ADMIN') requests.push(user.role==='ADMIN'?attendanceAPI.adminRecap():attendanceAPI.myAttendance());
    Promise.all(requests)
      .then(([dashboardRes,attendanceRes])=>{
        setStats(dashboardRes.data);
        if(user?.role==='ADMIN') setAttendance(attendanceRes?.data?.tasks||[]);
        else setAttendance(attendanceRes?.data||[]);
      })
      .catch(()=>{})
      .finally(()=>setLoading(false));
  },[user?.role]);

  const handleAttend=async(taskId)=>{
    try{
      setMarkingId(taskId);
      await attendanceAPI.mark(taskId);
      await loadAttendance();
    }catch(e){
      alert(e.response?.data?.message||'Gagal menyimpan absensi');
    }finally{setMarkingId(null);}
  };

  if(loading)return<div className="spinner"/>;

  return(
    <div>
      <div className="ph">
        <div>
          <h1>Selamat datang, {user?.name?.split(' ')[0]}!</h1>
          <p>Ringkasan aktivitas program PKDP {user?.role==='DOSEN'?`— Periode ${user?.period_year||''}`:''}</p>
        </div>
      </div>

      {/* ADMIN */}
      {user?.role==='ADMIN'&&stats&&<>
        <AdminAttendanceRecap items={attendance}/>
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-val">{stats.total_dosen}</div><div className="stat-lbl">Total Peserta</div></div>
          <div className="stat-card accent"><div className="stat-val">{stats.total_narasumber}</div><div className="stat-lbl">Narasumber</div></div>
          <div className="stat-card success"><div className="stat-val">{stats.total_submissions}</div><div className="stat-lbl">Total Pengumpulan</div></div>
          <div className="stat-card info"><div className="stat-val">{stats.avg_score??'—'}</div><div className="stat-lbl">Rata-rata Nilai</div></div>
          <div className="stat-card"><div className="stat-val">{stats.completion_rate}%</div><div className="stat-lbl">Completion Rate</div></div>
        </div>
        <div className="dashboard-split-grid">
          <div className="card">
            <div className="card-title">Statistik Per Fase</div>
            {stats.by_phase?.map(p=>(
              <div key={p.phase} className="dashboard-row">
                <span className={`badge badge-${p.phase}`}>{p.phase}</span>
                <span className="dashboard-row-meta">{p.total} submission · {p.approved} approved</span>
              </div>
            ))}
          </div>
          <div className="card">
            <div className="card-title">Periode</div>
            {stats.periods?.map(p=>(
              <div key={p.id} className="dashboard-row">
                <span className="dashboard-period-label">{p.label}</span>
                <span className="dashboard-row-meta">{p.dosen_count} peserta {p.is_active?'✅':''}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-title">10 Pengumpulan Terbaru</div>
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Dosen</th><th>Tugas</th><th>Fase</th><th>Status</th><th>Tanggal</th></tr></thead>
              <tbody>
                {stats.recent?.map(s=>(
                  <tr key={s.id}>
                    <td>{s.dosen_name}</td><td>{s.title}</td>
                    <td><span className={`badge badge-${s.phase}`}>{s.phase}</span></td>
                    <td><StatusBadge status={s.status}/></td>
                    <td>{new Date(s.submitted_at).toLocaleDateString('id-ID')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>}

      {/* DOSEN */}
      {user?.role==='DOSEN'&&stats&&<>
        <AttendanceSection
          title="Absensi Peserta"
          items={visibleAttendance}
          allItems={attendance}
          onMarking={markingId}
          onAttend={handleAttend}
          onOpenDetails={()=>setAttendanceDetailsOpen(true)}
          buildSubtitle={item=>item.phase==='ISC1'?`${item.nama_narasumber||'—'} · Periode ${user?.period_year||''}`:`${item.nama_narasumber||'—'}${item.cohort_no?` · Angkatan ${item.cohort_no}`:''}${item.class_name?` · ${item.class_name}`:''}`}
        />
        <AttendanceDetailsModal
          title="Detail Absensi Peserta"
          items={attendanceDetailsOpen?attendance:[]}
          onClose={()=>setAttendanceDetailsOpen(false)}
          buildSubtitle={item=>item.phase==='ISC1'?`${item.nama_narasumber||'—'} · Periode ${user?.period_year||''}`:`${item.nama_narasumber||'—'}${item.cohort_no?` · Angkatan ${item.cohort_no}`:''}${item.class_name?` · ${item.class_name}`:''}`}
        />
        <div className="card admin-card-section">
          <button
            type="button"
            className="btn btn-ghost dashboard-toggle-btn"
            onClick={()=>setKelasOpen(v=>!v)}
          >
            {kelasOpen?'▼':'▶'} Kelas Saya
          </button>
          {kelasOpen&&(
            stats.myClasses?.length?(
              <div className="tbl-wrap">
                <table>
                  <thead><tr><th>Angkatan</th><th>Kelas</th><th>Fase</th><th>Periode</th></tr></thead>
                  <tbody>
                    {stats.myClasses.map((c,i)=>(
                      <tr key={c.id||i}>
                        <td>{c.cohort_no?`Angkatan ${c.cohort_no}`:'Belum ada angkatan'}</td>
                        <td className="admin-meta-strong">{c.name||'—'}</td>
                        <td><span className={`badge badge-${c.phase||'ISC1'}`}>{c.phase||'—'}</span></td>
                        <td className="admin-meta-sub">{c.period_label||'—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ):(
              <div className="admin-meta-sub dashboard-empty-note">Belum terdaftar di kelas.</div>
            )
          )}
        </div>

        <div className="stats-grid">
          {stats.grades?.map(g=>(
            <div key={g.phase} className="stat-card">
              <div className="stat-val">{g.avg_score??'—'}</div>
              <div className="stat-lbl">Rata-rata {g.phase}</div>
            </div>
          ))}
          {stats.mcq?.map(m=>(
            <div key={m.task_id} className="stat-card info">
              <div className="stat-val">{m.score}</div>
              <div className="stat-lbl">{m.task_type}</div>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-title">Status Tugas Saya</div>
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Tugas</th><th>Fase</th><th>Tipe</th><th>Status</th></tr></thead>
              <tbody>
                {stats.tasks?.map(t=>(
                  <tr key={t.id}>
                    <td>{t.title}</td>
                    <td><span className={`badge badge-${t.phase}`}>{t.phase}</span></td>
                    <td><span className={`badge badge-${t.task_type}`}>{t.task_type}</span></td>
                    <td><StatusBadge status={t.submission_status}/></td>
                  </tr>
                ))}
                {!stats.tasks?.length&&<tr><td colSpan={4} className="empty">Belum ada tugas</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </>}

      {/* NARASUMBER */}
      {user?.role==='NARASUMBER'&&stats&&<>
        <AttendanceSection
          title="Absensi Narasumber"
          items={visibleAttendance}
          allItems={attendance}
          onMarking={markingId}
          onAttend={handleAttend}
          onOpenDetails={()=>setAttendanceDetailsOpen(true)}
          buildSubtitle={item=>`${item.nama_kelas||'—'}${item.cohort_no?` · Angkatan ${item.cohort_no}`:''}`}
        />
        <AttendanceDetailsModal
          title="Detail Absensi Narasumber"
          items={attendanceDetailsOpen?attendance:[]}
          onClose={()=>setAttendanceDetailsOpen(false)}
          buildSubtitle={item=>`${item.nama_kelas||'—'}${item.cohort_no?` · Angkatan ${item.cohort_no}`:''}`}
        />
        <div className="card dashboard-card-spaced">
          <div className="card-title">Kelas yang Saya Ampu</div>
          <div className="dashboard-chip-wrap">
            {stats.classes?.length?stats.classes.map((c,i)=><span key={i} className={`badge badge-${c.phase}`}>{c.name} — {c.phase}</span>):<span className="dashboard-muted-note">Belum ada kelas yang ditugaskan.</span>}
          </div>
        </div>
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-val">{stats.classes?.reduce((s,c)=>s+c.dosen_count,0)||0}</div><div className="stat-lbl">Total Peserta Bimbingan</div></div>
          <div className="stat-card accent"><div className="stat-val">{stats.pending_reviews}</div><div className="stat-lbl">Menunggu Review</div></div>
          <div className="stat-card success"><div className="stat-val">{stats.total_graded}</div><div className="stat-lbl">Sudah Dinilai</div></div>
        </div>
        <div className="card">
          <div className="card-title">Kelas yang Saya Ampu</div>
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Kelas</th><th>Fase</th><th>Jumlah Peserta</th></tr></thead>
              <tbody>
                {stats.classes?.map((c,i)=>(
                  <tr key={i}>
                    <td>{c.name}</td>
                    <td><span className={`badge badge-${c.phase}`}>{c.phase}</span></td>
                    <td>{c.dosen_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>}
    </div>
  );
}
