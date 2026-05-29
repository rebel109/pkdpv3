import React,{useEffect,useState}from'react';
import { useParams } from 'react-router-dom';
import { certificatesAPI } from '../services/api';

export default function CertificateVerifyPage(){
  const { token } = useParams();
  const[state,setState]=useState({loading:true,data:null,error:''});

  useEffect(()=>{
    certificatesAPI.verify(token)
      .then(r=>setState({loading:false,data:r.data,error:''}))
      .catch(e=>setState({loading:false,data:null,error:e.response?.data?.message||'Sertifikat tidak valid'}));
  },[token]);

  const detailRows=[
    ['No Sertifikat',state.data?.certificate_no||'-'],
    ['Nama',state.data?.recipient_name||'-'],
    ['NIDN',state.data?.nidn||'-'],
    ['Predikat',state.data?.predikat||'-'],
    ['Status Kelulusan',state.data?.status_kelulusan||'-'],
    ['Periode PKDP',state.data?.period_text||'-'],
    ['Tipe Sertifikat',state.data?.certificate_type||'-'],
    ['Tanggal Terbit',state.data?.published_at?new Date(state.data.published_at).toLocaleString('id-ID'):'-']
  ];

  return <div style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:'1rem',background:'#f3f9fd'}}>
    <div className="card" style={{maxWidth:680,width:'100%'}}>
      <h1 style={{marginBottom:'.4rem'}}>Verifikasi Sertifikat</h1>
      <p style={{marginTop:0,color:'#475569'}}>Halaman ini memastikan sertifikat PKDP diterbitkan oleh sistem dan data peserta sesuai dengan arsip publik.</p>
      {state.loading?<div className="spinner"/>:state.error?
        <div className="alert alert-error">{state.error}</div>:
        <>
          <div className="alert alert-success">Sertifikat valid</div>
          <div style={{display:'grid',gap:'.75rem'}}>
            {detailRows.map(([label,value])=><div key={label} style={{display:'grid',gridTemplateColumns:'180px 1fr',gap:'.75rem',paddingBottom:'.45rem',borderBottom:'1px solid #e2e8f0'}}>
              <strong>{label}</strong>
              <span>{value}</span>
            </div>)}
          </div>
        </>
      }
    </div>
  </div>;
}