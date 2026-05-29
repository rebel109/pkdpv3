import React,{useState,useEffect}from'react';
import{useNavigate}from'react-router-dom';
import{authAPI,periodAPI,narasumberAPI}from'../services/api';

export default function RegisterPage(){
  const nav=useNavigate();
  const[form,setForm]=useState({name:'',email:'',password:'',confirmPassword:'',role:'DOSEN',period_id:'',consent_file_upload:null});
  const[periods,setPeriods]=useState([]);
  const[activePeriods,setActivePeriods]=useState([]);
  const[templateUrl,setTemplateUrl]=useState(null);
  const[err,setErr]=useState('');
  const[loading,setLoading]=useState(false);
  const[leavingToLogin,setLeavingToLogin]=useState(false);
  const[roleAnimTick,setRoleAnimTick]=useState(0);
  const[roleAnimDir,setRoleAnimDir]=useState('forward');
  const[emailFocused,setEmailFocused]=useState(false);
  const[showPassword,setShowPassword]=useState(false);
  const[showConfirmPassword,setShowConfirmPassword]=useState(false);
  const passwordInputType=showPassword?'text':'password';
  const confirmPasswordInputType=showConfirmPassword?'text':'password';
  const eyeButtonStyle={position:'absolute',right:'.5rem',top:'50%',transform:'translateY(-50%)',padding:'.35rem .45rem',minHeight:'auto',display:'inline-flex',alignItems:'center',justifyContent:'center'};
  const passwordInputStyle={paddingRight:'3rem'};
  const passwordsMismatch=Boolean(form.confirmPassword)&&form.password!==form.confirmPassword;
  const validatePasswords=()=>{
    if(form.password!==form.confirmPassword){
      setErr('Password dan ulang password harus sama');
      return false;
    }
    return true;
  };

  const handleConsentFile=e=>{
    const input=e.target;
    const file=input.files?.[0]||null;
    if(file&&file.size>2*1024*1024){
      input.value='';
      setForm(f=>({...f,consent_file_upload:null}));
      setErr('File terlalu besar. Maks 2MB');
      alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
      return;
    }
    setForm(f=>({...f,consent_file_upload:file}));
  };

  const switchToDosen=()=>{
    if(form.role==='DOSEN') return;
    setRoleAnimDir('backward');
    setForm(f=>({...f,role:'DOSEN',period_id:'',password:'',confirmPassword:'',consent_file_upload:null}));
    setRoleAnimTick(t=>t+1);
  };

  const switchToNarasumber=()=>{
    if(form.role==='NARASUMBER') return;
    setRoleAnimDir('forward');
    setForm(f=>({...f,role:'NARASUMBER',period_id:'',password:'',confirmPassword:''}));
    setRoleAnimTick(t=>t+1);
  };

  const goLogin=e=>{
    e.preventDefault();
    if(leavingToLogin) return;
    setLeavingToLogin(true);
    setTimeout(()=>nav('/login'),620);
  };

  useEffect(()=>{
    periodAPI.getAll().then(r=>{
      setPeriods(r.data);
      setActivePeriods(r.data.filter(p=>p.is_active));
    }).catch(()=>{});

    narasumberAPI.template().then(r=>setTemplateUrl(r.data?.template_url||null)).catch(()=>setTemplateUrl(null));
  },[]);

  const submit=async e=>{
    e.preventDefault();
    setErr('');
    setLoading(true);
    try{
      if(!hasActivePeriod){
        setErr('Pendaftaran sedang ditutup. Hubungi admin untuk informasi periode aktif.');
        setLoading(false);
        return;
      }

      if(form.role==='DOSEN'&&!form.period_id){
        setErr('Pilih periode angkatan terlebih dahulu');
        setLoading(false);
        return;
      }

      if(form.role==='NARASUMBER'){
        if(!form.name||!form.email||!form.password||!form.confirmPassword){
          setErr('Lengkapi nama, email, password, dan ulang password terlebih dahulu');
          setLoading(false);
          return;
        }
        if(!validatePasswords()){
          setLoading(false);
          return;
        }
        if(!form.email.toLowerCase().endsWith('@radenfatah.ac.id')){
          setErr('Email narasumber wajib menggunakan @radenfatah.ac.id');
          setLoading(false);
          return;
        }
        if(!form.period_id){
          setErr('Pilih periode penugasan terlebih dahulu');
          setLoading(false);
          return;
        }
        if(!form.consent_file_upload){
          setErr('Surat kesediaan narasumber wajib diunggah');
          setLoading(false);
          return;
        }

        const fd=new FormData();
        fd.append('name',form.name);
        fd.append('email',form.email);
        fd.append('password',form.password);
        fd.append('role','NARASUMBER');
        if(form.period_id) fd.append('period_id',form.period_id);
        fd.append('consent_file_upload',form.consent_file_upload);
        const res=await authAPI.registerNarasumber(fd);

        alert(res.data?.message||'Pengajuan narasumber berhasil. Jika email sudah punya akun, password akun lama tetap digunakan.');
        nav('/login');
        return;
      }

      if(!validatePasswords()){
        setLoading(false);
        return;
      }

      await authAPI.register({
        name:form.name,
        email:form.email,
        password:form.password,
        role:form.role,
        period_id:form.period_id||null
      });
      alert('Registrasi berhasil! Silakan login.');
      nav('/login');
    }catch(e){
      setErr(e.response?.data?.message||'Registrasi gagal');
    }finally{setLoading(false);}
  };

  const hasActivePeriod=activePeriods.length>0;

  return(
    <div className={`register-shell auth-page-enter ${leavingToLogin?'auth-page-leaving':''}`}>
      <div className="register-hero" aria-hidden="true">
        <div className="login-bubbles">
          <span className="login-bubble b1"/>
          <span className="login-bubble b2"/>
          <span className="login-bubble b3"/>
          <span className="login-bubble b4"/>
          <span className="login-bubble b5"/>
          <span className="login-bubble b6"/>
          <span className="login-bubble b7"/>
          <span className="login-bubble b8"/>
        </div>
      </div>
      <div className="card register-card auth-card-enter">
        <h2 className="register-title">{form.role==='NARASUMBER'?'Daftar Akun Narasumber':'Daftar Akun Peserta'}</h2>
        <p className="register-subtitle">Buat akun untuk mengikuti program PKDP</p>
        {err&&<div className="alert alert-error">{err}</div>}

        <div style={{marginBottom:'1.5rem'}}>
          <label style={{fontSize:'.78rem',fontWeight:600,color:'#ffffff',textTransform:'uppercase',letterSpacing:'.04em',display:'block',marginBottom:'.5rem'}}>Daftar Sebagai</label>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.75rem'}}>
            <button type="button" onClick={switchToDosen}
              style={{padding:'1rem',borderRadius:'var(--radius)',border:`2px solid ${form.role==='DOSEN'?'var(--primary)':'var(--border)'}`,
                background:form.role==='DOSEN'?'rgba(20,90,132,.34)':'rgba(10,42,66,.28)',cursor:'pointer',textAlign:'left',transition:'.2s',color:'#eaf7ff'}}>
              <div style={{fontWeight:700,marginBottom:'.25rem',color:form.role==='DOSEN'?'#8fe6ff':'#d2ebf8'}}>📚 Peserta</div>
              <div style={{fontSize:'.75rem',color:'rgba(228,245,255,.86)'}}>Dosen Pemula / Mahasiswa</div>
            </button>
            <button type="button" onClick={switchToNarasumber}
              style={{padding:'1rem',borderRadius:'var(--radius)',border:`2px solid ${form.role==='NARASUMBER'?'var(--primary)':'var(--border)'}`,
                background:form.role==='NARASUMBER'?'rgba(20,90,132,.34)':'rgba(10,42,66,.28)',cursor:'pointer',textAlign:'left',transition:'.2s',color:'#eaf7ff'}}>
              <div style={{fontWeight:700,marginBottom:'.25rem',color:form.role==='NARASUMBER'?'#8fe6ff':'#d2ebf8'}}>🎓 Narasumber</div>
              <div style={{fontSize:'.75rem',color:'rgba(228,245,255,.86)'}}>Pengajar / Pembimbing</div>
            </button>
          </div>
        </div>

        <form onSubmit={submit}>
          {form.role==='NARASUMBER'?(
            <div className={`register-role-panel-switch ${roleAnimDir==='forward'?'is-forward':'is-backward'} register-narasumber-single`} key={`ns-single-${roleAnimTick}`}>
              <div className="register-ns-grid">
                <div className="form-group">
                  <label className="form-label">Nama Lengkap</label>
                  <input className="form-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/>
                </div>
                <div className="form-group" style={{position:'relative'}}>
                  <label className="form-label">Email</label>
                  <input
                    className="form-input"
                    type="email"
                    value={form.email}
                    onChange={e=>setForm({...form,email:e.target.value})}
                    onFocus={()=>setEmailFocused(true)}
                    onBlur={()=>setEmailFocused(false)}
                    required
                  />
                  {emailFocused&&(
                    <div
                      style={{
                        position:'absolute',
                        top:'100%',
                        right:0,
                        marginTop:'.35rem',
                        maxWidth:'260px',
                        fontSize:'.74rem',
                        color:'#dff4ff',
                        background:'rgba(7,34,58,.96)',
                        border:'1px solid rgba(163,228,255,.45)',
                        borderRadius:'10px',
                        padding:'.45rem .6rem',
                        lineHeight:1.45,
                        boxShadow:'0 10px 24px rgba(0,0,0,.18)',
                        zIndex:3
                      }}
                    >
                      Email narasumber wajib berakhiran <strong>@radenfatah.ac.id</strong>.
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <div style={{position:'relative'}}>
                    <input className="form-input" type={passwordInputType} minLength={6} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} style={passwordInputStyle} required/>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Sembunyikan password':'Tampilkan password'} title={showPassword?'Sembunyikan password':'Tampilkan password'} style={eyeButtonStyle}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {showPassword?(
                          <>
                            <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-5 0-9.27-3.11-11-8 1.01-2.85 2.87-5.04 5.19-6.4"/>
                            <path d="M1 1l22 22"/>
                            <path d="M9.53 9.53A3 3 0 0 0 12 15a3 3 0 0 0 2.47-5.47"/>
                            <path d="M14.47 14.47 9.53 9.53"/>
                            <path d="M21.17 8.83A10.97 10.97 0 0 0 12 4c-1.48 0-2.9.29-4.2.82"/>
                          </>
                        ):(
                          <>
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z"/>
                            <circle cx="12" cy="12" r="3"/>
                          </>
                        )}
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Ulang Password</label>
                  <div style={{position:'relative'}}>
                    <input className="form-input" type={confirmPasswordInputType} minLength={6} value={form.confirmPassword} onChange={e=>setForm({...form,confirmPassword:e.target.value})} style={passwordInputStyle} required/>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={()=>setShowConfirmPassword(v=>!v)} aria-label={showConfirmPassword?'Sembunyikan ulang password':'Tampilkan ulang password'} title={showConfirmPassword?'Sembunyikan ulang password':'Tampilkan ulang password'} style={eyeButtonStyle}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {showConfirmPassword?(
                          <>
                            <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-5 0-9.27-3.11-11-8 1.01-2.85 2.87-5.04 5.19-6.4"/>
                            <path d="M1 1l22 22"/>
                            <path d="M9.53 9.53A3 3 0 0 0 12 15a3 3 0 0 0 2.47-5.47"/>
                            <path d="M14.47 14.47 9.53 9.53"/>
                            <path d="M21.17 8.83A10.97 10.97 0 0 0 12 4c-1.48 0-2.9.29-4.2.82"/>
                          </>
                        ):(
                          <>
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z"/>
                            <circle cx="12" cy="12" r="3"/>
                          </>
                        )}
                      </svg>
                    </button>
                  </div>
                  {passwordsMismatch&&<p style={{fontSize:'.76rem',color:'var(--danger)',marginTop:'.45rem'}}>Password tidak sama</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Periode Penugasan</label>
                  {hasActivePeriod?(
                    <select className="form-select" value={form.period_id} onChange={e=>setForm({...form,period_id:e.target.value})} required>
                      <option value="">— Pilih Periode —</option>
                      {activePeriods.map(p=>(
                        <option key={p.id} value={p.id}>{p.label}</option>
                      ))}
                    </select>
                  ):(
                    <div className="form-input" style={{background:'var(--bg)',color:'var(--muted)'}}>
                      Sedang ditutup
                    </div>
                  )}
                  <p style={{fontSize:'.72rem',color:'var(--muted)',marginTop:'.3rem'}}>Jika email sudah terdaftar, sistem memakai akun lama dan password tidak diubah.</p>
                </div>
              </div>

              <div className="card register-consent-card">
                <div className="register-consent-title">Surat Kesediaan Narasumber</div>
                <p className="register-consent-desc">
                  Unduh template surat, isi/tandatangani, lalu unggah kembali saat registrasi.
                </p>
                <div className="register-consent-actions">
                  {templateUrl?(
                    <a className="btn btn-outline btn-sm" href={templateUrl} target="_blank">Download Template Surat</a>
                  ):(
                    <span className="register-consent-warning">Template belum tersedia. Hubungi admin.</span>
                  )}
                </div>
                <label className="form-label">Upload Surat Kesediaan *</label>
                <input className="form-input" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={handleConsentFile} required/>
                <p style={{fontSize:'.72rem',color:'var(--muted)',marginTop:'.3rem'}}>Maksimal 2MB</p>
              </div>

              {!hasActivePeriod&&(
                <div className="alert alert-warning" style={{fontSize:'.82rem'}}>
                  ⚠️ Pendaftaran sedang ditutup. Hubungi Admin untuk mengaktifkan periode.
                </div>
              )}

              <button className="btn btn-primary btn-lg" style={{width:'100%',marginTop:'.35rem'}} disabled={loading||!hasActivePeriod}>
                {loading?'Mendaftar...':'Daftar'}
              </button>
            </div>
          ):(
            <>
              <div className="form-group">
                <label className="form-label">Nama Lengkap</label>
                <input className="form-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/>
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/>
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{position:'relative'}}>
                  <input className="form-input" type={passwordInputType} minLength={6} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} style={passwordInputStyle} required/>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Sembunyikan password':'Tampilkan password'} title={showPassword?'Sembunyikan password':'Tampilkan password'} style={eyeButtonStyle}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {showPassword?(
                        <>
                          <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-5 0-9.27-3.11-11-8 1.01-2.85 2.87-5.04 5.19-6.4"/>
                          <path d="M1 1l22 22"/>
                          <path d="M9.53 9.53A3 3 0 0 0 12 15a3 3 0 0 0 2.47-5.47"/>
                          <path d="M14.47 14.47 9.53 9.53"/>
                          <path d="M21.17 8.83A10.97 10.97 0 0 0 12 4c-1.48 0-2.9.29-4.2.82"/>
                        </>
                      ):(
                        <>
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </>
                      )}
                    </svg>
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Ulang Password</label>
                <div style={{position:'relative'}}>
                  <input className="form-input" type={confirmPasswordInputType} minLength={6} value={form.confirmPassword} onChange={e=>setForm({...form,confirmPassword:e.target.value})} style={passwordInputStyle} required/>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={()=>setShowConfirmPassword(v=>!v)} aria-label={showConfirmPassword?'Sembunyikan ulang password':'Tampilkan ulang password'} title={showConfirmPassword?'Sembunyikan ulang password':'Tampilkan ulang password'} style={eyeButtonStyle}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {showConfirmPassword?(
                        <>
                          <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-5 0-9.27-3.11-11-8 1.01-2.85 2.87-5.04 5.19-6.4"/>
                          <path d="M1 1l22 22"/>
                          <path d="M9.53 9.53A3 3 0 0 0 12 15a3 3 0 0 0 2.47-5.47"/>
                          <path d="M14.47 14.47 9.53 9.53"/>
                          <path d="M21.17 8.83A10.97 10.97 0 0 0 12 4c-1.48 0-2.9.29-4.2.82"/>
                        </>
                      ):(
                        <>
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </>
                      )}
                    </svg>
                  </button>
                </div>
                {passwordsMismatch&&<p style={{fontSize:'.76rem',color:'var(--danger)',marginTop:'.45rem'}}>Password tidak sama</p>}
              </div>

              <div className={`form-group register-role-panel-switch ${roleAnimDir==='forward'?'is-forward':'is-backward'}`} key={`period-${form.role}-${roleAnimDir}-${roleAnimTick}`}>
                <label className="form-label">
                  Periode Angkatan
                  {!hasActivePeriod&&<span style={{color:'var(--danger)',marginLeft:'.3rem'}}>*</span>}
                </label>
                {hasActivePeriod?(
                  <select className="form-select" value={form.period_id} onChange={e=>setForm({...form,period_id:e.target.value})} required>
                    <option value="">— Pilih Periode —</option>
                    {activePeriods.map(p=>(
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                  </select>
                ):(
                  <div className="form-input" style={{background:'var(--bg)',color:'var(--muted)'}}>
                    Sedang ditutup
                  </div>
                )}
              </div>

              {!hasActivePeriod&&(
                <div className="alert alert-warning" style={{fontSize:'.82rem'}}>
                  ⚠️ Pendaftaran sedang ditutup. Hubungi Admin untuk mengaktifkan periode.
                </div>
              )}

              <button className="btn btn-primary btn-lg" style={{width:'100%',marginTop:'.5rem'}} disabled={loading||!hasActivePeriod}>
                {loading?'Mendaftar...':'Daftar'}
              </button>
            </>
          )}
        </form>
        <p style={{textAlign:'center',marginTop:'1.25rem',fontSize:'.875rem',color:'var(--muted)'}}>
          Sudah punya akun? <a href="/login" onClick={goLogin} style={{fontWeight:600}}>Masuk</a>
        </p>
      </div>
    </div>
  );
}
