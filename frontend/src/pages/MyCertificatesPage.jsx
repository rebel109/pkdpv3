import React,{useEffect,useState}from'react';
import { certificatesAPI } from '../services/api';

const downloadBlob=(blob,fileName)=>{
  const url=window.URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;
  link.download=fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

const certificateFileName=(row)=>{
  const baseName=row?.payload_json?.full_name||row?.user_name||row?.certificate_no||`certificate-${row?.id||'file'}`;
  return `${String(baseName).replace(/[^a-zA-Z0-9-_]/g,'_')}.pdf`;
};

export default function MyCertificatesPage(){
  const[rows,setRows]=useState([]);
  const[loading,setLoading]=useState(true);
  const[downloadingId,setDownloadingId]=useState(null);

  useEffect(()=>{
    certificatesAPI.my()
      .then(r=>setRows(r.data||[]))
      .catch(()=>setRows([]))
      .finally(()=>setLoading(false));
  },[]);

  const handleDownload=async row=>{
    try{
      setDownloadingId(row.id);
      const response=await certificatesAPI.download(row.id);
      downloadBlob(response.data,certificateFileName(row));
    }catch(err){
      alert(err.response?.data?.message||'Gagal mengunduh sertifikat');
    }finally{
      setDownloadingId(null);
    }
  };

  return <div>
    <div className="ph">
      <div>
        <h1>Sertifikat Saya</h1>
        <p>Daftar sertifikat yang sudah dibagikan admin.</p>
      </div>
    </div>

    <div className="card">
      {loading?<div className="spinner"/>:<div className="tbl-wrap"><table>
        <thead><tr><th>No Sertifikat</th><th>Tipe</th><th>Periode</th><th>Tanggal Terbit</th><th>Nama pada Sertifikat</th><th>Aksi</th></tr></thead>
        <tbody>
          {rows.map(r=><tr key={r.id}>
            <td>{r.certificate_no}</td>
            <td>{r.certificate_type}</td>
            <td>{r.payload_json?.period_label||r.payload_json?.period_year||'-'}</td>
            <td>{r.published_at?new Date(r.published_at).toLocaleString('id-ID'):'-'}</td>
            <td>{r.payload_json?.full_name||'-'}</td>
            <td><button type="button" className="btn btn-outline btn-sm" onClick={()=>handleDownload(r)} disabled={downloadingId===r.id}>{downloadingId===r.id?'Mengunduh...':'Download'}</button></td>
          </tr>)}
          {!rows.length&&<tr><td colSpan={6} className="empty">Belum ada sertifikat tersedia</td></tr>}
        </tbody>
      </table></div>}
    </div>
  </div>;
}