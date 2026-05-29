import React,{useEffect,useState} from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { attendanceAPI, surveysAPI } from '../services/api';
import ProfileAlert from './ProfileAlert';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const init = user?.name?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
  const [surveyLocked,setSurveyLocked]=useState(false);
  const [attendanceReminderOpen,setAttendanceReminderOpen]=useState(false);
  const [mobileNavOpen,setMobileNavOpen]=useState(false);
  const certMenuActive=location.pathname.startsWith('/admin/certificates');
  const [certMenuOpen,setCertMenuOpen]=useState(certMenuActive);
  const verificationMenuActive=location.pathname.startsWith('/admin/dosen-verifications')||location.pathname.startsWith('/admin/payment-verifications')||location.pathname.startsWith('/admin/narasumber-verifications');
  const [verificationMenuOpen,setVerificationMenuOpen]=useState(verificationMenuActive);
  const monitoringMenuActive=location.pathname==='/submissions'||(location.pathname.startsWith('/admin/recap-')&&location.pathname!=='/admin/rekap-survei')||location.pathname.startsWith('/admin/attendance');
  const [monitoringMenuOpen,setMonitoringMenuOpen]=useState(monitoringMenuActive);
  const surveyMenuActive=location.pathname.startsWith('/admin/survey')||location.pathname==='/admin/rekap-survei'||location.pathname==='/admin/bank-survei';
  const [surveyMenuOpen,setSurveyMenuOpen]=useState(surveyMenuActive);
  const bankDataMenuActive=location.pathname.startsWith('/admin/bank-')&&location.pathname!=='/admin/bank-survei';
  const [bankDataMenuOpen,setBankDataMenuOpen]=useState(bankDataMenuActive);
  const hideVerificationMenus=user?.role==='DOSEN'&&user?.dosen_verification_status==='verified'&&user?.payment_status==='verified';
  const certificateOnly=Boolean(user?.restricted_to_certificates);

  useEffect(()=>{
    if(bankDataMenuActive) setBankDataMenuOpen(true);
  },[bankDataMenuActive]);

  useEffect(()=>{
    if(certMenuActive) setCertMenuOpen(true);
  },[certMenuActive]);

  useEffect(()=>{
    if(verificationMenuActive) setVerificationMenuOpen(true);
  },[verificationMenuActive]);

  useEffect(()=>{
    if(monitoringMenuActive) setMonitoringMenuOpen(true);
  },[monitoringMenuActive]);

  useEffect(()=>{
    if(surveyMenuActive) setSurveyMenuOpen(true);
  },[surveyMenuActive]);

  useEffect(()=>{
    setMobileNavOpen(false);
  },[location.pathname]);

  useEffect(()=>{
    let cancelled=false;
    if(!user||user.role==='ADMIN'||certificateOnly){setSurveyLocked(false);return;}
    surveysAPI.mySurveys().then(r=>{
      if(cancelled) return;
      const hasPending=(r.data||[]).some(s=>!s.response_id&&(s.source_type!=='activation'||s.lock_required));
      setSurveyLocked(hasPending);
    }).catch(()=>{if(!cancelled) setSurveyLocked(false);});
    return()=>{cancelled=true;};
  },[user?.id,user?.role,certificateOnly,location.pathname]);

  useEffect(()=>{
    let cancelled=false;
    if(!user||certificateOnly||(user.role!=='DOSEN'&&user.role!=='NARASUMBER')||!user.profile_complete) return;
    if(sessionStorage.getItem('pkdp_attendance_reminder')!=='1') return;
    attendanceAPI.myAttendance().then(r=>{
      if(cancelled) return;
      const hasVisibleAttendance=(r.data||[]).some(item=>item?.can_attend&&!item?.attended_at);
      sessionStorage.removeItem('pkdp_attendance_reminder');
      if(hasVisibleAttendance) setAttendanceReminderOpen(true);
    }).catch(()=>{
      if(cancelled) return;
      sessionStorage.removeItem('pkdp_attendance_reminder');
    });
    return()=>{cancelled=true;};
  },[user?.id,user?.role,user?.profile_complete]);

  const closeAttendanceReminder=()=>setAttendanceReminderOpen(false);

  const navClass=(isActive,disabled)=>`sb-item${isActive?' active':''}${disabled?' disabled':''}`;
  const guardNav=(e)=>{ if(surveyLocked){ e.preventDefault(); alert('Selesaikan survei aktif terlebih dahulu sebelum membuka menu lain.'); } };
  const closeMobileNav=()=>setMobileNavOpen(false);
  const handleLogout=()=>{ closeMobileNav(); logout(); nav('/login'); };

  return (
    <>
      <ProfileAlert />
      {attendanceReminderOpen&&<div className="modal-overlay" onClick={closeAttendanceReminder}>
        <div className="modal" onClick={e=>e.stopPropagation()} style={{maxWidth:480}}>
          <div className="modal-hd">
            <span className="modal-title">Pengingat Absensi</span>
            <button className="modal-close" onClick={closeAttendanceReminder}>×</button>
          </div>
          <div style={{display:'grid',gap:'.9rem'}}>
            <div style={{display:'flex',alignItems:'center',gap:'.85rem',padding:'1rem 1.05rem',borderRadius:14,background:'linear-gradient(135deg,rgba(116,224,255,.2),rgba(79,160,255,.14))',border:'1px solid rgba(122,209,255,.32)'}}>
              <div style={{fontSize:'1.7rem',lineHeight:1}}>🕘</div>
              <div>
                <div style={{fontWeight:800,color:'var(--text)',marginBottom:'.2rem'}}>Jangan lupa absen ya</div>
                <div style={{fontSize:'.92rem',color:'var(--muted)'}}>Setelah login, pastikan Anda menekan tombol absensi/hadir agar kehadiran tercatat.</div>
              </div>
            </div>
            <div className="glass-inline-note">Cek menu materi atau dashboard bila tombol absensi sedang dibuka sesuai jadwal.</div>
            <div style={{display:'flex',justifyContent:'flex-end',gap:'.75rem'}}>
              <button type="button" className="btn btn-primary" onClick={closeAttendanceReminder}>Saya mengerti</button>
            </div>
          </div>
        </div>
      </div>}
      <div className={`layout${mobileNavOpen?' mobile-nav-open':''}`}>
        <button
          type="button"
          className={`mobile-nav-backdrop${mobileNavOpen?' open':''}`}
          onClick={closeMobileNav}
          aria-label="Tutup menu navigasi"
        />
        <aside className={`sidebar${mobileNavOpen?' open':''}`}>
          <div className="sb-mobile-topbar">
            <div className="sb-mobile-brand">
              <h1>PKDP</h1>
              <small>Kompetensi Dosen Pemula</small>
            </div>
            <button type="button" className="sb-mobile-close" onClick={closeMobileNav} aria-label="Tutup menu">×</button>
          </div>
          <div className="sb-logo">
            <h1>PKDP</h1>
            <small>Kompetensi Dosen Pemula</small>
          </div>

          <div className="sb-mobile-user">
            <div className="sb-user">
              <div className="sb-avatar">{init}</div>
              <div>
                <div className="sb-user-name">{user?.name}</div>
                <div className="sb-user-role">{user?.role}</div>
              </div>
            </div>
          </div>

          <nav className="sb-nav">
            {certificateOnly?(
              <>
                <div className="sb-section">Sertifikat</div>
                <div className="admin-survey-lock-note" style={{marginBottom:'.75rem'}}>Periode akun ini sudah nonaktif. Anda hanya dapat mengakses sertifikat.</div>
                <NavLink to="/my-certificates" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
                  🎓 Sertifikat Saya
                </NavLink>
              </>
            ):(<>
            <div className="sb-section">Utama</div>
            <NavLink to="/dashboard" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
              🏠 Dashboard
            </NavLink>

            {user?.role === 'ADMIN' && <>
              <div className="sb-section">Manajemen</div>
              <NavLink to="/admin/periods" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
                📅 Periode
              </NavLink>
              <NavLink to="/admin/users" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
                👥 Pengguna
              </NavLink>
              <NavLink to="/admin/classes" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
                🏫 Kelas
              </NavLink>
              <NavLink to="/admin/tasks" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
                📝 Tugas & Soal
              </NavLink>
              <NavLink to="/admin/materials" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
                📚 Materi
              </NavLink>
              <NavLink to="/admin/public-documents" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
                📎 Dokumen Login
              </NavLink>
              <div className={`sb-group${verificationMenuActive?' active':''}${verificationMenuOpen?' open':''}`}>
                <button type="button" className={`sb-group-toggle${verificationMenuActive?' active':''}${verificationMenuOpen?' open':''}`} onClick={()=>setVerificationMenuOpen(v=>!v)} aria-expanded={verificationMenuOpen}>
                  <span>✅ Verifikasi</span>
                  <span className={`sb-group-caret${verificationMenuOpen?' open':''}`}>▾</span>
                </button>
                <div className={`sb-submenu${verificationMenuOpen?' open':''}`}>
                  <NavLink to="/admin/dosen-verifications" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Verifikasi Tahap 1
                  </NavLink>
                  <NavLink to="/admin/payment-verifications" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Verifikasi Tahap 2
                  </NavLink>
                  <NavLink to="/admin/narasumber-verifications" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Verifikasi Narsum
                  </NavLink>
                </div>
              </div>
              <div className={`sb-group${monitoringMenuActive?' active':''}${monitoringMenuOpen?' open':''}`}>
                <button type="button" className={`sb-group-toggle${monitoringMenuActive?' active':''}${monitoringMenuOpen?' open':''}`} onClick={()=>setMonitoringMenuOpen(v=>!v)} aria-expanded={monitoringMenuOpen}>
                  <span>📈 Monitoring</span>
                  <span className={`sb-group-caret${monitoringMenuOpen?' open':''}`}>▾</span>
                </button>
                <div className={`sb-submenu${monitoringMenuOpen?' open':''}`}>
                  <NavLink to="/submissions" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Pengumpulan
                  </NavLink>
                  <NavLink to="/admin/recap-penilaian" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Rekap Penilaian Peserta
                  </NavLink>
                  <NavLink to="/admin/recap-penilaian-narasumber" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Rekap Penilaian Narasumber
                  </NavLink>
                  <NavLink to="/admin/recap-peserta" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Rekap Data Peserta
                  </NavLink>
                  <NavLink to="/admin/recap-narasumber" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Rekap Data Narasumber
                  </NavLink>
                  <NavLink to="/admin/attendance" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Rekap Absensi
                  </NavLink>
                </div>
              </div>
              <div className={`sb-group${surveyMenuActive?' active':''}${surveyMenuOpen?' open':''}`}>
                <button type="button" className={`sb-group-toggle${surveyMenuActive?' active':''}${surveyMenuOpen?' open':''}`} onClick={()=>setSurveyMenuOpen(v=>!v)} aria-expanded={surveyMenuOpen}>
                  <span>📝 Survei</span>
                  <span className={`sb-group-caret${surveyMenuOpen?' open':''}`}>▾</span>
                </button>
                <div className={`sb-submenu${surveyMenuOpen?' open':''}`}>
                  <NavLink to="/admin/survey/isc1-mapping" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Survei ISC1
                  </NavLink>
                  <NavLink to="/admin/survey/ojc" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Survei OJC
                  </NavLink>
                  <NavLink to="/admin/survey/bank-instrumen" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Bank Instrumen Survei
                  </NavLink>
                  <NavLink to="/admin/survey/activation" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Aktivasi Survei
                  </NavLink>
                  <NavLink to="/admin/survey/recap" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Hasil/Rekap Survei
                  </NavLink>
                </div>
              </div>
              <div className={`sb-group${certMenuActive?' active':''}${certMenuOpen?' open':''}`}>
                <button type="button" className={`sb-group-toggle${certMenuActive?' active':''}${certMenuOpen?' open':''}`} onClick={()=>setCertMenuOpen(v=>!v)} aria-expanded={certMenuOpen}>
                  <span>🎓 Sertifikat</span>
                  <span className={`sb-group-caret${certMenuOpen?' open':''}`}>▾</span>
                </button>
                <div className={`sb-submenu${certMenuOpen?' open':''}`}>
                  <NavLink to="/admin/certificates/editor" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Sertifikat Editor
                  </NavLink>
                  <NavLink to="/admin/certificates/published" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Sertifikat Terbit
                  </NavLink>
                </div>
              </div>

              <div className={`sb-group${bankDataMenuActive?' active':''}${bankDataMenuOpen?' open':''}`}>
                <button type="button" className={`sb-group-toggle${bankDataMenuActive?' active':''}${bankDataMenuOpen?' open':''}`} onClick={()=>setBankDataMenuOpen(v=>!v)} aria-expanded={bankDataMenuOpen}>
                  <span>🏦 Bank Data</span>
                  <span className={`sb-group-caret${bankDataMenuOpen?' open':''}`}>▾</span>
                </button>
                <div className={`sb-submenu${bankDataMenuOpen?' open':''}`}>
                  <NavLink to="/admin/bank-soal" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Bank Soal
                  </NavLink>
                  <NavLink to="/admin/bank-instrumen" className={({ isActive }) => `sb-subitem${isActive ? ' active' : ''}`}>
                    Bank Instrumen
                  </NavLink>
                </div>
              </div>
            </>}

            {user?.role === 'DOSEN' && <>
              <div className="sb-section">Pembelajaran</div>
              {!hideVerificationMenus&&<>
                <NavLink to="/dosen/verify" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
                  👨‍🏫 Verifikasi Tahap 1
                </NavLink>
                <NavLink to="/payment/verify" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
                  💳 Verifikasi Tahap 2
                </NavLink>
              </>}
              <NavLink to="/survey" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
                📝 Survei
              </NavLink>
              {surveyLocked&&<div className="admin-survey-lock-note">Selesaikan survei aktif dulu untuk membuka menu lain.</div>}
              <NavLink to="/materials" onClick={guardNav} className={({ isActive }) => navClass(isActive,surveyLocked)}>
                📚 Materi
              </NavLink>
              <NavLink to="/schedule" onClick={guardNav} className={({ isActive }) => navClass(isActive,surveyLocked)}>
                📅 Jadwal
              </NavLink>
              <NavLink to="/tasks" onClick={guardNav} className={({ isActive }) => navClass(isActive,surveyLocked)}>
                📝 Tugas
              </NavLink>
              <NavLink to="/submissions" onClick={guardNav} className={({ isActive }) => navClass(isActive,surveyLocked)}>
                📤 Pengumpulan Saya
              </NavLink>
              <NavLink to="/grades" onClick={guardNav} className={({ isActive }) => navClass(isActive,surveyLocked)}>
                🎯 Nilai Saya
              </NavLink>
              <NavLink to="/my-certificates" onClick={guardNav} className={({ isActive }) => navClass(isActive,surveyLocked)}>
                🎓 Sertifikat Saya
              </NavLink>
            </>}

            {user?.role === 'NARASUMBER' && <>
              <div className="sb-section">Evaluasi</div>
              <NavLink to="/survey" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
                📝 Survei
              </NavLink>
              <NavLink to="/materials" onClick={guardNav} className={({ isActive }) => navClass(isActive,surveyLocked)}>
                📚 Materi
              </NavLink>
              <NavLink to="/schedule" onClick={guardNav} className={({ isActive }) => navClass(isActive,surveyLocked)}>
                📅 Jadwal
              </NavLink>
              <NavLink to="/submissions" onClick={guardNav} className={({ isActive }) => navClass(isActive,surveyLocked)}>
                📥 Evaluasi Tugas
              </NavLink>
              <NavLink to="/my-certificates" onClick={guardNav} className={({ isActive }) => navClass(isActive,surveyLocked)}>
                🎓 Sertifikat Saya
              </NavLink>
            </>}

            <div className="sb-section">Akun</div>
            <NavLink to="/profile" className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}>
              👤 Profil Saya
            </NavLink>
            </>)}
          </nav>

          <div className="sb-footer">
            <div className="sb-user">
              <div className="sb-avatar">{init}</div>
              <div>
                <div className="sb-user-name">{user?.name}</div>
                <div className="sb-user-role">{user?.role}</div>
              </div>
            </div>
            <button className="btn btn-ghost btn-sm sb-logout" onClick={handleLogout}>
              ⏻ Keluar
            </button>
          </div>
        </aside>

        <main className="content">
          <div className="content-mobile-topbar">
            <button
              type="button"
              className="content-mobile-menu-btn"
              onClick={()=>setMobileNavOpen(v=>!v)}
              aria-expanded={mobileNavOpen}
              aria-label="Buka menu navigasi"
            >
              ☰ Menu
            </button>
            <div className="content-mobile-user-chip">
              <span className="sb-avatar">{init}</span>
              <span>{user?.role}</span>
            </div>
          </div>
          <Outlet />
        </main>
      </div>
    </>
  );
}