import React,{useEffect,useMemo,useRef,useState}from'react';
import { createPortal } from 'react-dom';
import{periodAPI,questionBanksAPI}from'../../services/api';

export default function AdminQuestionBanksPage(){
  const[banks,setBanks]=useState([]);
  const[periods,setPeriods]=useState([]);
  const activePeriods=periods.filter(p=>p.is_active);
  const hasActivePeriod=activePeriods.length>0;
  const[filter,setFilter]=useState({period_id:'',status:''});
  const[modal,setModal]=useState(false);
  const[detail,setDetail]=useState(null);
  const[itemForm,setItemForm]=useState({order_no:1,question_text:'',option_a:'',option_b:'',option_c:'',option_d:'',correct_answer:'a'});
  const[imageFile,setImageFile]=useState(null);
  const[dragOver,setDragOver]=useState(false);
  const fileInputRef=useRef(null);
  const[form,setForm]=useState({period_id:'',title:'',description:'',status:'draft'});
  const[editId,setEditId]=useState(null);
  const[msg,setMsg]=useState('');

  const imagePreviewUrl=useMemo(()=>imageFile?URL.createObjectURL(imageFile):'',[imageFile]);

  useEffect(()=>()=>{if(imagePreviewUrl)URL.revokeObjectURL(imagePreviewUrl);},[imagePreviewUrl]);

  const selectImage=(file,input=null)=>{
    if(!file) return;
    if(file.size>2*1024*1024){
      if(input) input.value='';
      setImageFile(null);
      setMsg('File terlalu besar. Maks 2MB');
      alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
      return;
    }
    if(!file.type?.startsWith('image/')) return;
    setImageFile(file);
  };

  const load=()=>questionBanksAPI.getAll(filter).then(r=>setBanks(r.data||[]));
  useEffect(()=>{load();},[filter.period_id,filter.status]);
  useEffect(()=>{periodAPI.getAll().then(r=>setPeriods(r.data||[]));},[]);

  const open=(b=null)=>{setForm(b?{period_id:b.period_id||'',title:b.title,description:b.description||'',status:b.status}:{period_id:'',title:'',description:'',status:'draft'});setEditId(b?.id||null);setModal(true);setMsg('');};
  const save=async e=>{e.preventDefault();setMsg('');try{editId?await questionBanksAPI.update(editId,form):await questionBanksAPI.create(form);setModal(false);load();}catch(err){setMsg(err.response?.data?.message||'Gagal menyimpan');}};
  const remove=async id=>{if(!confirm('Hapus bank soal?'))return;await questionBanksAPI.remove(id);if(detail?.id===id)setDetail(null);load();};

  const openDetail=async id=>{const r=await questionBanksAPI.getOne(id);setDetail(r.data);setImageFile(null);setItemForm({order_no:(r.data.items?.length||0)+1,question_text:'',option_a:'',option_b:'',option_c:'',option_d:'',correct_answer:'a'});};
  const addItem=async e=>{e.preventDefault();if(!detail)return;const payload={...itemForm};if(imageFile)payload.image=imageFile;await questionBanksAPI.addItem(detail.id,payload);setImageFile(null);await openDetail(detail.id);};
  const removeItem=async itemId=>{if(!detail)return;await questionBanksAPI.removeItem(detail.id,itemId);await openDetail(detail.id);};

  return(
    <div>
      <div className="ph"><div><h1>Bank Soal</h1><p>Master soal PRETEST/POSTTEST reusable lintas periode.</p></div><button className="btn btn-primary" onClick={()=>open()} disabled={!hasActivePeriod}>+ Bank Soal</button></div>
      {!hasActivePeriod&&<div className="alert alert-info" style={{marginBottom:'1rem'}}>Aktifkan periode di Manajemen Periode terlebih dahulu untuk membuat bank soal.</div>}
      <div style={{display:'flex',gap:'.75rem',marginBottom:'1rem'}}>
        <select className="form-select" style={{width:'auto'}} value={filter.period_id} onChange={e=>setFilter(f=>({...f,period_id:e.target.value}))}><option value="">Semua Periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select>
        <select className="form-select" style={{width:'auto'}} value={filter.status} onChange={e=>setFilter(f=>({...f,status:e.target.value}))}><option value="">Semua Status</option><option value="draft">Draft</option><option value="published">Published</option></select>
      </div>
      <div className="card"><div className="tbl-wrap"><table><thead><tr><th>Judul</th><th>Periode</th><th>Status</th><th>Jumlah Soal</th><th>Aksi</th></tr></thead><tbody>
        {banks.map(b=><tr key={b.id}><td>{b.title}</td><td>{b.period_label||'—'}</td><td><span className="badge badge-ISC1">{b.status}</span></td><td>{b.item_count||0}</td><td style={{display:'flex',gap:'.4rem'}}><button className="btn btn-sm" style={{background:'#ecfeff',color:'#155e75'}} onClick={()=>openDetail(b.id)}>Detail</button><button className="btn btn-outline btn-sm" onClick={()=>open(b)}>Edit</button><button className="btn btn-danger btn-sm" onClick={()=>remove(b.id)}>Hapus</button></td></tr>)}
        {!banks.length&&<tr><td colSpan={5} className="empty">Belum ada bank soal</td></tr>}
      </tbody></table></div></div>

      {detail&&<div className="card" style={{marginTop:'1rem'}}>
        <div className="ph"><div><h1 style={{fontSize:'1.1rem'}}>{detail.title}</h1><p>Detail item soal bank</p></div><button className="btn btn-ghost" onClick={()=>setDetail(null)}>Tutup</button></div>
        <div className="tbl-wrap" style={{marginBottom:'1rem'}}><table><thead><tr><th>No</th><th>Pertanyaan</th><th>Kunci</th><th>Aksi</th></tr></thead><tbody>
          {(detail.items||[]).map(it=><tr key={it.id}><td>{it.order_no}</td><td><div>{it.question_text}</div>{it.image_url&&<img src={it.image_url} alt="Gambar soal" className="admin-dropzone-preview" style={{marginTop:'.4rem'}}/>}</td><td>{it.correct_answer?.toUpperCase()}</td><td><button className="btn btn-danger btn-sm" onClick={()=>removeItem(it.id)}>Hapus</button></td></tr>)}
          {!detail.items?.length&&<tr><td colSpan={4} className="empty">Belum ada item soal</td></tr>}
        </tbody></table></div>
        <form onSubmit={addItem}>
          <div className="form-row"><div className="form-group"><label className="form-label">Urutan</label><input className="form-input" type="number" value={itemForm.order_no} onChange={e=>setItemForm({...itemForm,order_no:e.target.value})}/></div><div className="form-group"><label className="form-label">Kunci Jawaban</label><select className="form-select" value={itemForm.correct_answer} onChange={e=>setItemForm({...itemForm,correct_answer:e.target.value})}><option value="a">A</option><option value="b">B</option><option value="c">C</option><option value="d">D</option></select></div></div>
          <div className="form-group"><label className="form-label">Pertanyaan</label><textarea className="form-textarea" value={itemForm.question_text} onChange={e=>setItemForm({...itemForm,question_text:e.target.value})} required/></div>
          <div className="form-group">
            <label className="form-label">Gambar Soal (opsional)</label>
            <div
              className={`admin-dropzone ${dragOver?'is-dragover':''}`}
              onDragOver={e=>{e.preventDefault();setDragOver(true);}}
              onDragLeave={e=>{e.preventDefault();setDragOver(false);}}
              onDrop={e=>{e.preventDefault();setDragOver(false);selectImage(e.dataTransfer.files?.[0]);}}
              onClick={()=>fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{display:'none'}}
                onChange={e=>selectImage(e.target.files?.[0],e.target)}
              />
              {!imageFile && <div className="admin-dropzone-text">Drop image di sini atau klik untuk upload (maks 2MB)</div>}
              {!!imageFile && (
                <div className="admin-dropzone-preview-wrap">
                  <img src={imagePreviewUrl} alt="Preview soal" className="admin-dropzone-preview" />
                  <div className="admin-dropzone-meta">{imageFile.name}</div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={e=>{e.stopPropagation();setImageFile(null);}}
                  >
                    Hapus gambar
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="form-row"><div className="form-group"><label className="form-label">Opsi A</label><input className="form-input" value={itemForm.option_a} onChange={e=>setItemForm({...itemForm,option_a:e.target.value})} required/></div><div className="form-group"><label className="form-label">Opsi B</label><input className="form-input" value={itemForm.option_b} onChange={e=>setItemForm({...itemForm,option_b:e.target.value})} required/></div></div>
          <div className="form-row"><div className="form-group"><label className="form-label">Opsi C</label><input className="form-input" value={itemForm.option_c} onChange={e=>setItemForm({...itemForm,option_c:e.target.value})} required/></div><div className="form-group"><label className="form-label">Opsi D</label><input className="form-input" value={itemForm.option_d} onChange={e=>setItemForm({...itemForm,option_d:e.target.value})} required/></div></div>
          <button className="btn btn-primary">+ Tambah Item Soal</button>
        </form>
      </div>}

      {modal&&createPortal(<div className="modal-overlay" onClick={()=>setModal(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-hd"><span className="modal-title">{editId?'Edit':'Tambah'} Bank Soal</span><button className="modal-close" onClick={()=>setModal(false)}>×</button></div>{msg&&<div className="alert alert-error">{msg}</div>}<form onSubmit={save}><div className="form-group"><label className="form-label">Judul</label><input className="form-input" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></div><div className="form-row"><div className="form-group"><label className="form-label">Periode</label><select className="form-select" value={form.period_id} onChange={e=>setForm({...form,period_id:e.target.value})}><option value="">Tanpa Periode</option>{activePeriods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div><div className="form-group"><label className="form-label">Status</label><select className="form-select" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="draft">draft</option><option value="published">published</option></select></div></div><div className="form-group"><label className="form-label">Deskripsi</label><textarea className="form-textarea" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div><div style={{display:'flex',gap:'1rem'}}><button className="btn btn-primary">Simpan</button><button type="button" className="btn btn-ghost" onClick={()=>setModal(false)}>Batal</button></div></form></div></div>,document.body)}
    </div>
  );
}
