import React from'react';
const L={submitted:'Dikumpulkan',reviewed:'Direview',revision:'Revisi',approved:'Disetujui',remedial_open:'Remedial Dibuka',remedial_submitted:'Remedial Dikumpulkan',remedial_reviewed:'Remedial Dinilai',remedial_approved:'Remedial Disetujui',not_submitted:'Belum kumpul tugas',active:'Aktif',blocked:'Diblokir'};
export default function StatusBadge({status}){
  return<span className={`badge badge-${status||'not_submitted'}`}>{L[status]||status}</span>;
}
