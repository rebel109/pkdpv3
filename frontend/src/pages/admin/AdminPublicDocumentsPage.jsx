import React,{useEffect,useState}from'react';
import { createPortal } from 'react-dom';
import{publicDocumentsAPI}from'../../services/api';

const DOC_TYPES=[
  {value:'GUIDE',label:'Panduan PKDP'},
  {value:'REGULATION',label:'Peraturan PKDP'},
  {value:'NEWS',label:'Informasi / Berita'}
];

export default function AdminPublicDocumentsPage(){
  const[docs,setDocs]=useState([]);
  const[modal,setModal]=useState(false);
  const[editId,setEditId]=useState(null);
  const[form,setForm]=useState({title:'',description:'',doc_type:'GUIDE',is_published:1});
  const[file,setFile]=useState(null);
  const[msg,setMsg]=useState('');
  const[logoFile,setLogoFile]=useState(null);
  const[logoPreview,setLogoPreview]=useState('');
  const[logoSaving,setLogoSaving]=useState(false);
  const[logoMsg,setLogoMsg]=useState('');
  const[logoUrl,setLogoUrl]=useState('');

  const load=()=>publicDocumentsAPI.listAdmin().then(r=>setDocs(r.data)).catch(()=>setDocs([]));

  const loadLogo=()=>publicDocumentsAPI.getLoginLogo()
    .then(r=>setLogoUrl(r.data?.logo_url||''))
    .catch(()=>setLogoUrl(''));

  useEffect(()=>{load();loadLogo();},[]);

  const open=(d=null)=>{
    setEditId(d?.id||null);
    setForm(d?{title:d.title||'',description:d.description||'',doc_type:d.doc_type||'GUIDE',is_published:d.is_published?1:0}:{title:'',description:'',doc_type:'GUIDE',is_published:1});
    setFile(null);
    setMsg('');
    setModal(true);
  };

  const validateFile=(file)=>file&&file.size>2*1024*1024;
  const rejectLargeFile=(input,setter,setterMsg)=>{
    input.value='';
    setter(null);
    setterMsg('File terlalu besar. Maks 2MB');
    alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
  };
  const handleLogoFile=e=>{
    const input=e.target;
    const selected=input.files?.[0]||null;
    if(validateFile(selected)) return rejectLargeFile(input,setLogoFile,setLogoMsg);
    setLogoFile(selected);
    setLogoPreview(selected?URL.createObjectURL(selected):'');
    setLogoMsg('');
  };
  const handleDocumentFile=e=>{
    const input=e.target;
    const selected=input.files?.[0]||null;
    if(validateFile(selected)) return rejectLargeFile(input,setFile,setMsg);
    setFile(selected);
  };

  const save=async e=>{
    e.preventDefault();
    setMsg('');
    try{
      const fd=new FormData();
      fd.append('title',form.title);
      fd.append('description',form.description||'');
      fd.append('doc_type',form.doc_type);
      fd.append('is_published',String(form.is_published));
      if(file) fd.append('file',file);
      if(editId){
        await publicDocumentsAPI.update(editId,fd);
      }else{
        if(!file){setMsg('File PDF wajib diunggah');return;}
        await publicDocumentsAPI.create(fd);
      }
      setModal(false);
      load();
    }catch(err){
      setMsg(err.response?.data?.message||'Gagal menyimpan dokumen');
    }
  };

  const saveLogo=async e=>{
    e.preventDefault();
    setLogoMsg('');
    if(!logoFile){setLogoMsg('Pilih file logo terlebih dahulu');return;}
    setLogoSaving(true);
    try{
      const fd=new FormData();
      fd.append('file',logoFile);
      await publicDocumentsAPI.uploadLoginLogo(fd);
      setLogoFile(null);
      setLogoPreview('');
      loadLogo();
      setLogoMsg('Logo login berhasil diperbarui');
    }catch(err){
      setLogoMsg(err.response?.data?.message||'Gagal upload logo');
    }finally{
      setLogoSaving(false);
    }
  };

  const togglePublish=async id=>{
    try{await publicDocumentsAPI.togglePublish(id);load();}
    catch(e){alert(e.response?.data?.message||'Gagal mengubah publikasi');}
  };

  const remove=async id=>{
    if(!confirm('Hapus dokumen ini?')) return;
    try{await publicDocumentsAPI.remove(id);load();}
    catch(e){alert(e.response?.data?.message||'Gagal menghapus');}
  };

  const labelType=t=>DOC_TYPES.find(x=>x.value===t)?.label||t;
  const downloadUrl=id=>publicDocumentsAPI.downloadUrl(id);

  return(
    <div>
      <div className="ph">
        <div>
          <h1>Dokumen Publik Login</h1>
          <p>Kelola panduan/peraturan PKDP yang tampil di halaman login</p>
        </div>
        <button className="btn btn-primary" onClick={()=>open()}>+ Tambah Dokumen</button>
      </div>

      <div className="card admin-card-spaced">
        <h2 className="card-title">Logo Instansi Halaman Login</h2>
        <p className="admin-inline-note" style={{marginBottom:'.75rem'}}>Format gambar: PNG/JPG/JPEG/GIF/WEBP (maks 2MB).</p>
        {logoMsg&&<div className={logoMsg.includes('berhasil')?'alert alert-success':'alert alert-error'}>{logoMsg}</div>}
        <form onSubmit={saveLogo}>
          <div className="admin-dropzone-preview-wrap" style={{marginBottom:'.75rem'}}>
            {(logoPreview||logoUrl)&&(
              <img className="admin-dropzone-preview" src={logoPreview||logoUrl} alt="Logo instansi"/>
            )}
            {!logoPreview&&!logoUrl&&<div className="admin-inline-note">Belum ada logo terpasang</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Upload Logo (maks 2MB)</label>
            <input
              className="form-input"
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
              onChange={handleLogoFile}
            />
          </div>
          <button className="btn btn-primary" disabled={logoSaving}>{logoSaving?'Mengunggah...':'Simpan Logo Login'}</button>
        </form>
      </div>

      <div className="card">
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr>
                <th>Judul</th>
                <th>Tipe</th>
                <th>Status</th>
                <th>Dibuat</th>
                <th>File</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {docs.map(d=>(
                <tr key={d.id}>
                  <td className="admin-meta-strong">{d.title}</td>
                  <td>{labelType(d.doc_type)}</td>
                  <td>
                    <span className={`badge ${d.is_published?'badge-verified':'badge-blocked'}`}>
                      {d.is_published?'Published':'Hidden'}
                    </span>
                  </td>
                  <td className="admin-meta-sub">{new Date(d.created_at).toLocaleDateString('id-ID')}</td>
                  <td>
                    <a href={downloadUrl(d.id)} className="btn btn-outline btn-sm">⬇ Download</a>
                  </td>
                  <td>
                    <div className="admin-action-group-tight">
                      <button className="btn btn-outline btn-sm" onClick={()=>open(d)}>Edit</button>
                      <button className={`btn btn-sm ${d.is_published?'btn-soft-warning':'btn-soft-success'}`} onClick={()=>togglePublish(d.id)}>{d.is_published?'Hide':'Publish'}</button>
                      <button className="btn btn-danger btn-sm" onClick={()=>remove(d.id)}>Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!docs.length&&<tr><td colSpan={6} className="empty">Belum ada dokumen publik</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {modal&&createPortal(
        <div className="modal-overlay" onClick={()=>setModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
          <div className="modal-hd">
            <span className="modal-title">{editId?'Edit':'Tambah'} Dokumen Publik</span>
            <button className="modal-close" onClick={()=>setModal(false)}>×</button>
          </div>
          {msg&&<div className="alert alert-error">{msg}</div>}
          <form onSubmit={save}>
            <div className="form-group">
              <label className="form-label">Judul</label>
              <input className="form-input" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} required/>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Tipe Dokumen</label>
                <select className="form-select" value={form.doc_type} onChange={e=>setForm(f=>({...f,doc_type:e.target.value}))}>
                  {DOC_TYPES.map(t=><option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status Publikasi</label>
                <select className="form-select" value={form.is_published} onChange={e=>setForm(f=>({...f,is_published:Number(e.target.value)}))}>
                  <option value={1}>Published</option>
                  <option value={0}>Hidden</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Deskripsi</label>
              <textarea className="form-textarea" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/>
            </div>
            <div className="form-group">
              <label className="form-label">Upload PDF {editId?'(opsional ganti file)':'*'} maks 2MB</label>
              <input className="form-input" type="file" accept="application/pdf" onChange={handleDocumentFile} required={!editId}/>
            </div>
            <div className="admin-form-actions">
              <button className="btn btn-primary">Simpan</button>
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
