import React,{useEffect,useState}from'react';
import{useAuth}from'../context/AuthContext';
import{useNavigate}from'react-router-dom';
import{usersAPI}from'../services/api';

// Required fields for DOSEN
const DOSEN_FIELDS=['full_name_with_title','full_name_without_title','avatar_url','gender','nik','nidn','birthplace','birthdate','unit_kerja','province','institution','city','employee_status','sk_file','functional_title','functional_title_file','diploma_file','golongan','npwp','nip','nuptk','phone','address','bio'];

export default function ProfileAlert(){
  const{user}=useAuth();
  const navigate=useNavigate();
  const[show,setShow]=useState(false);
  const[progress,setProgress]=useState(0);

  useEffect(()=>{
    if(!user||user.role==='ADMIN'){setShow(false);return;}

    // NARASUMBER uses profile_complete flag directly from user state
    if(user.role==='NARASUMBER'){
      // If profile_complete is true, don't show alert
      if(user.profile_complete){
        setShow(false);
        return;
      }
      // Otherwise calculate progress based on specific fields (including uploads)
      usersAPI.getProfile().then(r=>{
        const p=r.data||{};
        const nsFields=['avatar_url','nip','unit_kerja','golongan','npwp','phone','rekening_no','rekening_name','bank_name','cv_file','rekening_file'];
        const filled=nsFields.filter(f=>p[f]&&p[f].toString().trim()!=='').length;
        const pct=Math.round((filled/nsFields.length)*100);
        setProgress(pct);
        setShow(pct<100);
      }).catch(()=>{});
      return;
    }

    // DOSEN: only after payment verified
    if(user.role==='DOSEN'&&user.payment_status!=='verified'){
      setShow(false);
      return;
    }

    // DOSEN: check individual required fields
    usersAPI.getProfile().then(r=>{
      const p=r.data||{};
      const filled=DOSEN_FIELDS.filter(f=>p[f]&&p[f].toString().trim()!=='').length;
      const pct=Math.round((filled/DOSEN_FIELDS.length)*100);
      setProgress(pct);
      setShow(pct<100);
    }).catch(()=>{});
  },[user]);

  if(!show)return null;

  return(
    <div className="profile-alert">
      <div className="profile-alert-icon">⚠️</div>
      <strong className="profile-alert-title">Lengkapi Profil Anda terlebih dahulu</strong>
      <p className="profile-alert-text">Kelengkapan: {progress}% — Sebelum mengakses fitur lainnya</p>
      <button className="profile-alert-btn" onClick={()=>navigate('/profile/complete')}>
        Lengkapi Sekarang →
      </button>
    </div>
  );
}