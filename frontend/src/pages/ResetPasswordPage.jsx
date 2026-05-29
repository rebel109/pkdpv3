import React,{useState}from'react';
import{Link,useNavigate,useParams}from'react-router-dom';
import{authAPI}from'../services/api';

export default function ResetPasswordPage(){
  const{token}=useParams();
  const nav=useNavigate();
  const[form,setForm]=useState({password:'',confirmPassword:''});
  const[message,setMessage]=useState('');
  const[err,setErr]=useState('');
  const[loading,setLoading]=useState(false);

  const submit=async e=>{
    e.preventDefault();setErr('');setMessage('');
    if(form.password!==form.confirmPassword){setErr('Password dan ulang password harus sama');return;}
    setLoading(true);
    try{
      const res=await authAPI.resetPassword({token,password:form.password});
      setMessage(res.data?.message||'Password berhasil diubah.');
      setTimeout(()=>nav('/login'),1200);
    }catch(e){
      setErr(e.response?.data?.message||'Gagal reset password');
    }finally{setLoading(false);}
  };

  return <div className="login-shell">
    <div className="login-hero">
      <div className="login-bubbles" aria-hidden="true">
        <span className="login-bubble b1"/><span className="login-bubble b2"/><span className="login-bubble b3"/><span className="login-bubble b4"/>
        <span className="login-bubble b5"/><span className="login-bubble b6"/><span className="login-bubble b7"/><span className="login-bubble b8"/>
      </div>
      <div className="login-hero-content">
        <h1 className="login-hero-title"><span>Password Baru</span><span>PKDP</span></h1>
        <p className="login-hero-desc">Buat password baru minimal 6 karakter untuk akun PKDP Anda.</p>
      </div>
    </div>
    <div className="login-form-side">
      <div className="card login-form-card auth-card-enter">
        <h2 className="login-form-title">Reset Password</h2>
        <p className="login-form-subtitle">Setelah berhasil, Anda akan diarahkan ke halaman login.</p>
        {err&&<div className="alert alert-error">{err}</div>}
        {message&&<div className="alert alert-success">{message}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Password Baru</label>
            <input className="form-input" type="password" minLength={6} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/>
          </div>
          <div className="form-group">
            <label className="form-label">Ulang Password Baru</label>
            <input className="form-input" type="password" minLength={6} value={form.confirmPassword} onChange={e=>setForm({...form,confirmPassword:e.target.value})} required/>
          </div>
          <button className="btn btn-primary btn-lg" style={{width:'100%'}} disabled={loading}>{loading?'Menyimpan...':'Simpan Password Baru'}</button>
        </form>
        <p style={{textAlign:'center',marginTop:'1.25rem',fontSize:'.875rem',color:'var(--muted)'}}>
          Kembali ke <Link to="/login" style={{fontWeight:600}}>Login</Link>
        </p>
      </div>
    </div>
  </div>;
}
