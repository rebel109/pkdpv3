import React,{useState}from'react';
import{Link}from'react-router-dom';
import{authAPI}from'../services/api';

export default function ForgotPasswordPage(){
  const[email,setEmail]=useState('');
  const[message,setMessage]=useState('');
  const[err,setErr]=useState('');
  const[loading,setLoading]=useState(false);

  const submit=async e=>{
    e.preventDefault();setErr('');setMessage('');setLoading(true);
    try{
      const res=await authAPI.forgotPassword({email});
      setMessage(res.data?.message||'Jika email terdaftar, link reset password akan dikirim.');
    }catch(e){
      setErr(e.response?.data?.message||'Gagal meminta reset password');
    }finally{setLoading(false);}
  };

  return <div className="login-shell">
    <div className="login-hero">
      <div className="login-bubbles" aria-hidden="true">
        <span className="login-bubble b1"/><span className="login-bubble b2"/><span className="login-bubble b3"/><span className="login-bubble b4"/>
        <span className="login-bubble b5"/><span className="login-bubble b6"/><span className="login-bubble b7"/><span className="login-bubble b8"/>
      </div>
      <div className="login-hero-content" style={{maxWidth:560}}>
        <h1 className="login-hero-title" style={{display:'grid',gap:'.35rem',lineHeight:1.08,marginBottom:'1rem'}}>
          <span>Reset Password</span>
          <span>PKDP</span>
        </h1>
        <p className="login-hero-desc" style={{maxWidth:480,lineHeight:1.65,textAlign:'center',margin:'0 auto'}}>
          Masukkan email akun PKDP Anda. Jika email terdaftar, sistem akan mengirim link untuk membuat password baru.
        </p>
      </div>
    </div>
    <div className="login-form-side">
      <div className="card login-form-card auth-card-enter">
        <h2 className="login-form-title">Lupa Password</h2>
        <p className="login-form-subtitle">Link reset berlaku 30 menit.</p>
        {err&&<div className="alert alert-error">{err}</div>}
        {message&&<div className="alert alert-success" style={{color:'#0f5132',background:'#d1e7dd',borderColor:'#badbcc'}}>{message}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" placeholder="nama@email.com" value={email} onChange={e=>setEmail(e.target.value)} required/>
          </div>
          <button className="btn btn-primary btn-lg" style={{width:'100%'}} disabled={loading}>{loading?'Mengirim...':'Kirim Link Reset'}</button>
        </form>
        <p style={{textAlign:'center',marginTop:'1.25rem',fontSize:'.875rem',color:'var(--muted)'}}>
          Ingat password? <Link to="/login" style={{fontWeight:600}}>Masuk</Link>
        </p>
        <p style={{textAlign:'center',marginTop:'.75rem',fontSize:'.875rem',color:'var(--muted)'}}>
          Butuh bantuan? <a href="https://wa.me/6289627102416" target="_blank" rel="noreferrer" style={{fontWeight:600}}>Silahkan hubungi admin</a>
        </p>
      </div>
    </div>
  </div>;
}
