import React,{useEffect,useState}from'react';
import { createPortal } from 'react-dom';
import{periodAPI,surveyBanksAPI,surveysAPI}from'../../services/api';

const defaultSingleChoiceOptions={option_a:'Sangat Baik',option_b:'Baik',option_c:'Cukup',option_d:'Kurang'};
const buildQuestionForm=(orderNo=1,questionType='single_choice')=>({
  order_no:orderNo,
  question_text:'',
  question_type:questionType,
  ...(questionType==='single_choice'?defaultSingleChoiceOptions:{option_a:'',option_b:'',option_c:'',option_d:''}),
  required:1
});

export default function AdminSurveyBanksPage(){
  const[banks,setBanks]=useState([]);
  const[periods,setPeriods]=useState([]);
  const activePeriods=periods.filter(p=>p.is_active);
  const hasActivePeriod=activePeriods.length>0;
  const[filter,setFilter]=useState({period_id:'',target_role:'',status:''});
  const[modal,setModal]=useState(false);
  const[detail,setDetail]=useState(null);
  const[qForm,setQForm]=useState(buildQuestionForm());
  const[qEditId,setQEditId]=useState(null);
  const[form,setForm]=useState({period_id:'',target_role:'DOSEN',title:'',description:'',status:'draft'});
  const[editId,setEditId]=useState(null);
  const[msg,setMsg]=useState('');

  const load=()=>surveyBanksAPI.getAll(filter).then(r=>setBanks(r.data||[]));
  useEffect(()=>{load();},[filter.period_id,filter.target_role,filter.status]);
  useEffect(()=>{periodAPI.getAll().then(r=>setPeriods(r.data||[]));},[]);

  const open=(b=null)=>{setForm(b?{period_id:b.period_id||'',target_role:b.target_role,title:b.title,description:b.description||'',status:b.status}:{period_id:'',target_role:'DOSEN',title:'',description:'',status:'draft'});setEditId(b?.id||null);setModal(true);setMsg('');};
  const save=async e=>{e.preventDefault();setMsg('');try{editId?await surveyBanksAPI.update(editId,form):await surveyBanksAPI.create(form);setModal(false);load();}catch(err){setMsg(err.response?.data?.message||'Gagal menyimpan');}};
  const remove=async id=>{if(!confirm('Hapus bank survei?'))return;await surveyBanksAPI.remove(id);if(detail?.id===id)setDetail(null);load();};


  const syncPublishedInstances=async bankId=>{
    if(!confirm('Sinkronkan pertanyaan bank ke semua survey aktif dari bank ini?')) return;
    try{
      const s=await surveysAPI.adminSyncQuestionsByBank(bankId);
      alert(`Sinkron selesai. Survey terdampak: ${s.data?.affected_instances||0}. Pertanyaan baru: ${s.data?.added||0}`);
    }catch(err){alert(err.response?.data?.message||'Gagal sinkron pertanyaan');}
  };

  const openDetail=async id=>{const r=await surveyBanksAPI.getOne(id);setDetail(r.data);setQEditId(null);setQForm(buildQuestionForm((r.data.questions?.length||0)+1));};
  const addQuestion=async e=>{
    e.preventDefault();
    if(!detail) return;
    const currentType=qForm.question_type;
    if(qEditId) await surveyBanksAPI.updateQuestion(detail.id,qEditId,qForm);
    else await surveyBanksAPI.addQuestion(detail.id,qForm);
    const r=await surveyBanksAPI.getOne(detail.id);
    setDetail(r.data);
    setQEditId(null);
    setQForm(buildQuestionForm((r.data.questions?.length||0)+1,currentType));
  };
  const editQuestion=q=>{setQEditId(q.id);setQForm({order_no:q.order_no||1,question_text:q.question_text||'',question_type:q.question_type||'single_choice',option_a:q.option_a||'',option_b:q.option_b||'',option_c:q.option_c||'',option_d:q.option_d||'',required:q.required?1:0});};
  const cancelQuestionEdit=()=>{setQEditId(null);setQForm(buildQuestionForm((detail?.questions?.length||0)+1));};
  const removeQuestion=async qid=>{if(!detail)return;await surveyBanksAPI.removeQuestion(detail.id,qid);await openDetail(detail.id);};

  return(<div><div className="ph"><div><h1>Bank Instrumen Survei</h1><p>Daftar instrumen pertanyaan survei yang dapat digunakan ulang lintas fase ISC1, OJC, dan ISC2.</p></div><button className="btn btn-primary" onClick={()=>open()} disabled={!hasActivePeriod}>+ Bank Instrumen</button></div>
  {!hasActivePeriod&&<div className="alert alert-info" style={{marginBottom:'1rem'}}>Aktifkan periode di Manajemen Periode terlebih dahulu untuk membuat atau publish survei.</div>}
  <div style={{display:'flex',gap:'.75rem',marginBottom:'1rem',flexWrap:'wrap'}}><select className="form-select" style={{width:'auto'}} value={filter.period_id} onChange={e=>setFilter(f=>({...f,period_id:e.target.value}))}><option value="">Semua Periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select><select className="form-select" style={{width:'auto'}} value={filter.target_role} onChange={e=>setFilter(f=>({...f,target_role:e.target.value}))}><option value="">Semua Role</option><option value="DOSEN">DOSEN</option><option value="NARASUMBER">NARASUMBER</option></select><select className="form-select" style={{width:'auto'}} value={filter.status} onChange={e=>setFilter(f=>({...f,status:e.target.value}))}><option value="">Semua Status</option><option value="draft">draft</option><option value="published">published</option></select></div>
  <div className="card"><div className="tbl-wrap"><table><thead><tr><th>Judul</th><th>Target Role</th><th>Periode</th><th>Pertanyaan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{banks.map(b=><tr key={b.id}><td>{b.title}</td><td>{b.target_role}</td><td>{b.period_label||'—'}</td><td>{b.question_count||0}</td><td>{b.status}</td><td style={{display:'flex',gap:'.4rem',flexWrap:'wrap'}}><button className="btn btn-sm" style={{background:'#ecfeff',color:'#155e75'}} onClick={()=>openDetail(b.id)}>Detail</button><button className="btn btn-sm" style={{background:'#ecfccb',color:'#365314'}} onClick={()=>syncPublishedInstances(b.id)}>Sync Pertanyaan</button><button className="btn btn-outline btn-sm" onClick={()=>open(b)}>Edit</button><button className="btn btn-danger btn-sm" onClick={()=>remove(b.id)}>Hapus</button></td></tr>)}{!banks.length&&<tr><td colSpan={6} className="empty">Belum ada bank survei</td></tr>}</tbody></table></div></div>
  {detail&&<div className="card" style={{marginTop:'1rem'}}><div className="ph"><div><h1 style={{fontSize:'1.1rem'}}>{detail.title}</h1><p>Detail pertanyaan survei</p></div><button className="btn btn-ghost" onClick={()=>setDetail(null)}>Tutup</button></div><div className="tbl-wrap" style={{marginBottom:'1rem'}}><table><thead><tr><th>No</th><th>Pertanyaan</th><th>Tipe</th><th>Required</th><th>Aksi</th></tr></thead><tbody>{(detail.questions||[]).map(q=><tr key={q.id}><td>{q.order_no}</td><td>{q.question_text}</td><td>{q.question_type}</td><td>{q.required?'Ya':'Tidak'}</td><td style={{display:'flex',gap:'.4rem',flexWrap:'wrap'}}><button className="btn btn-outline btn-sm" onClick={()=>editQuestion(q)}>Edit</button><button className="btn btn-danger btn-sm" onClick={()=>removeQuestion(q.id)}>Hapus</button></td></tr>)}{!detail.questions?.length&&<tr><td colSpan={5} className="empty">Belum ada pertanyaan</td></tr>}</tbody></table></div><form onSubmit={addQuestion}><div className="form-group"><label className="form-label">Pertanyaan</label><textarea className="form-textarea" value={qForm.question_text} onChange={e=>setQForm({...qForm,question_text:e.target.value})} required/></div><div className="form-row"><div className="form-group"><label className="form-label">Tipe</label><select className="form-select" value={qForm.question_type} onChange={e=>{const t=e.target.value;setQForm(f=>({...f,question_type:t,...(t==='single_choice'?defaultSingleChoiceOptions:{option_a:'',option_b:'',option_c:'',option_d:''})}));}}><option value="single_choice">Pilihan (A/B/C/D)</option><option value="scale_1_4">Skala 1-4</option><option value="text">Teks</option></select></div><div className="form-group"><label className="form-label">Urutan</label><input className="form-input" type="number" value={qForm.order_no} onChange={e=>setQForm({...qForm,order_no:e.target.value})}/></div></div>{qForm.question_type==='single_choice'&&<div className="form-row"><div className="form-group"><label className="form-label">Opsi A</label><input className="form-input" value={qForm.option_a} onChange={e=>setQForm({...qForm,option_a:e.target.value})}/></div><div className="form-group"><label className="form-label">Opsi B</label><input className="form-input" value={qForm.option_b} onChange={e=>setQForm({...qForm,option_b:e.target.value})}/></div></div>}{qForm.question_type==='single_choice'&&<div className="form-group"><label className="form-label">Opsi C</label><input className="form-input" value={qForm.option_c} onChange={e=>setQForm({...qForm,option_c:e.target.value})}/></div>}{qForm.question_type==='single_choice'&&<div className="form-group"><label className="form-label">Opsi D</label><input className="form-input" value={qForm.option_d} onChange={e=>setQForm({...qForm,option_d:e.target.value})}/></div>}<div className="form-group"><label className="form-label">Required</label><select className="form-select" value={qForm.required} onChange={e=>setQForm({...qForm,required:parseInt(e.target.value)})}><option value={1}>Ya</option><option value={0}>Tidak</option></select></div><div style={{display:'flex',gap:'1rem'}}><button className="btn btn-primary">{qEditId?'Simpan Perubahan':'+ Tambah Pertanyaan'}</button>{qEditId&&<button type="button" className="btn btn-ghost" onClick={cancelQuestionEdit}>Batal Edit</button>}</div></form></div>}
  {modal&&createPortal(<div className="modal-overlay" onClick={()=>setModal(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-hd"><span className="modal-title">{editId?'Edit':'Tambah'} Bank Instrumen Survei</span><button className="modal-close" onClick={()=>setModal(false)}>×</button></div>{msg&&<div className="alert alert-error">{msg}</div>}<form onSubmit={save}><div className="form-group"><label className="form-label">Judul</label><input className="form-input" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></div><div className="form-row"><div className="form-group"><label className="form-label">Target Role</label><select className="form-select" value={form.target_role} onChange={e=>setForm({...form,target_role:e.target.value})}><option value="DOSEN">DOSEN (Peserta)</option><option value="NARASUMBER">NARASUMBER</option></select><small style={{display:'block',marginTop:'.35rem',color:'var(--muted)'}}>DOSEN: untuk survey peserta PKDP (GENERAL) atau evaluasi narasumber (EVAL_NARASUMBER). NARASUMBER: untuk survey narasumber PKDP (GENERAL).</small></div><div className="form-group"><label className="form-label">Periode</label><select className="form-select" value={form.period_id} onChange={e=>setForm({...form,period_id:e.target.value})}><option value="">Tanpa Periode</option>{activePeriods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div></div><div className="form-row"><div className="form-group"><label className="form-label">Status</label><select className="form-select" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="draft">draft</option><option value="published">published</option></select></div><div className="form-group"><label className="form-label">Deskripsi</label><input className="form-input" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div></div><div style={{display:'flex',gap:'1rem'}}><button className="btn btn-primary">Simpan</button><button type="button" className="btn btn-ghost" onClick={()=>setModal(false)}>Batal</button></div></form></div></div>,document.body)}  </div>);
}
