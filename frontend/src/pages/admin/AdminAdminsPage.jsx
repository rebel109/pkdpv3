import React,{useEffect,useState}from'react';
import { createPortal } from 'react-dom';
import{usersAPI,authAPI}from'../../services/api';
import StatusBadge from'../../components/StatusBadge';

export default function AdminAdminsPage(){
  const[admins,setAdmins]=useState([]);
  const[modal,setModal]=useState(false);
  const[form,setForm]=useState({name:'',email:'',password:''});
  const[editId,setEditId]=useState(null);
  const[msg,setMsg]=useState('');const[loading,setLoading]=useState(false);

  const load=()=>{usersAPI.getAll({role:'ADMIN'}).then(r=>setAdmins(r.data));};
  useEffect(()=>{load();},[]);

  const open=(u=null)=>{
    setForm(u?{name:u.name,email:u.email,password:''}:{name:'',email:'',password:''});
    setEditId(u?.id||null);setModal(true);setMsg('');
  };

  const save=async e=>{
    e.preventDefault();setLoading(true);setMsg('');
    try{
      if(editId){await usersAPI.update(editId,{...form,name:form.name,email:form.email,password:form.password||undefined});}
      else{await authAPI.register({name:form.name,email:form.email,password:form.password,role:'ADMIN'});}
      setModal(false);load();
    }catch(e){setMsg(e.response?.data?.message||'Gagal menyimpan');}
    finally{setLoading(false);}
  };

  return(
    <div>
      <div className="ph"><div><h1>Manajemen Admin</h1><p>Kelola akun administrator</p></div>
        <button className="btn btn-primary" onClick={()=>open()}>+ Tambah Admin</button>
      </div>

      {admins.length===0?(
        <div className="card"><div className="empty"><div className="empty-icon">👤</div><p>Belum ada admin</p></div></div>
      ):(
        <div className="card">
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Nama</th><th>Email</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {admins.map(a=>(
                  <tr key={a.id}>
                    <td style={{fontWeight:500}}>{a.name}</td>
                    <td style={{fontSize:'.82rem',color:'var(--muted)'}}>{a.email}</td>
                    <td><StatusBadge status={a.status}/></td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={()=>open(a)}>Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal&&createPortal(
        <div className="modal-overlay" onClick={()=>setModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-hd"><span className="modal-title">{editId?'Edit':'Tambah'} Admin</span><button className="modal-close" onClick={()=>setModal(false)}>×</button></div>
            {msg&&<div className="alert alert-error">{msg}</div>}
            <form onSubmit={save}>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Nama</label><input className="form-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></div>
                <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></div>
              </div>
              <div className="form-group"><label className="form-label">Password {editId&&'(kosongkan = tidak ganti)'}</label><input className="form-input" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required={!editId} minLength={6}/></div>
              <div style={{display:'flex',gap:'.75rem',justifyContent:'flex-end'}}>
                <button className="btn btn-primary" disabled={loading}>Simpan</button>
                <button type="button" className="btn btn-ghost" onClick={()=>setModal(false)}>Batal</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}