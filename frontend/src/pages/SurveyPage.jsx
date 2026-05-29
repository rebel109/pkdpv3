import React,{useEffect,useMemo,useRef,useState}from'react';
import { useAuth } from '../context/AuthContext';
import { surveysAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const displayText=value=>{
  if(value==null) return '-';
  if(typeof value==='string'||typeof value==='number') return String(value);
  if(value?.type==='Buffer'&&Array.isArray(value.data)) return String.fromCharCode(...value.data);
  return String(value);
};

const isQuestionComplete=(answer,q)=>{
  if(!q) return false;
  if(q.question_type==='text') return String(answer?.answer_text||'').trim().length>0;
  if(q.question_type==='single_choice') return !!answer?.answer_choice;
  if(q.question_type==='scale_1_4') return [1,2,3,4].includes(Number(answer?.answer_scale));
  return false;
};

function QuestionNumberGrid({questions,currentIndex,onSelect,isAnswered}){
  return <div style={{border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'1rem',position:'sticky',top:'1rem'}}>
    <div style={{fontWeight:700,marginBottom:'.75rem'}}>Nomor Soal</div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(5, minmax(0, 1fr))',gap:'.5rem'}}>
      {questions.map((q,index)=>{
        const active=index===currentIndex;
        const answered=isAnswered(q,index);
        return <button
          key={q.id}
          type="button"
          onClick={()=>onSelect(index)}
          style={{
            height:40,
            borderRadius:10,
            border:active?'2px solid var(--primary)':'1px solid var(--border)',
            background:active?'rgba(30,58,95,.12)':answered?'#d1fae5':'#f3f4f6',
            color:active?'var(--primary)':answered?'#065f46':'var(--muted)',
            fontWeight:700,
            cursor:'pointer'
          }}
        >
          {index+1}
        </button>;
      })}
    </div>
  </div>;
}

export default function SurveyPage(){
  const { user } = useAuth();
  const nav = useNavigate();
  const [surveys,setSurveys]=useState([]);
  const [selected,setSelected]=useState(null);
  const [detail,setDetail]=useState(null);
  const [answers,setAnswers]=useState({});
  const [evalAnswers,setEvalAnswers]=useState({});
  const [isEval,setIsEval]=useState(false);
  const [isBundledIsc1,setIsBundledIsc1]=useState(false);
  const [isSingleFlow,setIsSingleFlow]=useState(false);
  const [nsStep,setNsStep]=useState(0);
  const [currentQuestionIndex,setCurrentQuestionIndex]=useState(0);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [msg,setMsg]=useState('');
  const detailTopRef=useRef(null);

  const load=()=>surveysAPI.mySurveys().then(r=>setSurveys(r.data||[])).finally(()=>setLoading(false));
  useEffect(()=>{load();},[]);

  const bundledRows=detail?.matrix_rows||[];
  const currentBundleRow=bundledRows[Math.min(nsStep,Math.max(bundledRows.length-1,0))]||null;

  const openSurvey=async(s)=>{
    const ok=confirm('Sebelum mengerjakan survei, pastikan Anda membaca setiap pertanyaan dengan teliti. Jawaban akan disimpan sebagai evaluasi resmi. Lanjutkan?');
    if(!ok) return;
    setSelected(s);setMsg('');
    const r=await surveysAPI.getOne(s.id);
    setDetail(r.data);
    const evalMode=r.data?.survey_kind==='EVAL_NARASUMBER'&&r.data?.source_type!=='activation';
    const bundledMode=r.data?.survey_kind==='PHASE_MAPPING_BUNDLE'&&r.data?.phase==='ISC1';
    const singleFlowMode=!evalMode&&!bundledMode;
    setIsEval(evalMode);
    setIsBundledIsc1(bundledMode);
    setIsSingleFlow(singleFlowMode);
    const map={};
    const emap={};
    (r.data.answers||[]).forEach(a=>{
      if(evalMode){
        emap[`${a.narasumber_id}-${a.question_id}`]={answer_text:a.answer_text||'',answer_choice:a.answer_choice||'',answer_scale:a.answer_scale||''};
      }else if(bundledMode){
        emap[`${a.isc1_assignment_id}-${a.question_id}`]={answer_text:a.answer_text||'',answer_choice:a.answer_choice||'',answer_scale:a.answer_scale||''};
      }else{
        map[a.question_id]={answer_text:a.answer_text||'',answer_choice:a.answer_choice||'',answer_scale:a.answer_scale||''};
      }
    });
    setAnswers(map);
    setEvalAnswers(emap);
    setNsStep(0);
    setCurrentQuestionIndex(0);
  };

  const setAnswer=(qid,key,val)=>setAnswers(prev=>({...prev,[qid]:{...(prev[qid]||{}),[key]:val}}));
  const setEvalAnswer=(scopeId,qid,key,val)=>setEvalAnswers(prev=>({...prev,[`${scopeId}-${qid}`]:{...(prev[`${scopeId}-${qid}`]||{}),[key]:val}}));

  const isQuestionAnswered=(scopeId,q)=>isQuestionComplete(evalAnswers[`${scopeId}-${q.id}`]||{},q);

  const isEvalQuestionAnswered=(nsId,q)=>isQuestionAnswered(nsId,q);

  const isEvalComplete=()=>{
    const nsList=detail?.narasumbers||[];
    const qs=detail?.questions||[];
    if(!nsList.length||!qs.length) return false;
    return nsList.every(ns=>qs.every(q=>isEvalQuestionAnswered(ns.id,q)));
  };

  const isBundledComplete=()=>{
    const rows=detail?.matrix_rows||[];
    const qs=detail?.questions||[];
    if(!rows.length||!qs.length) return false;
    return rows.every(row=>qs.every(q=>isQuestionAnswered(row.id,q)));
  };

  const isCurrentNarasumberComplete=(nsId)=>{
    const qs=detail?.questions||[];
    if(!nsId||!qs.length) return false;
    return qs.every(q=>isEvalQuestionAnswered(nsId,q));
  };

  const isCurrentBundleRowComplete=(rowId)=>{
    const qs=detail?.questions||[];
    if(!rowId||!qs.length) return false;
    return qs.every(q=>isQuestionAnswered(rowId,q));
  };

  const isSingleFlowComplete=()=>{
    const qs=detail?.questions||[];
    if(!qs.length) return false;
    return qs.every(q=>isQuestionComplete(answers[q.id]||{},q));
  };

  const canSubmit=isEval?isEvalComplete():(isBundledIsc1?isBundledComplete():isSingleFlow?isSingleFlowComplete():false);

  const submit=async()=>{
    if(!detail||saving) return;
    if(!canSubmit){
      setMsg('Semua pertanyaan survei wajib diisi sebelum dikirim.');
      return;
    }
    let payload=[];
    if(isEval){
      payload=(detail.narasumbers||[]).flatMap(ns=>(detail.questions||[]).map(q=>({
        narasumber_id:ns.id,
        question_id:q.id,
        answer_text:evalAnswers[`${ns.id}-${q.id}`]?.answer_text||null,
        answer_choice:evalAnswers[`${ns.id}-${q.id}`]?.answer_choice||null,
        answer_scale:evalAnswers[`${ns.id}-${q.id}`]?.answer_scale?Number(evalAnswers[`${ns.id}-${q.id}`]?.answer_scale):null
      })));
    }else if(isBundledIsc1){
      payload=(detail.matrix_rows||[]).flatMap(row=>(detail.questions||[]).map(q=>({
        isc1_assignment_id:row.id,
        question_id:q.id,
        answer_text:evalAnswers[`${row.id}-${q.id}`]?.answer_text||null,
        answer_choice:evalAnswers[`${row.id}-${q.id}`]?.answer_choice||null,
        answer_scale:evalAnswers[`${row.id}-${q.id}`]?.answer_scale?Number(evalAnswers[`${row.id}-${q.id}`]?.answer_scale):null
      })));
    }else{
      payload=(detail.questions||[]).map(q=>({
        question_id:q.id,
        answer_text:answers[q.id]?.answer_text||null,
        answer_choice:answers[q.id]?.answer_choice||null,
        answer_scale:answers[q.id]?.answer_scale?Number(answers[q.id]?.answer_scale):null
      }));
    }
    try{
      setSaving(true);
      setMsg('');
      await surveysAPI.submit(detail.id,payload);
      alert('Jawaban survei berhasil disimpan. Terima kasih.');
      nav('/dashboard');
    }catch(e){
      setMsg(e.response?.data?.message||'Gagal menyimpan survei. Coba lagi.');
    }finally{
      setSaving(false);
    }
  };

  const roleLabel = user?.role === 'NARASUMBER' ? 'Narasumber' : 'Peserta Dosen';
  const surveyMeta=s=>{
    if(s.source_type==='activation'){
      if(s.phase==='OJC') return `OJC · ${s.category_title||s.category_key||'Survei Global'}`;
      if(s.phase==='ISC1'&&s.matrix_row_count) return `ISC1 · Kelas: ${displayText(s.class_name)}`;
      return `${s.phase||'-'} · Kelas: ${displayText(s.class_name)}`;
    }
    if(s.survey_kind==='EVAL_NARASUMBER') return `Kelas: ${s.class_name||'-'}`;
    return s.phase||'';
  };

  const bundleProgress=useMemo(()=>{
    if(!isBundledIsc1||!detail?.matrix_rows?.length) return {done:0,total:0};
    const total=(detail.matrix_rows||[]).length;
    const done=(detail.matrix_rows||[]).filter(row=>isCurrentBundleRowComplete(row.id)).length;
    return {done,total};
  },[detail,isBundledIsc1,evalAnswers]);

  const bundledQuestions=detail?.questions||[];
  const currentBundledQuestion=bundledQuestions[currentQuestionIndex]||null;
  const singleQuestions=detail?.questions||[];
  const currentSingleQuestion=singleQuestions[currentQuestionIndex]||null;
  const bundledAnsweredCount=useMemo(()=>{
    if(!isBundledIsc1||!currentBundleRow||!bundledQuestions.length) return 0;
    return bundledQuestions.filter(q=>isQuestionAnswered(currentBundleRow.id,q)).length;
  },[isBundledIsc1,currentBundleRow,bundledQuestions,evalAnswers]);
  const isFirstBundledQuestion=currentQuestionIndex===0;
  const isLastBundledQuestion=currentQuestionIndex===Math.max(bundledQuestions.length-1,0);
  const singleAnsweredCount=useMemo(()=>singleQuestions.filter(q=>isQuestionComplete(answers[q.id]||{},q)).length,[singleQuestions,answers]);
  const isFirstSingleQuestion=currentQuestionIndex===0;
  const isLastSingleQuestion=currentQuestionIndex===Math.max(singleQuestions.length-1,0);

  useEffect(()=>{
    if(!selected||!detail) return;
    const run=()=>detailTopRef.current?.scrollIntoView({behavior:'auto',block:'start'});
    if(typeof window!=='undefined'&&window.requestAnimationFrame){
      window.requestAnimationFrame(run);
      return;
    }
    run();
  },[selected,detail,nsStep,currentQuestionIndex,isBundledIsc1,isEval]);

  useEffect(()=>{
    setCurrentQuestionIndex(0);
  },[nsStep,isBundledIsc1,selected]);

  return (
    <div>
      <div className="ph">
        <div>
          <h1>Survei</h1>
          <p>Daftar survei aktif untuk {roleLabel}.</p>
        </div>
      </div>

      {loading?<div className="spinner"/>:selected&&detail?(
        <div className="card">
          <div ref={detailTopRef} className="ph" style={{marginBottom:'1rem'}}>
            <div><h1 style={{fontSize:'1.15rem'}}>{detail.title}</h1><p>{detail.description||'Isi survei berikut.'}</p>{detail.source_type==='activation'&&<div className="admin-meta-sub">{surveyMeta(detail)}</div>}</div>
            <button className="btn btn-ghost" onClick={()=>{setSelected(null);setDetail(null);setIsBundledIsc1(false);}}>← Kembali</button>
          </div>

          {msg&&<div className="alert alert-success">{msg}</div>}

          {isEval?(
            <div className="card" style={{padding:'1rem',marginBottom:'.9rem',borderLeft:'4px solid var(--accent)'}}>
              {(()=>{const narasumbers=detail.narasumbers||[];const current=narasumbers[Math.min(nsStep,Math.max(narasumbers.length-1,0))]||null;const isLast=nsStep>=narasumbers.length-1;return current?(
                <>
                  <div style={{display:'grid',gap:'.35rem',marginBottom:'.9rem'}}>
                    <div style={{fontWeight:700}}>Narasumber: {current.name}</div>
                    <div style={{fontSize:'.85rem',color:'var(--muted)'}}>Materi: {(detail.session?.tasks||[]).map(t=>t.title).join(' | ')||'-'}</div>
                    <div style={{fontSize:'.8rem',color:'var(--muted)'}}>Narasumber {nsStep+1} dari {narasumbers.length}</div>
                  </div>
                  {(detail.questions||[]).map((q,idx)=>(
                    <QuestionCard key={`${current.id}-${q.id}`} q={q} idx={idx} answer={evalAnswers[`${current.id}-${q.id}`]||{}} onChange={(key,val)=>setEvalAnswer(current.id,q.id,key,val)}/>
                  ))}
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:'1rem',gap:'.75rem',flexWrap:'wrap',minHeight:40}}>
                    <button className="btn btn-ghost" disabled={nsStep===0} onClick={()=>setNsStep(s=>Math.max(s-1,0))}>← Sebelumnya</button>
                    {!isLast?
                      <button className="btn btn-primary" disabled={!isCurrentNarasumberComplete(current.id)} onClick={()=>setNsStep(s=>Math.min(s+1,narasumbers.length-1))}>Next Narasumber →</button>
                      :<button className="btn btn-primary" disabled={saving||!canSubmit} onClick={async()=>{const ok=confirm('Yakin kirim jawaban survei sekarang? Setelah disimpan, jawaban tidak bisa diubah.');if(ok) await submit();}}>{saving?'Menyimpan...':'Simpan Survei'}</button>
                    }
                  </div>
                </>
              ):<div className="empty">Data narasumber tidak ditemukan.</div>;})()}
            </div>
          ):isBundledIsc1?(
            <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) 220px',gap:'1rem',alignItems:'start'}}>
              <div key={`${currentBundleRow?.id||'bundled-isc1'}-${currentQuestionIndex}`} className="card" style={{padding:'1rem',marginBottom:'.9rem',borderLeft:'4px solid var(--accent)'}}>
                {currentBundleRow&&currentBundledQuestion?(
                  <>
                    <div style={{display:'grid',gap:'.35rem',marginBottom:'.9rem'}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:'1rem',flexWrap:'wrap'}}>
                        <div>
                          <div style={{fontWeight:800,fontSize:'1.05rem',color:'var(--text)'}}>Evaluasi {nsStep+1} dari {bundledRows.length}</div>
                          <div style={{fontSize:'.8rem',color:'var(--muted)',marginTop:'.2rem'}}>Soal {currentQuestionIndex+1} dari {bundledQuestions.length} · Terjawab {bundledAnsweredCount} dari {bundledQuestions.length}</div>
                        </div>
                        <div style={{fontSize:'.78rem',color:'var(--muted)',padding:'.35rem .65rem',border:'1px solid var(--border)',borderRadius:999}}>Selesai {bundleProgress.done}/{bundleProgress.total} evaluasi</div>
                      </div>
                      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:'.75rem',marginTop:'.25rem'}}>
                        <div style={{padding:'.8rem .9rem',border:'1px solid rgba(56,189,248,.22)',background:'rgba(56,189,248,.08)',borderRadius:'14px'}}>
                          <div style={{fontSize:'.72rem',fontWeight:700,letterSpacing:'.04em',textTransform:'uppercase',color:'var(--muted)',marginBottom:'.28rem'}}>Kelas</div>
                          <div style={{fontWeight:700,color:'var(--text)'}}>{displayText(currentBundleRow.class_name)}</div>
                        </div>
                        <div style={{padding:'.8rem .9rem',border:'1px solid rgba(99,102,241,.22)',background:'rgba(99,102,241,.08)',borderRadius:'14px'}}>
                          <div style={{fontSize:'.72rem',fontWeight:700,letterSpacing:'.04em',textTransform:'uppercase',color:'var(--muted)',marginBottom:'.28rem'}}>Materi</div>
                          <div style={{fontWeight:800,color:'var(--text)'}}>{displayText(currentBundleRow.material_title)}</div>
                        </div>
                        <div style={{padding:'.8rem .9rem',border:'1px solid rgba(16,185,129,.22)',background:'rgba(16,185,129,.08)',borderRadius:'14px'}}>
                          <div style={{fontSize:'.72rem',fontWeight:700,letterSpacing:'.04em',textTransform:'uppercase',color:'var(--muted)',marginBottom:'.28rem'}}>Narasumber</div>
                          <div style={{fontWeight:800,color:'var(--text)'}}>{displayText(currentBundleRow.narasumber_name)}</div>
                        </div>
                      </div>
                    </div>
                    <QuestionCard key={`${currentBundleRow.id}-${currentBundledQuestion.id}`} q={currentBundledQuestion} idx={currentQuestionIndex} answer={evalAnswers[`${currentBundleRow.id}-${currentBundledQuestion.id}`]||{}} onChange={(key,val)=>setEvalAnswer(currentBundleRow.id,currentBundledQuestion.id,key,val)}/>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:'1rem',gap:'.75rem',flexWrap:'wrap',minHeight:40}}>
                      <button className="btn btn-ghost" disabled={nsStep===0&&isFirstBundledQuestion} onClick={()=>{
                        if(!isFirstBundledQuestion) setCurrentQuestionIndex(i=>Math.max(i-1,0));
                        else setNsStep(s=>Math.max(s-1,0));
                      }}>← Sebelumnya</button>
                      {!isLastBundledQuestion?
                        <button className="btn btn-primary" disabled={!isQuestionAnswered(currentBundleRow.id,currentBundledQuestion)} onClick={()=>setCurrentQuestionIndex(i=>Math.min(i+1,bundledQuestions.length-1))}>Next Soal →</button>
                        :nsStep<bundledRows.length-1?
                          <button className="btn btn-primary" disabled={!isCurrentBundleRowComplete(currentBundleRow.id)} onClick={()=>setNsStep(s=>Math.min(s+1,bundledRows.length-1))}>Next Evaluasi →</button>
                          :<button className="btn btn-primary" disabled={saving||!canSubmit} onClick={async()=>{const ok=confirm('Yakin kirim jawaban survei sekarang? Setelah disimpan, jawaban tidak bisa diubah.');if(ok) await submit();}}>{saving?'Menyimpan...':'Simpan Survei'}</button>
                      }
                    </div>
                    {!isQuestionAnswered(currentBundleRow.id,currentBundledQuestion)&&<div style={{fontSize:'.8rem',color:'var(--warning)',marginTop:'.5rem'}}>Lengkapi soal ini sebelum lanjut ke soal berikutnya.</div>}
                  </>
                ):<div className="empty">Belum ada evaluasi ISC1 di dalam aktivasi ini.</div>}
              </div>
              <QuestionNumberGrid
                questions={bundledQuestions}
                currentIndex={currentQuestionIndex}
                onSelect={setCurrentQuestionIndex}
                isAnswered={q=>isQuestionAnswered(currentBundleRow?.id,q)}
              />
            </div>
          ):isSingleFlow?(
            <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) 220px',gap:'1rem',alignItems:'start'}}>
              <div key={`single-${detail?.id||'survey'}-${currentQuestionIndex}`} className="card" style={{padding:'1rem',marginBottom:'.9rem',borderLeft:'4px solid var(--accent)'}}>
                {currentSingleQuestion?(
                  <>
                    <div style={{display:'grid',gap:'.35rem',marginBottom:'.9rem'}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:'1rem',flexWrap:'wrap'}}>
                        <div>
                          <div style={{fontWeight:800,fontSize:'1.05rem',color:'var(--text)'}}>{detail.phase==='OJC'?'Survei OJC':'Survei'}</div>
                          <div style={{fontSize:'.8rem',color:'var(--muted)',marginTop:'.2rem'}}>Soal {currentQuestionIndex+1} dari {singleQuestions.length} · Terjawab {singleAnsweredCount} dari {singleQuestions.length}</div>
                        </div>
                        <div style={{fontSize:'.78rem',color:'var(--muted)',padding:'.35rem .65rem',border:'1px solid var(--border)',borderRadius:999}}>{surveyMeta(detail)||'Survei aktif'}</div>
                      </div>
                    </div>
                    <QuestionCard key={`single-${currentSingleQuestion.id}`} q={currentSingleQuestion} idx={currentQuestionIndex} answer={answers[currentSingleQuestion.id]||{}} onChange={(key,val)=>setAnswer(currentSingleQuestion.id,key,val)}/>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:'1rem',gap:'.75rem',flexWrap:'wrap',minHeight:40}}>
                      <button className="btn btn-ghost" disabled={isFirstSingleQuestion} onClick={()=>setCurrentQuestionIndex(i=>Math.max(i-1,0))}>← Sebelumnya</button>
                      {!isLastSingleQuestion?
                        <button className="btn btn-primary" disabled={!isQuestionComplete(answers[currentSingleQuestion.id]||{},currentSingleQuestion)} onClick={()=>setCurrentQuestionIndex(i=>Math.min(i+1,singleQuestions.length-1))}>Next Soal →</button>
                        :<button className="btn btn-primary" disabled={saving||!canSubmit} onClick={async()=>{const ok=confirm('Yakin kirim jawaban survei sekarang? Setelah disimpan, jawaban tidak bisa diubah.');if(ok) await submit();}}>{saving?'Menyimpan...':'Simpan Survei'}</button>
                      }
                    </div>
                  </>
                ):<div className="empty">Belum ada soal survei.</div>}
              </div>
              <QuestionNumberGrid
                questions={singleQuestions}
                currentIndex={currentQuestionIndex}
                onSelect={setCurrentQuestionIndex}
                isAnswered={q=>isQuestionComplete(answers[q.id]||{},q)}
              />
            </div>
          ):(
            <>
              {!detail.response&&<button className="btn btn-primary" disabled={saving} onClick={async()=>{const ok=confirm('Yakin kirim jawaban survei sekarang? Setelah disimpan, jawaban tidak bisa diubah.');if(ok) await submit();}}>{saving?'Menyimpan...':'Simpan Survei'}</button>}
              {detail.response&&<div className="alert alert-info">Survei ini sudah diisi dan terkunci.</div>}
            </>
          )}

        </div>
      ):(
        <div className="card">
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Judul</th><th>Periode</th><th>Pertanyaan</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {surveys.map(s=><tr key={s.session_id||s.id}><td><div style={{fontWeight:600}}>{s.title}</div>{surveyMeta(s)&&<div style={{fontSize:'.78rem',color:'var(--muted)'}}>{surveyMeta(s)}</div>}</td><td>{s.period_label||'—'}</td><td>{s.question_count||0}</td><td>{s.response_id?<span className="badge badge-approved">Sudah Diisi</span>:<span className="badge badge-submitted">Belum Diisi</span>}</td><td>{s.response_id?<span style={{fontSize:'.8rem',color:'var(--muted)'}}>Terkunci</span>:<button className="btn btn-outline btn-sm" onClick={()=>openSurvey(s)}>Isi Survei (jawaban final)</button>}</td></tr>)}
                {!surveys.length&&<tr><td colSpan={5} className="empty">Belum ada survei aktif.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function QuestionCard({q,idx,answer,onChange}){
  const choiceKeys=['a','b','c','d','e'].filter(opt=>q[`option_${opt}`]);
  return <div className="card" style={{padding:'1rem',marginBottom:'.75rem'}}>
    <div style={{fontWeight:600,marginBottom:'.5rem'}}>{idx+1}. {q.question_text}</div>
    {q.question_type==='text'&&(<textarea className="form-textarea" value={answer.answer_text||''} onChange={e=>onChange('answer_text',e.target.value)} />)}
    {q.question_type==='single_choice'&&(<div style={{display:'flex',flexDirection:'column',gap:'.45rem'}}>{choiceKeys.map(opt=><button type="button" key={opt} className={`btn btn-sm ${answer.answer_choice===opt?'btn-primary':'btn-outline'}`} style={{justifyContent:'flex-start',width:'fit-content',maxWidth:'100%',padding:'.35rem .7rem'}} onClick={()=>onChange('answer_choice',opt)}>{opt.toUpperCase()} - {q[`option_${opt}`]||'-'}</button>)}</div>)}
    {q.question_type==='scale_1_4'&&(<div><div style={{display:'flex',flexDirection:'column',gap:'.45rem'}}>{[1,2,3,4].map(v=>{const labels={1:'Kurang',2:'Cukup',3:'Baik',4:'Sangat Baik'};return <button type="button" key={v} className={`btn btn-sm ${Number(answer.answer_scale)===v?'btn-primary':'btn-outline'}`} style={{justifyContent:'flex-start',width:'fit-content',maxWidth:'100%',padding:'.35rem .7rem'}} onClick={()=>onChange('answer_scale',v)}>{v} - {labels[v]}</button>;})}</div></div>)}
  </div>;
}
