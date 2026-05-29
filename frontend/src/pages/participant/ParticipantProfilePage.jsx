import React,{useEffect,useState}from'react';
import{useAuth}from'../../context/AuthContext';
import{usersAPI,uploadFile,buildFileUrl}from'../../services/api';

const REQUIRED_FIELDS=['gender','nik','nidn','birthplace','birthdate','unit_kerja','city','employee_status','golongan','npwp','phone'];

export default function ParticipantProfilePage(){
  const{user,refreshUser}=useAuth();
  const[form,setForm]=useState({
    name:'',avatar_url:'',gender:'',nik:'',nidn:'',birthplace:'',birthdate:'',
    unit_kerja:'',institution:'',city:'',employee_status:'',sk_file:'',
    functional_title:'',functional_title_file:'',diploma_file:'',golongan:'',npwp:'',
    nip:'',nuptk:'',phone:'',address:'',bio:''
  });
  const[msg,setMsg]=useState('');const[loading,setLoading]=useState(false);
  const[uploading,setUploading]=useState(false);
  const[progress,setProgress]=useState(0);

  useEffect(()=>{loadProfile();},[user?.id]);

  const loadProfile=()=>{
    if(!user)return;
    usersAPI.getProfile().then(r=>{
      const p=r.data;
      setForm({
        name:user.name||'',
        avatar_url:p.avatar_url||'',
        gender:p.gender||'',
        nik:p.nik||'',
        nidn:p.nidn||'',
        birthplace:p.birthplace||'',
        birthdate:p.birthdate||'',
        unit_kerja:p.unit_kerja||'',
        institution:p.institution||'',
        city:p.city||'',
        employee_status:p.employee_status||'',
        sk_file:p.sk_file||'',
        functional_title:p.functional_title||'',
        functional_title_file:p.functional_title_file||'',
        diploma_file:p.diploma_file||'',
        golongan:p.golongan||'',
        npwp:p.npwp||'',
        nip:p.nip||'',
        nuptk:p.nuptk||'',
        phone:p.phone||'',
        address:p.address||'',
        bio:p.bio||''
      });
      updateProgress(p);
    });
  };

  const updateProgress=(p)=>{
    const filled=REQUIRED_FIELDS.filter(f=>p[f]).length;
    setProgress(Math.round((filled/REQUIRED_FIELDS.length)*100));
  };

  const set=(k,v)=>setForm(f=>({...f,[k]:v}));

  const handleFile=async(field,e)=>{
    const input=e.target;
    const file=input.files?.[0];
    if(!file)return;
    const maxSize=2*1024*1024;
    if(file.size>maxSize){input.value='';setMsg('File terlalu besar. Maks 2MB');alert('File tidak bisa diupload. Ukuran maksimal 2MB.');return;}
    setUploading(true);setMsg('');
    try{
      const data=await uploadFile(file);
      set(field,data.url);
      setMsg('Upload berhasil');
    }catch(err){
      input.value='';
      setMsg(err.message||'Upload gagal');
    }finally{setUploading(false);}
  };

  const save=async e=>{
    e.preventDefault();setLoading(true);setMsg('');
    try{
      await usersAPI.updateProfile(form);
      await usersAPI.update(user.id,{name:form.name});
      await refreshUser();
      setMsg('Profil berhasil disimpan');
    }catch(e){setMsg(e.response?.data?.message||'Gagal menyimpan');}
    finally{setLoading(false);}
  };

  const isIncomplete=progress<100;

  const getAvatarUrl=(url)=>{
    if(!url)return null;
    return buildFileUrl(url);
  };

  return(
    <div style={{maxWidth:800}}>
      <div className="ph"><div><h1>Lengkapi Profil</h1><p>Harap lengkapi semua data untuk mengakses fitur aplikasi</p></div></div>

      <div className="card" style={{marginBottom:'1.5rem'}}>
        <div style={{marginBottom:'.5rem',display:'flex',justifyContent:'space-between'}}>
          <span style={{fontSize:'.85rem',fontWeight:600}}>Kelengkapan Profil</span>
          <span style={{fontSize:'.85rem',fontWeight:700,color:isIncomplete?'var(--warning)':'var(--success)'}}>{progress}%</span>
        </div>
        <div style={{height:8,background:'var(--border)',borderRadius:4,overflow:'hidden'}}>
          <div style={{height:'100%',width:`${progress}%`,background:isIncomplete?'var(--warning)':'var(--success)',transition:'.3s'}}/>
        </div>
        {isIncomplete&&<p style={{fontSize:'.75rem',color:'var(--warning)',marginTop:'.5rem'}}>Lengkapi semua data untuk mengakses fitur</p>}
      </div>

      {msg&&<div className={`alert ${msg.includes('berhasil')?'alert-success':'alert-error'}`}>{msg}</div>}

      <form onSubmit={save}>
        <div className="card" style={{marginBottom:'1.5rem'}}>
          <div className="card-title">Foto Profil</div>
          <div style={{display:'flex',alignItems:'center',gap:'1.5rem'}}>
            <div style={{width:100,height:100,borderRadius:'50%',background:'var(--bg)',border:'2px dashed var(--border)',display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden'}}>
              {form.avatar_url?<img src={getAvatarUrl(form.avatar_url)} style={{width:'100%',height:'100%',objectFit:'cover'}} onError={e=>e.target.style.display='none'}/>:<span style={{color:'var(--muted)',fontSize:'2rem'}}>👤</span>}
            </div>
            <div>
              <label className="btn btn-outline btn-sm" style={{cursor:'pointer'}} disabled={uploading}>
                {uploading?'Mengupload...':'Upload Pas Foto'}
                <input type="file" accept="image/*" style={{display:'none'}} onChange={e=>handleFile('avatar_url',e)} disabled={uploading}/>
              </label>
              <p style={{fontSize:'.75rem',color:'var(--muted)',marginTop:'.5rem'}}>Format: JPG, PNG. Max 2MB</p>
            </div>
          </div>
        </div>

        <div className="card" style={{marginBottom:'1.5rem'}}>
          <div className="card-title">Data Diri</div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Nama Lengkap *</label><input className="form-input" value={form.name} onChange={e=>set('name',e.target.value)} required/></div>
            <div className="form-group"><label className="form-label">Jenis Kelamin *</label>
              <select className="form-select" value={form.gender} onChange={e=>set('gender',e.target.value)} required>
                <option value="">Pilih</option><option value="L">Laki-laki</option><option value="P">Perempuan</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">NIK KTP *</label><input className="form-input" value={form.nik} onChange={e=>set('nik',e.target.value)} required maxLength={16} pattern="[0-9]{16}"/></div>
            <div className="form-group"><label className="form-label">NIDN *</label><input className="form-input" value={form.nidn} onChange={e=>set('nidn',e.target.value)} required/></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">NIP (opsional)</label><input className="form-input" value={form.nip} onChange={e=>set('nip',e.target.value)}/></div>
            <div className="form-group"><label className="form-label">NUPTK (opsional)</label><input className="form-input" value={form.nuptk} onChange={e=>set('nuptk',e.target.value)}/></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Tempat Lahir *</label><input className="form-input" value={form.birthplace} onChange={e=>set('birthplace',e.target.value)} required/></div>
            <div className="form-group"><label className="form-label">Tanggal Lahir *</label><input className="form-input" type="date" value={form.birthdate} onChange={e=>set('birthdate',e.target.value)} required/></div>
          </div>
        </div>

        <div className="card" style={{marginBottom:'1.5rem'}}>
          <div className="card-title">Unit Kerja & Pendidikan</div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Unit Kerja *</label><input className="form-input" value={form.unit_kerja} onChange={e=>set('unit_kerja',e.target.value)} required/></div>
            <div className="form-group"><label className="form-label">Asal PT *</label><input className="form-input" value={form.institution} onChange={e=>set('institution',e.target.value)} required/></div>
          </div>
          <div className="form-group"><label className="form-label">Kabupaten/Kota *</label><input className="form-input" value={form.city} onChange={e=>set('city',e.target.value)} required/></div>
        </div>

        <div className="card" style={{marginBottom:'1.5rem'}}>
          <div className="card-title">Status Kepegawaian</div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Status Pegawai *</label>
              <select className="form-select" value={form.employee_status} onChange={e=>set('employee_status',e.target.value)} required>
                <option value="">Pilih</option><option value="PNS">PNS</option><option value="PPPK">PPPK</option><option value="NON_PNS">Non PNS</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Golongan *</label>
              <select className="form-select" value={form.golongan} onChange={e=>set('golongan',e.target.value)} required>
                <option value="">Pilih</option>
                <option value="IIIA">IIIA</option><option value="IIIB">IIIB</option><option value="IIIC">IIIC</option><option value="IIID">IIID</option>
                <option value="IVA">IVA</option><option value="IVB">IVB</option><option value="IVC">IVC</option><option value="IVD">IVD</option><option value="IVE">IVE</option>
                <option value="LAINNYA">Lainnya</option>
              </select>
            </div>
          </div>
          <div className="form-group"><label className="form-label">Upload SK (PNS/PPPK/Non PNS)</label>
            <input type="file" accept=".pdf,.jpg,.png" onChange={e=>handleFile('sk_file',e)}/>
            {form.sk_file&&<a href={buildFileUrl(form.sk_file)} target="_blank" rel="noreferrer" style={{fontSize:'.8rem',marginLeft:'.5rem'}}>Lihat file</a>}
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Jabatan Fungsional</label>
              <select className="form-select" value={form.functional_title} onChange={e=>set('functional_title',e.target.value)}>
                <option value="">Pilih</option><option value="ASISTEN_AHLI">Asisten Ahli</option><option value="LEKTOR">Lektor</option><option value="LEKTOR_KEPALA">Lektor Kepala</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Upload SK Jabatan Fungsional</label>
              <input type="file" accept=".pdf,.jpg,.png" onChange={e=>handleFile('functional_title_file',e)}/>
              {form.functional_title_file&&<a href={buildFileUrl(form.functional_title_file)} target="_blank" rel="noreferrer" style={{fontSize:'.8rem',marginLeft:'.5rem'}}>Lihat file</a>}
            </div>
          </div>
          <div className="form-group"><label className="form-label">Upload Ijazah Pendidikan Terakhir</label>
            <input type="file" accept=".pdf,.jpg,.png" onChange={e=>handleFile('diploma_file',e)}/>
            {form.diploma_file&&<a href={buildFileUrl(form.diploma_file)} target="_blank" rel="noreferrer" style={{fontSize:'.8rem',marginLeft:'.5rem'}}>Lihat file</a>}
          </div>
        </div>

        <div className="card" style={{marginBottom:'1.5rem'}}>
          <div className="card-title">Kontak & Lainnya</div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">NPWP *</label><input className="form-input" value={form.npwp} onChange={e=>set('npwp',e.target.value)} required/></div>
            <div className="form-group"><label className="form-label">No. HP *</label><input className="form-input" type="tel" value={form.phone} onChange={e=>set('phone',e.target.value)} required/></div>
          </div>
          <div className="form-group"><label className="form-label">Alamat</label><input className="form-input" value={form.address} onChange={e=>set('address',e.target.value)}/></div>
          <div className="form-group"><label className="form-label">Bio</label><textarea className="form-textarea" value={form.bio} onChange={e=>set('bio',e.target.value)}/></div>
        </div>

        <button className="btn btn-primary btn-lg" disabled={loading} type="submit">{loading?'Menyimpan...':'Simpan Profil'}</button>
      </form>
    </div>
  );
}