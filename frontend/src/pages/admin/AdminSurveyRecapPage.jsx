import React,{useEffect,useMemo,useState}from'react';
import { periodAPI, surveysAPI } from '../../services/api';

const escapeHtml=value=>String(value??'—').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const formatExportFileName=id=>`survey-recap-${id||'export'}-${new Date().toISOString().slice(0,10)}.pdf`;
const formatDateTime=value=>value?new Date(value).toLocaleString('id-ID',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
const formatStatus=value=>value?'Sudah Isi':'Belum Isi';

const buildSurveyExportHtml=({data,periodLabel,roleLabel})=>{
  const rows=(data?.details||[]).map((detail,index)=>`
    <tr>
      <td class="no">${index+1}</td>
      <td>${escapeHtml(detail.name||'—')}</td>
      <td>${escapeHtml(detail.email||'—')}</td>
      <td>${escapeHtml(formatDateTime(detail.updated_at))}</td>
      <td>${escapeHtml(formatStatus(true))}</td>
    </tr>`).join('');

  return `<!doctype html>
<html>
<head>
  <title>Rekap Hasil Survei</title>
  <style>
    @page{size:A4 landscape;margin:14mm 12mm}
    *{box-sizing:border-box}
    body{font-family:Arial,sans-serif;color:#172033;margin:0;font-size:12px;background:#fff}
    .sheet{border:1px solid #d7e3f4;border-radius:18px;overflow:hidden;box-shadow:0 12px 32px rgba(30,64,175,.08)}
    .header{padding:22px 26px;background:linear-gradient(135deg,#0f5f8f 0%,#1db6e7 55%,#dff7ff 100%);color:#fff;position:relative}
    .header:after{content:"";position:absolute;right:-42px;top:-50px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.18)}
    .eyebrow{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.16em;opacity:.9;margin-bottom:7px}
    h1{font-size:22px;margin:0 0 7px;text-transform:uppercase;letter-spacing:.03em;line-height:1.2}
    .subtitle{font-size:12px;opacity:.92;max-width:640px;line-height:1.5}
    .meta{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:14px 18px;background:#f7fbff;border-bottom:1px solid #d7e3f4}
    .meta-card{padding:10px 12px;border:1px solid #dbeafe;border-radius:12px;background:#fff}
    .meta-label{font-size:9px;color:#64748b;text-transform:uppercase;letter-spacing:.08em;font-weight:800;margin-bottom:4px}
    .meta-value{font-size:11px;color:#0f172a;font-weight:700;line-height:1.35}
    .content{padding:18px}
    .table-title{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;color:#334155;font-size:11px}
    .table-title strong{font-size:13px;color:#0f172a}
    table{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden}
    th,td{padding:10px 11px;vertical-align:top;line-height:1.4;border-right:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0}
    th:last-child,td:last-child{border-right:0}
    tbody tr:last-child td{border-bottom:0}
    th{background:#123f5c;color:#fff;text-align:left;font-weight:800;font-size:11px;text-transform:uppercase;letter-spacing:.04em}
    tbody tr:nth-child(even){background:#f8fafc}
    tbody tr:nth-child(odd){background:#fff}
    .no{width:44px;text-align:center;font-weight:700;color:#0f5f8f}
    th.no{color:#fff;text-align:center}
    .footer{padding:11px 18px;background:#f8fafc;color:#64748b;font-size:10px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;gap:10px}
    @media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}.sheet{box-shadow:none}button{display:none}}
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div class="eyebrow">Rekap Survei PKDP</div>
      <h1>Rekap Hasil Survei</h1>
      <div class="subtitle">Daftar responden dan status pengisian survei sesuai filter aktif pada halaman rekap survei.</div>
    </div>
    <div class="meta">
      <div class="meta-card"><div class="meta-label">Survei</div><div class="meta-value">${escapeHtml(data?.survey?.title||'—')}</div></div>
      <div class="meta-card"><div class="meta-label">Periode</div><div class="meta-value">${escapeHtml(periodLabel)}</div></div>
      <div class="meta-card"><div class="meta-label">Role</div><div class="meta-value">${escapeHtml(roleLabel)}</div></div>
      <div class="meta-card"><div class="meta-label">Response Rate</div><div class="meta-value">${escapeHtml(`${data?.summary?.response_rate||0}%`)}</div></div>
    </div>
    <div class="content">
      <div class="table-title"><strong>Daftar Responden</strong><span>Total: ${(data?.details||[]).length} responden</span></div>
      <table>
        <thead>
          <tr>
            <th class="no">No</th>
            <th>Nama</th>
            <th>Email</th>
            <th>Waktu Submit</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="footer">
      <span>Dicetak dari Sistem PKDP</span>
      <span>${escapeHtml(formatDateTime(new Date()))}</span>
    </div>
  </div>
  <script>
    window.addEventListener('load',()=>{
      document.title=${JSON.stringify(formatExportFileName(data?.survey?.id||data?.survey?.survey_instance_id||''))};
      window.print();
      setTimeout(()=>window.close(),300);
    });
  </script>
</body>
</html>`;
};

const openPrintPopup=html=>{
  const w=window.open('','_blank');
  if(!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  return true;
};

const roleLabelMap={DOSEN:'DOSEN',NARASUMBER:'NARASUMBER'};


const scaleLabels={1:'Kurang',2:'Cukup',3:'Baik',4:'Sangat Baik'};
const scaleLegend=[
  {key:'4',label:'Sangat Baik',color:'#10b981',weight:4},
  {key:'3',label:'Baik',color:'#3b82f6',weight:3},
  {key:'2',label:'Cukup',color:'#f59e0b',weight:2},
  {key:'1',label:'Kurang',color:'#ef4444',weight:1}
];
const choiceLegendBase=[
  {key:'a',color:'#2563eb'},
  {key:'b',color:'#10b981'},
  {key:'c',color:'#f59e0b'},
  {key:'d',color:'#ef4444'},
  {key:'e',color:'#8b5cf6'}
];

const defaultChoiceLabel=(key,aggregate)=>{
  const source={a:aggregate?.option_a,b:aggregate?.option_b,c:aggregate?.option_c,d:aggregate?.option_d,e:aggregate?.option_e};
  return source[key]||String(key||'').toUpperCase();
};

const buildChoiceLegend=aggregate=>choiceLegendBase.filter(item=>Object.prototype.hasOwnProperty.call(aggregate?.counts||{},item.key)||defaultChoiceLabel(item.key,aggregate)).map((item,index)=>({
  ...item,
  label:defaultChoiceLabel(item.key,aggregate),
  no:index+1
}));

const displayText=value=>String(value||'').trim()||'—';

const chartGradient=(counts,legend)=>{
  const total=(legend||[]).reduce((sum,item)=>sum+Number(counts?.[item.key]||0),0);
  if(!total) return 'conic-gradient(var(--border) 0deg 360deg)';
  let angle=0;
  const parts=[];
  for(const item of legend||[]){
    const value=Number(counts?.[item.key]||0);
    if(!value) continue;
    const next=angle+(value/total)*360;
    parts.push(`${item.color} ${angle}deg ${next}deg`);
    angle=next;
  }
  if(angle<360) parts.push(`var(--border) ${angle}deg 360deg`);
  return `conic-gradient(${parts.join(',')})`;
};

const buildScaleTable=counts=>{
  const rows=scaleLegend.map((item,index)=>{
    const quantity=Number(counts?.[item.key]||0);
    return {
      no:index+1,
      ...item,
      quantity,
      total:quantity*item.weight
    };
  });
  const totalQty=rows.reduce((sum,row)=>sum+row.quantity,0);
  const totalScore=rows.reduce((sum,row)=>sum+row.total,0);
  return {
    rows:rows.map(row=>({...row,percent:totalQty?Number(((row.quantity/totalQty)*100).toFixed(1)):0})),
    totalQty,
    totalScore,
    average:totalQty?Number((totalScore/totalQty).toFixed(2)):0
  };
};

const buildChoiceTable=aggregate=>{
  const legend=buildChoiceLegend(aggregate).filter(item=>Number(aggregate?.counts?.[item.key]||0)>0);
  const rows=legend.map((item,index)=>{
    const quantity=Number(aggregate?.counts?.[item.key]||0);
    return {
      no:index+1,
      ...item,
      quantity,
      total:quantity
    };
  });
  const totalQty=rows.reduce((sum,row)=>sum+row.quantity,0);
  return {
    rows:rows.map(row=>({...row,percent:totalQty?Number(((row.quantity/totalQty)*100).toFixed(1)):0})),
    totalQty,
    totalScore:totalQty,
    average:totalQty,
    legend
  };
};

const pieLabelPosition=(idx,total)=>{
  if(total===1) return {left:'50%',top:'50%'};
  if(total===2) return idx===0?{left:'72%',top:'40%'}:{left:'28%',top:'68%'};
  if(total===3) return [{left:'74%',top:'48%'},{left:'28%',top:'74%'},{left:'32%',top:'20%'}][idx]||{left:'50%',top:'50%'};
  return [{left:'73%',top:'48%'},{left:'27%',top:'77%'},{left:'34%',top:'18%'},{left:'49%',top:'7%'}][idx]||{left:'50%',top:'50%'};
};

const aggregateTableFor=aggregate=>aggregate?.question_type==='single_choice'?buildChoiceTable(aggregate):buildScaleTable(aggregate?.counts||{});
const aggregateLegendFor=aggregate=>aggregate?.question_type==='single_choice'?(buildChoiceTable(aggregate).legend||[]):scaleLegend;

function AggregateQuestionCard({aggregate,index}){
  const[tab,setTab]=useState('chart');
  const legend=aggregateLegendFor(aggregate);

  if(aggregate.question_type==='text'){
    return <div className="card" style={{padding:'0',overflow:'hidden'}}><div style={{padding:'1rem 1rem .75rem',borderBottom:'1px solid var(--border)'}}><div className="card-title" style={{margin:0}}>{aggregate.question_text}</div></div><div style={{padding:'1rem',fontSize:'.82rem',color:'var(--muted)'}}>Jawaban teks: {aggregate.texts?.length||0} entri</div></div>;
  }

  const isVisualChoice=aggregate.question_type==='single_choice'||aggregate.question_type==='scale_1_4';
  if(!isVisualChoice){
    return <div className="card" style={{padding:'0',overflow:'hidden'}}><div style={{padding:'1rem 1rem .75rem',borderBottom:'1px solid var(--border)'}}><div className="card-title" style={{margin:0}}>{aggregate.question_text}</div></div><div style={{padding:'1rem',display:'flex',gap:'.5rem',flexWrap:'wrap'}}>{Object.entries(aggregate.counts||{}).map(([k,v])=><span key={k} className="badge badge-OJC">{String(k).toUpperCase()}: {v}</span>)}{!Object.keys(aggregate.counts||{}).length&&<span style={{fontSize:'.82rem',color:'var(--muted)'}}>Belum ada jawaban</span>}</div></div>;
  }

  const table=aggregateTableFor(aggregate);

  return <div className="card" style={{padding:'0',overflow:'hidden',borderRadius:16,background:'#fff'}}>
    <div style={{padding:'1rem 1rem .8rem',borderBottom:'1px solid var(--border)'}}>
      <div style={{fontWeight:700,fontSize:'1.06rem',lineHeight:1.4,color:'var(--text)'}}>{aggregate.question_text}</div>
    </div>
    <div style={{padding:'0 1rem',display:'flex',gap:'1.1rem',fontSize:'.82rem',borderBottom:'1px solid rgba(0,0,0,.05)'}}>
      <button type="button" className="btn btn-ghost btn-sm" style={{padding:'.6rem 0 .5rem',border:'none',borderBottom:tab==='chart'?'2px solid var(--primary)':'2px solid transparent',borderRadius:0,color:tab==='chart'?'var(--primary)':'var(--muted)',fontWeight:tab==='chart'?700:500}} onClick={()=>setTab('chart')}>Chart</button>
      <button type="button" className="btn btn-ghost btn-sm" style={{padding:'.6rem 0 .5rem',border:'none',borderBottom:tab==='data'?'2px solid var(--primary)':'2px solid transparent',borderRadius:0,color:tab==='data'?'var(--primary)':'var(--muted)',fontWeight:tab==='data'?700:500}} onClick={()=>setTab('data')}>Data</button>
    </div>

    {tab==='chart'
      ?<div style={{padding:'1.1rem 1rem 1.25rem',display:'grid',gridTemplateColumns:'minmax(320px,1fr) 170px',gap:'1.25rem',alignItems:'start'}}>
          <div style={{display:'flex',justifyContent:'center',alignItems:'center',minHeight:360}}>
            <div style={{width:330,height:330,borderRadius:'50%',background:chartGradient(aggregate.counts,legend),position:'relative',boxShadow:'inset 0 0 0 1px rgba(255,255,255,.85)'}}>
              {table.rows.map((row,idx)=>row.percent>0?(()=>{const pos=pieLabelPosition(idx,table.rows.length);return <div key={row.key} style={{position:'absolute',fontSize:'.78rem',fontWeight:700,color:'#111827',left:pos.left,top:pos.top,transform:'translate(-50%,-50%)'}}>{row.percent}%</div>;})():null)}
            </div>
          </div>
          <div style={{display:'grid',gap:'.55rem',alignContent:'start',paddingTop:'1.1rem'}}>
            {table.rows.map(row=><div key={row.key} style={{display:'flex',alignItems:'center',gap:'.5rem',fontSize:'.84rem',color:'var(--text)'}}><span style={{width:11,height:11,borderRadius:'50%',background:row.color,display:'inline-block',flex:'0 0 auto'}}/>{row.label}</div>)}
          </div>
        </div>
      :<div className="tbl-wrap" style={{padding:'1rem'}}><table><thead><tr><th>No</th><th>Jawaban</th><th>Kuantitas</th>{aggregate.question_type==='scale_1_4'&&<th>Bobot</th>}<th>{aggregate.question_type==='scale_1_4'?'Kuantitas * Bobot':'Kuantitas'}</th><th>%</th></tr></thead><tbody>{table.rows.map(row=><tr key={row.key}><td>{row.no}</td><td>{row.label}</td><td>{row.quantity}</td>{aggregate.question_type==='scale_1_4'&&<td>{row.weight}</td>}<td>{row.total}</td><td>{row.percent}%</td></tr>)}<tr><td colSpan={aggregate.question_type==='scale_1_4'?2:2} style={{fontWeight:700}}>Total</td><td style={{fontWeight:700}}>{table.totalQty}</td>{aggregate.question_type==='scale_1_4'&&<td>—</td>}<td style={{fontWeight:700}}>{table.totalScore}</td><td style={{fontWeight:700}}>{table.average}</td></tr></tbody></table></div>}
  </div>;
}

function answerSummary(q,answer){
  if(!q) return '—';
  if(q.question_type==='text') return displayText(answer?.answer_text);
  if(q.question_type==='single_choice'){
    const key=String(answer?.answer_choice||'').toLowerCase();
    if(!key) return '—';
    return `${key.toUpperCase()} - ${displayText(q[`option_${key}`])}`;
  }
  if(q.question_type==='scale_1_4'){
    const value=Number(answer?.answer_scale||0);
    return value?`${value} - ${scaleLabels[value]}`:'—';
  }
  return '—';
}

function ReadonlyQuestionCard({q,idx,answer}){
  return <div style={{padding:'.85rem .95rem',border:'1px solid var(--border)',borderRadius:12,background:'rgba(255,255,255,.78)'}}>
    <div style={{fontWeight:600,marginBottom:'.35rem'}}>{idx+1}. {q.question_text}</div>
    <div style={{fontSize:'.86rem',color:'var(--muted)'}}>{answerSummary(q,answer)}</div>
  </div>;
}

function ReadonlyQuestionList({questions,answers}){
  return <div style={{display:'grid',gap:'.75rem'}}>{questions.map((q,idx)=><ReadonlyQuestionCard key={q.id} q={q} idx={idx} answer={answers?.[q.id]||null}/> )}</div>;
}

function ReadonlyIsc1QuestionList({groupedRows}){
  return <div style={{display:'grid',gap:'1rem'}}>{groupedRows.map(({row,questions},rowIdx)=><details key={row.id} style={{border:'1px solid var(--border)',borderRadius:14,background:'rgba(255,255,255,.72)',padding:'.85rem 1rem'}}><summary style={{cursor:'pointer',fontWeight:700,marginBottom:'.6rem'}}>Evaluasi {rowIdx+1} · {displayText(row.narasumber_name)} · {displayText(row.material_title)}</summary><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:'.75rem',margin:'0 0 .85rem'}}><div style={{padding:'.75rem .85rem',border:'1px solid rgba(56,189,248,.22)',background:'rgba(56,189,248,.08)',borderRadius:'12px'}}><div style={{fontSize:'.72rem',fontWeight:700,textTransform:'uppercase',color:'var(--muted)',marginBottom:'.2rem'}}>Kelas</div><div style={{fontWeight:700}}>{displayText(row.class_name)}</div></div><div style={{padding:'.75rem .85rem',border:'1px solid rgba(99,102,241,.22)',background:'rgba(99,102,241,.08)',borderRadius:'12px'}}><div style={{fontSize:'.72rem',fontWeight:700,textTransform:'uppercase',color:'var(--muted)',marginBottom:'.2rem'}}>Materi</div><div style={{fontWeight:700}}>{displayText(row.material_title)}</div></div><div style={{padding:'.75rem .85rem',border:'1px solid rgba(16,185,129,.22)',background:'rgba(16,185,129,.08)',borderRadius:'12px'}}><div style={{fontSize:'.72rem',fontWeight:700,textTransform:'uppercase',color:'var(--muted)',marginBottom:'.2rem'}}>Narasumber</div><div style={{fontWeight:700}}>{displayText(row.narasumber_name)}</div></div></div><div style={{display:'grid',gap:'.75rem'}}>{questions.map(({question,answer},idx)=><ReadonlyQuestionCard key={`${row.id}-${question.id}`} q={question} idx={idx} answer={answer}/> )}</div></details>)}</div>;
}

function RespondentHeader({data,detail,onBack}){
  return <div className="ph" style={{marginBottom:'1rem'}}><div><h1 style={{fontSize:'1.15rem'}}>{data?.survey?.title||'Detail Survei'}</h1><p>{data?.survey?.description||'Detail jawaban responden.'}</p><div style={{fontSize:'.82rem',color:'var(--muted)'}}>{detail?.name} · {detail?.email} · {detail?.updated_at?new Date(detail.updated_at).toLocaleString('id-ID'):'—'}</div></div><button className="btn btn-ghost" onClick={onBack}>← Kembali</button></div>;
}

function CompactStats({data}){
  return <div className="stats-grid" style={{marginBottom:'1rem'}}><div className="stat-card"><div className="stat-val">{data?.summary?.total_target||0}</div><div className="stat-lbl">Target</div></div><div className="stat-card success"><div className="stat-val">{data?.summary?.responded_count||0}</div><div className="stat-lbl">Sudah Isi</div></div><div className="stat-card"><div className="stat-val">{data?.summary?.not_responded_count||0}</div><div className="stat-lbl">Belum Isi</div></div><div className="stat-card info"><div className="stat-val">{data?.summary?.response_rate||0}%</div><div className="stat-lbl">Response Rate</div></div></div>;
}

function DetailShell({title,children}){
  return <div className="card"><div className="card-title" style={{marginBottom:'1rem'}}>{title}</div>{children}</div>;
}

function CombinedChartCard({title,subtitle,type,table,legend,counts}){
  return <div className="card" style={{padding:'0',overflow:'hidden',borderRadius:16,background:'#fff'}}>
    <div style={{padding:'1rem 1rem .35rem',borderBottom:'1px solid var(--border)'}}>
      <div style={{fontWeight:700,fontSize:'1.06rem',lineHeight:1.4,color:'var(--text)'}}>{title}</div>
      {subtitle&&<div style={{fontSize:'.82rem',color:'var(--muted)',marginTop:'.2rem'}}>{subtitle}</div>}
    </div>
    <div style={{padding:'0 1rem',display:'flex',gap:'1.1rem',fontSize:'.82rem',borderBottom:'1px solid rgba(0,0,0,.05)'}}>
      <div style={{padding:'.6rem 0 .5rem',borderBottom:'2px solid var(--primary)',color:'var(--primary)',fontWeight:700}}>Chart</div>
      <div style={{padding:'.6rem 0 .5rem',color:'var(--muted)',fontWeight:500}}>Data</div>
    </div>
    <div style={{padding:'1.1rem 1rem 1.25rem',display:'grid',gridTemplateColumns:'minmax(320px,1fr) 170px',gap:'1.25rem',alignItems:'start'}}>
      <div style={{display:'flex',justifyContent:'center',alignItems:'center',minHeight:360}}>
        <div style={{width:330,height:330,borderRadius:'50%',background:chartGradient(counts,legend),position:'relative',boxShadow:'inset 0 0 0 1px rgba(255,255,255,.85)'}}>
          {table.rows.map((row,idx)=>row.percent>0?(()=>{const pos=pieLabelPosition(idx,table.rows.length);return <div key={row.key} style={{position:'absolute',fontSize:'.78rem',fontWeight:700,color:'#111827',left:pos.left,top:pos.top,transform:'translate(-50%,-50%)'}}>{row.percent}%</div>;})():null)}
        </div>
      </div>
      <div style={{display:'grid',gap:'.55rem',alignContent:'start',paddingTop:'1.1rem'}}>
        {table.rows.map(row=><div key={row.key} style={{display:'flex',alignItems:'center',gap:'.5rem',fontSize:'.84rem',color:'var(--text)'}}><span style={{width:11,height:11,borderRadius:'50%',background:row.color,display:'inline-block',flex:'0 0 auto'}}/>{row.label}</div>)}
      </div>
    </div>
    <div className="tbl-wrap" style={{padding:'1rem',borderTop:'1px solid rgba(0,0,0,.05)'}}><table><thead><tr><th>No</th><th>Jawaban</th><th>Kuantitas</th>{type==='scale_1_4'&&<th>Bobot</th>}<th>{type==='scale_1_4'?'Kuantitas * Bobot':'Kuantitas'}</th><th>%</th></tr></thead><tbody>{table.rows.map(row=><tr key={row.key}><td>{row.no}</td><td>{row.label}</td><td>{row.quantity}</td>{type==='scale_1_4'&&<td>{row.weight}</td>}<td>{row.total}</td><td>{row.percent}%</td></tr>)}<tr><td colSpan={2} style={{fontWeight:700}}>Total</td><td style={{fontWeight:700}}>{table.totalQty}</td>{type==='scale_1_4'&&<td>—</td>}<td style={{fontWeight:700}}>{table.totalScore}</td><td style={{fontWeight:700}}>{table.average}</td></tr></tbody></table></div>
  </div>;
}

function buildCombinedChartDataFromAggregates(aggregates){
  const source=aggregates||[];
  const scaleAggregates=source.filter(a=>a.question_type==='scale_1_4');
  if(scaleAggregates.length){
    const counts={'1':0,'2':0,'3':0,'4':0};
    for(const aggregate of scaleAggregates){
      for(const key of Object.keys(counts)) counts[key]+=Number(aggregate?.counts?.[key]||0);
    }
    return {
      type:'scale_1_4',
      title:'Rekap Nilai Keseluruhan',
      subtitle:'Gabungan seluruh jawaban skala',
      table:buildScaleTable(counts),
      legend:scaleLegend,
      counts
    };
  }

  const choiceAggregates=source.filter(a=>a.question_type==='single_choice');
  if(choiceAggregates.length){
    const counts={};
    const optionLabels={};
    for(const aggregate of choiceAggregates){
      for(const [key,val] of Object.entries(aggregate?.counts||{})) counts[key]=(counts[key]||0)+Number(val||0);
      ['a','b','c','d','e'].forEach(key=>{ if(aggregate?.[`option_${key}`]) optionLabels[key]=aggregate[`option_${key}`]; });
    }
    const aggregateLike={question_type:'single_choice',counts};
    Object.entries(optionLabels).forEach(([key,label])=>{ aggregateLike[`option_${key}`]=label; });
    return {
      type:'single_choice',
      title:'Rekap Pilihan Keseluruhan',
      subtitle:'Gabungan seluruh jawaban pilihan',
      table:buildChoiceTable(aggregateLike),
      legend:aggregateLegendFor(aggregateLike),
      counts
    };
  }
  return null;
}

function buildCombinedChartDataFromDetails(data){
  const details=data?.details||[];
  const questions=data?.questions||[];
  const scaleCounts={'1':0,'2':0,'3':0,'4':0};
  const choiceCounts={};
  const optionLabels={};
  let hasScale=false;
  let hasChoice=false;

  for(const detail of details){
    for(const question of questions){
      const answer=detail?.answers?.[question.id];
      if(question.question_type==='scale_1_4'){
        const key=String(answer?.answer_scale||'');
        if(key in scaleCounts){ scaleCounts[key]+=1; hasScale=true; }
      }
      if(question.question_type==='single_choice'){
        const key=String(answer?.answer_choice||'').toLowerCase();
        if(key){
          choiceCounts[key]=(choiceCounts[key]||0)+1;
          optionLabels[key]=question?.[`option_${key}`]||optionLabels[key]||String(key).toUpperCase();
          hasChoice=true;
        }
      }
    }
  }

  if(hasScale){
    return {
      type:'scale_1_4',
      title:'Rekap Nilai Keseluruhan',
      subtitle:'Dibangun dari jawaban responden',
      table:buildScaleTable(scaleCounts),
      legend:scaleLegend,
      counts:scaleCounts
    };
  }
  if(hasChoice){
    const aggregateLike={question_type:'single_choice',counts:choiceCounts};
    Object.entries(optionLabels).forEach(([key,label])=>{ aggregateLike[`option_${key}`]=label; });
    return {
      type:'single_choice',
      title:'Rekap Pilihan Keseluruhan',
      subtitle:'Dibangun dari jawaban responden',
      table:buildChoiceTable(aggregateLike),
      legend:aggregateLegendFor(aggregateLike),
      counts:choiceCounts
    };
  }
  return null;
}

function buildCombinedChartData(data){
  return buildCombinedChartDataFromAggregates(data?.aggregates||[]) || buildCombinedChartDataFromDetails(data) || null;
}

function buildChartsByRespondent(data){
  const details=data?.details||[];
  const questions=data?.questions||[];
  const isIsc1=data?.survey?.survey_kind==='PHASE_MAPPING_BUNDLE'&&data?.survey?.phase==='ISC1';
  if(!isIsc1) return [];
  const matrixRows=data?.survey?.matrix_rows||[];
  return matrixRows.map(row=>{
    const scaleCounts={'1':0,'2':0,'3':0,'4':0};
    const choiceCounts={};
    const optionLabels={};
    let hasScale=false;
    let hasChoice=false;
    for(const detail of details){
      for(const question of questions){
        const answers=Array.isArray(detail?.answers?.[question.id])?detail.answers[question.id]:[];
        for(const answer of answers){
          if(Number(answer?.isc1_assignment_id)!==Number(row.id)) continue;
          if(question.question_type==='scale_1_4'){
            const scaleKey=String(answer?.answer_scale||'');
            if(scaleKey in scaleCounts){ scaleCounts[scaleKey]+=1; hasScale=true; }
          }
          if(question.question_type==='single_choice'){
            const choiceKey=String(answer?.answer_choice||'').toLowerCase();
            if(choiceKey){
              choiceCounts[choiceKey]=(choiceCounts[choiceKey]||0)+1;
              optionLabels[choiceKey]=question?.[`option_${choiceKey}`]||optionLabels[choiceKey]||String(choiceKey).toUpperCase();
              hasChoice=true;
            }
          }
        }
      }
    }
    if(hasScale){
      return {
        key:`isc1-${row.id}`,
        title:displayText(row.narasumber_name),
        subtitle:`${displayText(row.material_title)} · ${displayText(row.class_name)}`,
        type:'scale_1_4',
        table:buildScaleTable(scaleCounts),
        legend:scaleLegend,
        counts:scaleCounts
      };
    }
    if(hasChoice){
      const aggregateLike={question_type:'single_choice',counts:choiceCounts};
      Object.entries(optionLabels).forEach(([key,label])=>{ aggregateLike[`option_${key}`]=label; });
      return {
        key:`isc1-${row.id}`,
        title:displayText(row.narasumber_name),
        subtitle:`${displayText(row.material_title)} · ${displayText(row.class_name)}`,
        type:'single_choice',
        table:buildChoiceTable(aggregateLike),
        legend:aggregateLegendFor(aggregateLike),
        counts:choiceCounts
      };
    }
    return null;
  }).filter(Boolean);
}

function ChartPanel({data,onBack}){
  const isIsc1=data?.survey?.survey_kind==='PHASE_MAPPING_BUNDLE'&&data?.survey?.phase==='ISC1';
  const charts=isIsc1?buildChartsByRespondent(data):[];
  const combinedChart=!isIsc1?buildCombinedChartData(data?.aggregates||[]):null;
  return <div>
    <div className="ph" style={{marginBottom:'1rem'}}><div><h1 style={{fontSize:'1.15rem'}}>{data?.survey?.title||'Chart Rekap'}</h1><p>{isIsc1?'Chart rekap per narasumber yang disurvei.':'Chart rekap survei keseluruhan.'}</p></div><button className="btn btn-ghost" onClick={onBack}>← Kembali</button></div>
    <div style={{fontSize:'.98rem',fontWeight:700,color:'var(--muted)',marginBottom:'1rem'}}>{data?.survey?.target_role==='DOSEN'?'Peserta':'Narasumber'}: {data?.summary?.responded_count||0} responden</div>
    {isIsc1
      ?<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(480px,1fr))',gap:'1.1rem',alignItems:'start'}}>{charts.map(chart=><CombinedChartCard key={chart.key} title={chart.title} subtitle={chart.subtitle} type={chart.type} table={chart.table} legend={chart.legend} counts={chart.counts}/>)}{!charts.length&&<div className="card" style={{fontSize:'.82rem',color:'var(--muted)'}}>Belum ada data agregat per narasumber untuk ditampilkan.</div>}</div>
      :combinedChart
        ?<CombinedChartCard title={combinedChart.title} subtitle={combinedChart.subtitle} type={combinedChart.type} table={combinedChart.table} legend={combinedChart.legend} counts={combinedChart.counts}/>
        :<div className="card" style={{fontSize:'.82rem',color:'var(--muted)'}}>Belum ada data agregat untuk ditampilkan.</div>}
  </div>;
}

function RespondentAnswerPanel({data,detail}){
  const isIsc1=data?.survey?.survey_kind==='PHASE_MAPPING_BUNDLE'&&data?.survey?.phase==='ISC1';
  const groupedRows=useMemo(()=>{
    if(!isIsc1) return [];
    return (data?.survey?.matrix_rows||[]).map(row=>({
      row,
      questions:(data?.questions||[]).map(q=>({question:q,answer:(detail?.answers?.[q.id]||[]).find(item=>Number(item.isc1_assignment_id)===Number(row.id))||null}))
    }));
  },[data?.survey?.matrix_rows,data?.questions,detail?.answers,isIsc1]);

  return <DetailShell title="Jawaban Responden">{isIsc1?<ReadonlyIsc1QuestionList groupedRows={groupedRows}/>:<details style={{border:'1px solid var(--border)',borderRadius:14,background:'rgba(255,255,255,.72)',padding:'.85rem 1rem'}}><summary style={{cursor:'pointer',fontWeight:700,marginBottom:'.6rem'}}>Buka jawaban responden</summary><ReadonlyQuestionList questions={data?.questions||[]} answers={detail?.answers||{}}/></details>}</DetailShell>;
}

function SurveyDetailView({data,detail,onBack}){
  return <div><RespondentHeader data={data} detail={detail} onBack={onBack}/><RespondentAnswerPanel data={data} detail={detail}/></div>;
}

function RecapListView({data,onOpenDetail,onOpenChart}){
  return <div className="card">
    <div className="card-title">Daftar Responden</div>
    <div className="tbl-wrap">
      <table>
        <thead><tr><th>Nama</th><th>Email</th><th>Waktu Submit</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>
          {(data.details||[]).map((detail,i)=><tr key={detail.response_id||i}><td>{detail.name}</td><td>{detail.email}</td><td>{detail.updated_at?new Date(detail.updated_at).toLocaleString('id-ID'):'—'}</td><td><span className="badge badge-approved">Sudah Isi</span></td><td><div style={{display:'flex',gap:'.5rem',flexWrap:'wrap'}}><button className="btn btn-outline btn-sm" onClick={()=>onOpenDetail(detail)}>Lihat Detail</button><button className="btn btn-outline btn-sm" onClick={onOpenChart}>Lihat Chart</button></div></td></tr>)}
          {!(data.details||[]).length&&<tr><td colSpan={5} className="empty">Belum ada responden</td></tr>}
        </tbody>
      </table>
    </div>
  </div>;
}

function EmptyRecapView(){
  return <div className="card empty"><div className="empty-icon">📊</div><p>Pilih periode, role, dan survei untuk melihat rekap.</p></div>;
}

function LoadingRecapView(){
  return <div className="spinner"/>;
}

function Filters({periods,instances,filter,setFilter}){
  return <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:'.75rem',marginBottom:'1rem'}}>
    <select className="form-select" value={filter.period_id} onChange={e=>setFilter(f=>({...f,period_id:e.target.value,survey_instance_id:''}))}><option value="">Pilih Periode</option>{periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select>
    <select className="form-select" value={filter.target_role} onChange={e=>setFilter(f=>({...f,target_role:e.target.value,survey_instance_id:''}))}><option value="DOSEN">DOSEN</option><option value="NARASUMBER">NARASUMBER</option></select>
    <select className="form-select" value={filter.survey_instance_id} onChange={e=>setFilter(f=>({...f,survey_instance_id:e.target.value}))}><option value="">Pilih Survei</option>{instances.map(i=><option key={i.id} value={i.id}>{i.title}</option>)}</select>
  </div>;
}

function RecapHeader({hasData,onExportCsv,onExportPdf}){
  return <div className="ph"><div><h1>Rekap Hasil Survei</h1><p>Daftar responden dan detail jawaban survei.</p></div>{hasData&&<div style={{display:'flex',gap:'.5rem',flexWrap:'wrap'}}><button className="btn btn-outline" onClick={onExportPdf}>⬇ Ekspor PDF</button><button className="btn btn-outline" onClick={onExportCsv}>⬇ Ekspor CSV</button></div>}</div>;
}

function RecapContent({loading,data,selectedDetail,showChart,setSelectedDetail,setShowChart}){
  if(loading) return <LoadingRecapView/>;
  if(!data) return <EmptyRecapView/>;
  if(selectedDetail) return <SurveyDetailView data={data} detail={selectedDetail} onBack={()=>setSelectedDetail(null)}/>;
  if(showChart) return <ChartPanel data={data} onBack={()=>setShowChart(false)}/>;
  return <RecapListView data={data} onOpenDetail={detail=>{setShowChart(false);setSelectedDetail(detail);}} onOpenChart={()=>{setSelectedDetail(null);setShowChart(true);}}/>;
}

export default function AdminSurveyRecapPage(){
  const[periods,setPeriods]=useState([]);
  const[instances,setInstances]=useState([]);
  const[data,setData]=useState(null);
  const[loading,setLoading]=useState(false);
  const[selectedDetail,setSelectedDetail]=useState(null);
  const[showChart,setShowChart]=useState(false);
  const[filter,setFilter]=useState({period_id:'',target_role:'DOSEN',survey_instance_id:''});

  useEffect(()=>{periodAPI.getAll().then(r=>{
    const list=r.data||[];
    setPeriods(list);
    const active=list.find(p=>p.is_active);
    if(active) setFilter(f=>f.period_id?f:{...f,period_id:String(active.id)});
  });},[]);

  const loadInstances=()=>{
    if(!filter.period_id||!filter.target_role){setInstances([]);return;}
    surveysAPI.adminInstances({period_id:filter.period_id,target_role:filter.target_role}).then(r=>setInstances(r.data||[]));
  };
  useEffect(()=>{loadInstances();},[filter.period_id,filter.target_role]);

  const params=useMemo(()=>({period_id:filter.period_id,target_role:filter.target_role,survey_instance_id:filter.survey_instance_id}),[filter]);

  const loadRecap=()=>{
    if(!params.period_id||!params.target_role||!params.survey_instance_id){setData(null);setSelectedDetail(null);setShowChart(false);return;}
    setLoading(true);
    surveysAPI.adminRecap(params).then(r=>{setData(r.data);setSelectedDetail(null);setShowChart(false);}).finally(()=>setLoading(false));
  };
  useEffect(()=>{loadRecap();},[params.period_id,params.target_role,params.survey_instance_id]);

  const exportCsv=async()=>{
    const r=await surveysAPI.adminRecapCsv(params);
    const blob=new Blob([r.data],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.download=`survey-recap-${params.survey_instance_id}.csv`;a.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf=()=>{
    if(!data) return;
    const periodLabel=periods.find(p=>String(p.id)===String(filter.period_id))?.label||'Semua Periode';
    const roleLabel=roleLabelMap[filter.target_role]||filter.target_role||'—';
    const html=buildSurveyExportHtml({data,periodLabel,roleLabel});
    if(!openPrintPopup(html)) alert('Popup diblokir. Izinkan popup untuk export PDF.');
  };

  return(
    <div>
      <RecapHeader hasData={!!data} onExportCsv={exportCsv} onExportPdf={exportPdf}/>
      <Filters periods={periods} instances={instances} filter={filter} setFilter={setFilter}/>
      <RecapContent loading={loading} data={data} selectedDetail={selectedDetail} showChart={showChart} setSelectedDetail={setSelectedDetail} setShowChart={setShowChart}/>
    </div>
  );
}
