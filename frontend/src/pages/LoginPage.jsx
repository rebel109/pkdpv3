import React,{useState,useEffect}from'react';
import{Link,useNavigate}from'react-router-dom';
import{useAuth}from'../context/AuthContext';
import{periodAPI,publicDocumentsAPI,buildFileUrl}from'../services/api';

export default function LoginPage(){
  const{login}=useAuth();const nav=useNavigate();
  const[form,setForm]=useState({email:'',password:''});
  const[err,setErr]=useState('');const[loading,setLoading]=useState(false);
  const[activePeriods,setActivePeriods]=useState([]);
  const[publicDocs,setPublicDocs]=useState([]);
  const[loginLogoUrl,setLoginLogoUrl]=useState('');
  const[leavingToRegister,setLeavingToRegister]=useState(false);

  const goRegister=e=>{
    e.preventDefault();
    if(leavingToRegister) return;
    setLeavingToRegister(true);
    setTimeout(()=>nav('/register'),620);
  };

  useEffect(()=>{
    periodAPI.getAll().then(r=>setActivePeriods(r.data.filter(p=>p.is_active))).catch(()=>{});
    publicDocumentsAPI.listPublic().then(r=>setPublicDocs(r.data||[])).catch(()=>setPublicDocs([]));
    publicDocumentsAPI.getLoginLogo()
      .then(r=>{
        const raw=r.data?.logo_url||'';
        setLoginLogoUrl(raw?buildFileUrl(raw):'');
      })
      .catch(()=>setLoginLogoUrl(''));
  },[]);

  const submit=async e=>{
    e.preventDefault();setErr('');setLoading(true);
    try{
      const user=await login(form.email,form.password);
      if((user?.role==='DOSEN'||user?.role==='NARASUMBER')&&user?.profile_complete){
        sessionStorage.setItem('pkdp_attendance_reminder','1');
      }
      nav(user?.restricted_to_certificates?'/my-certificates':'/dashboard');
    }
    catch(e){setErr(e.response?.data?.message||'Login gagal');}
    finally{setLoading(false);}
  };
  return(
    <div className={`login-shell ${leavingToRegister?'auth-page-leaving':''}`}>
      <div className="login-hero">
        <div className="login-bubbles" aria-hidden="true">
          <span className="login-bubble b1"/>
          <span className="login-bubble b2"/>
          <span className="login-bubble b3"/>
          <span className="login-bubble b4"/>
          <span className="login-bubble b5"/>
          <span className="login-bubble b6"/>
          <span className="login-bubble b7"/>
          <span className="login-bubble b8"/>
        </div>
        <div className="login-hero-content">
          <h1 className="login-hero-title">
            {loginLogoUrl&&(
              <span className="login-title-logo-inline-wrap">
                <img src={loginLogoUrl} alt="Logo instansi" className="login-institution-logo"/>
              </span>
            )}
            <span>Universitas Islam Negeri</span>
            <span>Raden Fatah Palembang</span>
          </h1>
          <p className="login-hero-desc">
            Platform manajemen pembelajaran dan penilaian berbasis digital untuk program PKDP.
          </p>
          <div className="glass-inline-note login-mobile-note">
            Masuk menggunakan akun yang telah terdaftar untuk mengakses materi, tugas, survei, dan sertifikat.
          </div>
          {activePeriods.length>0&&(
            <div className="login-active-periods">
              <div className="login-active-periods-label">Pendaftaran terbuka:</div>
              {activePeriods.map(p=><div key={p.id} className="login-active-period-item">{p.label}</div>)}
            </div>
          )}

          {publicDocs.length>0&&(
            <div className="login-public-docs">
              <div className="login-public-docs-title">Informasi PKDP</div>
              <div className="login-public-docs-list">
                {publicDocs.map(d=>(
                  <div key={d.id} className="login-public-doc-item">
                    <div>
                      <div className="login-public-doc-type">{d.doc_type==='GUIDE'?'Panduan':d.doc_type==='REGULATION'?'Peraturan':'Informasi'}</div>
                      <div className="login-public-doc-name">{d.title}</div>
                    </div>
                    <a href={publicDocumentsAPI.downloadUrl(d.id)} className="btn btn-outline btn-sm login-public-doc-btn">⬇ Download</a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="login-form-side">
        <div className="card login-form-card auth-card-enter">
          <h2 className="login-form-title">Masuk ke PKDP</h2>
          <p className="login-form-subtitle">Gunakan akun yang telah terdaftar</p>
          {err&&<div className="alert alert-error">{err}</div>}
          <form onSubmit={submit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="nama@email.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/>
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/>
              <div style={{textAlign:'right',marginTop:'.45rem'}}>
                <Link to="/forgot-password" style={{fontSize:'.82rem',fontWeight:600}}>Lupa password?</Link>
              </div>
            </div>
            <button className="btn btn-primary btn-lg" style={{width:'100%'}} disabled={loading}>{loading?'Memproses...':'Masuk'}</button>
          </form>
          <p style={{textAlign:'center',marginTop:'1.25rem',fontSize:'.875rem',color:'var(--muted)'}}>
            Belum punya akun? <a href="/register" onClick={goRegister} style={{fontWeight:600}}>Daftar sekarang</a>
          </p>
        </div>
      </div>
    </div>
  );
}
