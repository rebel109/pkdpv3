import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { tasksAPI, submissionsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function TaskDetailPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [file, setFile] = useState(null);
  const [link, setLink] = useState('');
  const [mode, setMode] = useState('file');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [closedReason, setClosedReason] = useState('');
  const [remainingSec, setRemainingSec] = useState(null);
  const [examLocked, setExamLocked] = useState(false);
  const [missingQuestionIds, setMissingQuestionIds] = useState([]);
  const [mySubmission, setMySubmission] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const timeoutTriggeredRef = useRef(false);
  const answersRef = useRef({});

  useEffect(() => { answersRef.current = answers; }, [answers]);
  useEffect(() => { timeoutTriggeredRef.current = false; }, [id]);
  useEffect(() => { setCurrentQuestionIndex(0); }, [id]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      tasksAPI.getOne(id),
      submissionsAPI.getAll({ task_id: id }).catch(() => ({ data: [] }))
    ]).then(([taskRes, subRes]) => {
      setTask(taskRes.data);
      const rows = subRes.data || [];
      setMySubmission(rows.find(s => Number(s.task_id) === Number(id)) || null);
    }).finally(() => setLoading(false));
  }, [id]);

  // Check if test is open
  const checkTiming = () => {
    if (!task) return true;
    const now = new Date();

    if (task.task_type === 'PRETEST') {
      // Jika tidak ada jadwal, anggap tertutup
      if (!task.pretest_open || !task.pretest_close) {
        setClosedReason('Pretest belum dijadwalkan oleh admin');
        return false;
      }
      if (now < new Date(task.pretest_open)) {
        const reason = `Pretest belum dibuka. Akan dibuka pada ${new Date(task.pretest_open).toLocaleString('id-ID')}`;
        setClosedReason(reason);
        return false;
      }
      if (now > new Date(task.pretest_close)) {
        const reason = `Pretest sudah ditutup pada ${new Date(task.pretest_close).toLocaleString('id-ID')}`;
        setClosedReason(reason);
        return false;
      }
    }

    if (task.task_type === 'POSTTEST') {
      // Jika tidak ada jadwal, anggap tertutup
      if (!task.posttest_open || !task.posttest_close) {
        setClosedReason('Posttest belum dijadwalkan oleh admin');
        return false;
      }
      if (now < new Date(task.posttest_open)) {
        const reason = `Posttest belum dibuka. Akan dibuka pada ${new Date(task.posttest_open).toLocaleString('id-ID')}`;
        setClosedReason(reason);
        return false;
      }
      if (now > new Date(task.posttest_close)) {
        const reason = `Posttest sudah ditutup pada ${new Date(task.posttest_close).toLocaleString('id-ID')}`;
        setClosedReason(reason);
        return false;
      }
    }

    // Check upload timing for OJC/ISC2
    if (task.task_type === 'UPLOAD' && (task.upload_open || task.upload_close)) {
      if (task.upload_open && now < new Date(task.upload_open)) {
        const reason = `Pengumpulan belum dibuka. Akan dibuka pada ${new Date(task.upload_open).toLocaleString('id-ID')}`;
        setClosedReason(reason);
        return false;
      }
      if (task.upload_close && now > new Date(task.upload_close)) {
        const reason = `Pengumpulan sudah ditutup pada ${new Date(task.upload_close).toLocaleString('id-ID')}`;
        setClosedReason(reason);
        return false;
      }
    }

    return true;
  };

  const formatDateTime = (dt) => {
    if (!dt) return '—';
    return new Date(dt).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const isMcqTask = task?.task_type === 'PRETEST' || task?.task_type === 'POSTTEST';
  const isRemedialAttempt = searchParams.get('remedial') === '1';
  const attemptKeySuffix = isRemedialAttempt ? `remedial_${mySubmission?.remedial_attempt_no || 1}` : 'normal';
  const deadlineKey = useMemo(() => user?.id && id ? `isc1_deadline_${user.id}_${id}_${attemptKeySuffix}` : null, [user?.id, id, attemptKeySuffix]);
  const lockKey = useMemo(() => user?.id && id ? `isc1_lock_${user.id}_${id}_${attemptKeySuffix}` : null, [user?.id, id, attemptKeySuffix]);
  const formatRemaining = (sec) => {
    if (sec == null) return '--:--';
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const submitMcq = async (mode = 'final', overrideAnswers = null) => {
    if (!isRemedialAttempt && !checkTiming()) return;
    if (examLocked && mode === 'final') {
      setErr('Waktu ujian sudah habis dan test telah terkunci');
      return;
    }

    const totalQuestions = task.questions?.length || 0;
    if (totalQuestions === 0) {
      setErr('Soal belum tersedia untuk tugas ini');
      return;
    }

    const sourceAnswers = overrideAnswers || answers;
    const arr = Object.entries(sourceAnswers).map(([qid, ans]) => ({ question_id: parseInt(qid), answer: ans }));
    const answeredIds = new Set(arr.map(a => a.question_id));
    const missing = (task.questions || []).filter(q => !answeredIds.has(q.id)).map(q => q.id);

    if (mode === 'final' && missing.length) {
      setMissingQuestionIds(missing);
      const firstMissingIndex = (task.questions || []).findIndex(q => q.id === missing[0]);
      if (firstMissingIndex >= 0) setCurrentQuestionIndex(firstMissingIndex);
      setErr(`Masih ada ${missing.length} soal wajib diisi`);
      return;
    }

    setSubmitting(true);
    setErr('');
    try {
      const r = await submissionsAPI.submitMcq({ task_id: parseInt(id), answers: arr, submit_mode: mode, is_remedial: isRemedialAttempt });
      setMissingQuestionIds([]);
      if (deadlineKey) localStorage.removeItem(deadlineKey);
      if (lockKey) localStorage.setItem(lockKey, '1');
      if (mode === 'timeout_auto') {
        setExamLocked(true);
        setMsg(r.data?.message || 'Waktu habis. Jawaban yang sudah diisi berhasil disimpan');
        return;
      }
      setMsg(`Jawaban tersimpan! Skor: ${r.data.score}/100 (${r.data.correct}/${r.data.total} benar)`);
      setTimeout(() => nav(`/tasks?phase=${task.phase}`), 1500);
    } catch (e) {
      const m = e.response?.data?.missing_question_ids;
      if (Array.isArray(m)) setMissingQuestionIds(m);
      setErr(e.response?.data?.message || 'Gagal menyimpan');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!task || !user || !isMcqTask) return;
    if (!isRemedialAttempt && !checkTiming()) return;

    if (lockKey && localStorage.getItem(lockKey) === '1') {
      setExamLocked(true);
      setRemainingSec(0);
      return;
    }

    if (!deadlineKey) return;

    let deadline = parseInt(localStorage.getItem(deadlineKey) || '0', 10);
    if (!deadline || Number.isNaN(deadline) || deadline <= Date.now()) {
      deadline = Date.now() + 30 * 60 * 1000;
      localStorage.setItem(deadlineKey, String(deadline));
    }

    const tick = async () => {
      const sec = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemainingSec(sec);
      if (sec <= 0 && !timeoutTriggeredRef.current) {
        timeoutTriggeredRef.current = true;
        setExamLocked(true);
        await submitMcq('timeout_auto', answersRef.current);
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [task, user, deadlineKey, lockKey, isMcqTask, isRemedialAttempt]);

  const handleUploadFileChange = (e) => {
    const input = e.target;
    const selected = input.files?.[0] || null;
    if (selected && selected.size > 2 * 1024 * 1024) {
      input.value = '';
      setFile(null);
      setErr('File terlalu besar. Maks 2MB');
      alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
      return;
    }
    setFile(selected);
  };

  const submitUpload = async () => {
    setSubmitting(true);
    setErr('');
    try {
      const fd = new FormData();
      fd.append('task_id', id);
      if (mode === 'file' && file) fd.append('file', file);
      else if (mode === 'link' && link) fd.append('link_url', link);
      else { setErr('Pilih file atau masukkan link'); setSubmitting(false); return; }
      await submissionsAPI.create(fd);
      setMsg('Tugas berhasil dikumpulkan!');
      setTimeout(() => nav('/submissions'), 1500);
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal mengumpulkan');
    } finally {
      setSubmitting(false);
    }
  };

  const openSubmitModal = () => {
    if (submitting || examLocked || !totalQuestions) return;
    setSubmitModalOpen(true);
  };

  const closeSubmitModal = () => setSubmitModalOpen(false);

  const confirmSubmitMcq = async () => {
    closeSubmitModal();
    await submitMcq('final');
  };

  if (loading) return <div className="spinner" />;
  if (!task) return <div className="alert alert-error">Tugas tidak ditemukan</div>;

  const isMcq = task.task_type === 'PRETEST' || task.task_type === 'POSTTEST';
  const isUpload = task.task_type === 'UPLOAD';
  const isOpen = isRemedialAttempt ? true : checkTiming();
  const questions = task.questions || [];
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentQuestionIndex] || null;
  const answeredCount = Object.keys(answers).length;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isFirstQuestion = currentQuestionIndex === 0;
  const primaryNavLabel = isLastQuestion ? 'Kirim Jawaban' : 'Next →';
  const primaryNavAction = isLastQuestion
    ? openSubmitModal
    : () => setCurrentQuestionIndex(i => Math.min(i + 1, totalQuestions - 1));
  const primaryNavDisabled = isLastQuestion
    ? (submitting || examLocked || !totalQuestions)
    : false;

  // Show closed message for MCQ or Upload with timing
  if (!isRemedialAttempt && (isMcq || (isUpload && (task.upload_open || task.upload_close))) && !isOpen) {
    return (
      <div>
        <div className="ph">
          <div>
            <h1>{task.title}</h1>
            <p>
              <span className={`badge badge-${task.phase}`}>{task.phase}</span>{' '}
              <span className={`badge badge-${task.task_type}`}>{task.task_type}</span>
            </p>
          </div>
        </div>

        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔒</div>
          <h2 style={{ marginBottom: '.5rem' }}>
            {isMcq ? 'Test Ditutup' : 'Pengumpulan Ditutup'}
          </h2>
          <p style={{ color: 'var(--muted)', marginBottom: '.75rem' }}>{closedReason}</p>
          {isMcq && (!task.questions || task.questions.length === 0) && (
            <p style={{ color: 'var(--danger)', fontSize: '.85rem', marginBottom: '1.5rem' }}>
              ⚠ Soal belum tersedia. Hubungi admin untuk sinkronisasi bank soal ke tugas.
            </p>
          )}

          {/* Show timing info */}
          <div style={{
            background: 'var(--bg)',
            padding: '1rem',
            borderRadius: 'var(--radius)',
            display: 'inline-block',
            marginBottom: '1.5rem'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', textAlign: 'left' }}>
              {task.task_type === 'PRETEST' && (
                <>
                  <div>
                    <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>🕐 Dibuka</div>
                    <div style={{ fontWeight: 600 }}>{formatDateTime(task.pretest_open)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>🔒 Ditutup</div>
                    <div style={{ fontWeight: 600 }}>{formatDateTime(task.pretest_close)}</div>
                  </div>
                </>
              )}
              {task.task_type === 'POSTTEST' && (
                <>
                  <div>
                    <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>🕐 Dibuka</div>
                    <div style={{ fontWeight: 600 }}>{formatDateTime(task.posttest_open)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>🔒 Ditutup</div>
                    <div style={{ fontWeight: 600 }}>{formatDateTime(task.posttest_close)}</div>
                  </div>
                </>
              )}
              {task.task_type === 'UPLOAD' && (
                <>
                  <div>
                    <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>🕐 Dibuka</div>
                    <div style={{ fontWeight: 600 }}>{formatDateTime(task.upload_open) || 'Selalu terbuka'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>🔒 Ditutup</div>
                    <div style={{ fontWeight: 600 }}>{formatDateTime(task.upload_close) || 'Selalu terbuka'}</div>
                  </div>
                </>
              )}
            </div>
          </div>

          <button className="btn btn-ghost" onClick={() => nav('/tasks')}>← Kembali ke Daftar Tugas</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="ph">
        <div>
          <h1>{task.title}</h1>
          <p>
            <span className={`badge badge-${task.phase}`}>{task.phase}</span>{' '}
            <span className={`badge badge-${task.task_type}`}>{task.task_type}</span>
            {task.class_name && <span style={{ color: 'var(--muted)' }}> — {task.class_name}</span>}
          </p>
        </div>
      </div>

      {/* Timing Info Banner */}
      {isMcq && (
        <div className="card" style={{ marginBottom: '1.25rem', background: 'var(--bg)', padding: '.75rem 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '.6rem' }}>
            <span style={{ fontSize: '.85rem', fontWeight: 600 }}>
              {isRemedialAttempt ? '📋 Jadwal Remedial Posttest' : task.task_type === 'PRETEST' ? '📋 Jadwal Pretest' : '📋 Jadwal Posttest'}
            </span>
            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '.82rem', flexWrap: 'wrap' }}>
              {!isRemedialAttempt && (
                <>
                  <div>
                    <span style={{ color: 'var(--muted)' }}>🕐 Dibuka: </span>
                    <span style={{ fontWeight: 500 }}>
                      {task.task_type === 'PRETEST' ? formatDateTime(task.pretest_open) : formatDateTime(task.posttest_open)}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)' }}>🔒 Ditutup: </span>
                    <span style={{ fontWeight: 500 }}>
                      {task.task_type === 'PRETEST' ? formatDateTime(task.pretest_close) : formatDateTime(task.posttest_close)}
                    </span>
                  </div>
                </>
              )}
              <div>
                <span style={{ color: 'var(--muted)' }}>⏱️ Sisa waktu ujian: </span>
                <span style={{ fontWeight: 700, color: remainingSec != null && remainingSec <= 300 ? 'var(--danger)' : 'var(--text)' }}>
                  {formatRemaining(remainingSec)}
                </span>
              </div>
            </div>
          </div>
          {remainingSec != null && remainingSec <= 300 && remainingSec > 0 && (
            <div className="alert alert-warning" style={{ marginTop: '.75rem', marginBottom: 0 }}>
              ⚠ Waktu ujian kurang dari 5 menit. Segera selesaikan dan submit semua jawaban.
            </div>
          )}
          {examLocked && (
            <div className="alert alert-error" style={{ marginTop: '.75rem', marginBottom: 0 }}>
              ⛔ Waktu ujian habis. Test terkunci otomatis.
            </div>
          )}
        </div>
      )}

      {/* Timing Info Banner for Upload tasks */}
      {isUpload && (task.upload_open || task.upload_close) && (
        <div className="card" style={{ marginBottom: '1.25rem', background: 'var(--bg)', padding: '.75rem 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '.85rem', fontWeight: 600 }}>
              📋 Jadwal Pengumpulan
            </span>
            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '.82rem' }}>
              <div>
                <span style={{ color: 'var(--muted)' }}>🕐 Dibuka: </span>
                <span style={{ fontWeight: 500 }}>
                  {formatDateTime(task.upload_open) || 'Selalu terbuka'}
                </span>
              </div>
              <div>
                <span style={{ color: 'var(--muted)' }}>🔒 Ditutup: </span>
                <span style={{ fontWeight: 500 }}>
                  {formatDateTime(task.upload_close) || 'Selalu terbuka'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {task.description && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <p style={{ lineHeight: 1.8, color: 'var(--muted)' }}>{task.description}</p>
        </div>
      )}

      {/* Instrumen terkait */}
      {task.instruments?.length > 0 && (
        <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
          📊 Tugas ini dinilai menggunakan instrumen: <strong>{task.instruments.map(i => i.title).join(', ')}</strong>
        </div>
      )}

      {msg && <div className="alert alert-success">{msg}</div>}
      {err && <div className="alert alert-error">{err}</div>}

      {/* MCQ - Participant View */}
      {isMcq && user.role === 'DOSEN' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <div className="card-title" style={{ marginBottom: 0 }}>Soal ({totalQuestions} butir)</div>
            {!!totalQuestions && (
              <div style={{ fontSize: '.85rem', color: 'var(--muted)' }}>
                Terjawab <strong style={{ color: 'var(--text)' }}>{answeredCount}</strong> dari <strong style={{ color: 'var(--text)' }}>{totalQuestions}</strong>
              </div>
            )}
          </div>

          {!!totalQuestions && currentQuestion && (
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 220px', gap: '1rem', alignItems: 'start' }}>
              <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '1rem' }}>
                {(() => {
                  const q = currentQuestion;
                  const isMissing = missingQuestionIds.includes(q.id);
                  return (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '.75rem', marginBottom: '.75rem', flexWrap: 'wrap' }}>
                        <div style={{ fontSize: '.8rem', color: 'var(--muted)', fontWeight: 600 }}>
                          Soal {currentQuestionIndex + 1} dari {totalQuestions}
                        </div>
                        {isMissing && <div style={{ fontSize: '.78rem', color: 'var(--danger)' }}>⚠ Soal ini wajib diisi</div>}
                      </div>

                      <p style={{ fontWeight: 600, marginBottom: '.75rem', lineHeight: 1.6 }}>
                        {currentQuestionIndex + 1}. {q.question_text}
                      </p>

                      {q.image_url && (
                        <img src={q.image_url} alt="" style={{ maxWidth: '100%', maxHeight: 300, marginBottom: '1rem', borderRadius: 8 }}
                          onError={e => e.target.style.display = 'none'} />
                      )}

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.5rem' }}>
                        {['a', 'b', 'c', 'd'].map(opt => (
                          <label key={opt} style={{
                            display: 'flex', alignItems: 'center', gap: '.5rem',
                            padding: '.6rem .9rem',
                            border: `1.5px solid ${answers[q.id] === opt ? 'var(--primary)' : 'var(--border)'}`,
                            borderRadius: 'var(--radius)', cursor: examLocked ? 'not-allowed' : 'pointer',
                            background: answers[q.id] === opt ? 'rgba(30,58,95,.05)' : 'var(--surface)',
                            opacity: examLocked ? 0.7 : 1
                          }}>
                            <input type="radio" name={`q${q.id}`} value={opt} checked={answers[q.id] === opt}
                              disabled={examLocked || submitting}
                              onChange={() => {
                                setAnswers(prev => ({ ...prev, [q.id]: opt }));
                                if (missingQuestionIds.includes(q.id)) setMissingQuestionIds(prev => prev.filter(x => x !== q.id));
                              }} style={{ accentColor: 'var(--primary)' }} />
                            <span style={{ fontSize: '.875rem' }}>
                              <strong>{opt.toUpperCase()}.</strong> {q[`option_${opt}`]}
                            </span>
                          </label>
                        ))}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '.75rem', flexWrap: 'wrap', marginTop: '1.25rem' }}>
                        <button className="btn btn-outline" disabled={isFirstQuestion} onClick={() => setCurrentQuestionIndex(i => Math.max(i - 1, 0))}>
                          ← Previous
                        </button>
                        <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
                          <button className={`btn ${isLastQuestion ? 'btn-primary btn-lg' : 'btn-primary'}`} onClick={primaryNavAction}
                            disabled={primaryNavDisabled}>
                            {submitting && isLastQuestion ? 'Menyimpan...' : examLocked && isLastQuestion ? 'Waktu Habis' : primaryNavLabel}
                          </button>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '1rem', position: 'sticky', top: '1rem' }}>
                <div style={{ fontWeight: 700, marginBottom: '.75rem' }}>Nomor Soal</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '.5rem' }}>
                  {questions.map((q, index) => {
                    const isActive = index === currentQuestionIndex;
                    const isAnswered = !!answers[q.id];
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentQuestionIndex(index)}
                        style={{
                          height: 40,
                          borderRadius: 10,
                          border: isActive ? '2px solid var(--primary)' : '1px solid var(--border)',
                          background: isActive ? 'rgba(30,58,95,.12)' : isAnswered ? '#d1fae5' : '#f3f4f6',
                          color: isActive ? 'var(--primary)' : isAnswered ? '#065f46' : 'var(--muted)',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
                <div style={{ display: 'grid', gap: '.45rem', marginTop: '.9rem', fontSize: '.78rem', color: 'var(--muted)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.45rem' }}>
                    <span style={{ width: 14, height: 14, borderRadius: 4, background: '#d1fae5', display: 'inline-block' }} />
                    <span>Sudah diisi</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.45rem' }}>
                    <span style={{ width: 14, height: 14, borderRadius: 4, background: '#f3f4f6', display: 'inline-block', border: '1px solid var(--border)' }} />
                    <span>Belum diisi</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.45rem' }}>
                    <span style={{ width: 14, height: 14, borderRadius: 4, background: 'rgba(30,58,95,.12)', display: 'inline-block', border: '2px solid var(--primary)' }} />
                    <span>Soal aktif</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!totalQuestions && (
            <p style={{ fontSize: '.8rem', color: 'var(--danger)', marginTop: '.5rem' }}>
              ⚠ Soal belum tersedia. Hubungi admin untuk sinkronisasi bank soal ke tugas.
            </p>
          )}
          {!!totalQuestions && !examLocked && answeredCount < totalQuestions && (
            <p style={{ fontSize: '.8rem', color: 'var(--warning)', marginTop: '1rem' }}>
              ⚠ Jawab semua {totalQuestions} soal sebelum mengirim ({answeredCount} terjawab)
            </p>
          )}
        </div>
      )}

      {submitModalOpen && createPortal(
        <div className="modal-overlay" onClick={closeSubmitModal}>
          <div className="modal" style={{ maxWidth: 520 }} onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <span className="modal-title">Konfirmasi Kirim Jawaban</span>
              <button type="button" className="modal-close" onClick={closeSubmitModal}>×</button>
            </div>
            <div style={{ display: 'grid', gap: '.9rem' }}>
              <div style={{ color: 'var(--text)', lineHeight: 1.6 }}>
                Apakah Anda yakin sudah mengisi jawaban yang benar?
              </div>
              <div className="alert alert-warning" style={{ marginBottom: 0, lineHeight: 1.6 }}>
                Jawaban yang sudah dikirim <strong>tidak dapat diubah lagi</strong>. Pastikan semua pilihan Anda sudah benar sebelum melanjutkan.
              </div>
              <div style={{ padding: '.85rem 1rem', borderRadius: 12, background: 'var(--bg)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '.82rem', color: 'var(--muted)', marginBottom: '.25rem' }}>Ringkasan jawaban</div>
                <div style={{ fontWeight: 700, marginBottom: '.2rem' }}>Terjawab {answeredCount} dari {totalQuestions} soal</div>
                <div style={{ fontSize: '.8rem', color: answeredCount === totalQuestions ? 'var(--success)' : 'var(--warning)' }}>
                  {answeredCount === totalQuestions ? 'Semua soal sudah terisi.' : `Masih ada ${totalQuestions - answeredCount} soal yang belum terisi.`}
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.75rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-outline" onClick={closeSubmitModal}>Periksa Lagi</button>
                <button type="button" className="btn btn-primary" onClick={confirmSubmitMcq} disabled={submitting || examLocked || !totalQuestions}>
                  {submitting ? 'Menyimpan...' : examLocked ? 'Waktu Habis' : 'Ya, Kirim Jawaban'}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Upload */}
      {isUpload && user.role === 'DOSEN' && isOpen && (
        <div className="card">
          <div className="card-title">Kumpulkan Tugas</div>
          <div style={{ display: 'flex', gap: '.75rem', marginBottom: '1.25rem' }}>
            <button className={`btn ${mode === 'file' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('file')}>
              📄 Upload PDF
            </button>
            <button className={`btn ${mode === 'link' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('link')}>
              🔗 Kirim Link
            </button>
          </div>
          {mode === 'file' ? (
            <div className="form-group">
              <label className="form-label">File PDF (maks 2MB)</label>
              <input type="file" accept="application/pdf" className="form-input" onChange={handleUploadFileChange} />
              {file && <p style={{ fontSize: '.8rem', color: 'var(--success)', marginTop: '.3rem' }}>✓ {file.name}</p>}
            </div>
          ) : (
            <div className="form-group">
              <label className="form-label">Link Google Drive / YouTube</label>
              <input className="form-input" type="url" placeholder="https://drive.google.com/..." value={link}
                onChange={e => setLink(e.target.value)} />
            </div>
          )}
          <div style={{ display: 'flex', gap: '.75rem' }}>
            <button className="btn btn-primary" onClick={submitUpload} disabled={submitting}>
              {submitting ? 'Mengirim...' : 'Kumpulkan'}
            </button>
            <button className="btn btn-ghost" onClick={() => nav(-1)}>Batal</button>
          </div>
        </div>
      )}

      {/* Narasumber/Admin: soal dengan kunci jawaban */}
      {isMcq && user.role !== 'DOSEN' && (
        <div className="card">
          <div className="card-title">Daftar Soal & Kunci Jawaban</div>
          {task.questions?.map((q, i) => (
            <div key={q.id} style={{ marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <p style={{ fontWeight: 600, marginBottom: '.5rem' }}>{i + 1}. {q.question_text}</p>
              {['a', 'b', 'c', 'd'].map(opt => (
                <div key={opt} style={{
                  padding: '.3rem .75rem', borderRadius: 4, marginBottom: '.25rem',
                  background: q.correct_answer === opt ? '#d1fae5' : 'transparent',
                  fontWeight: q.correct_answer === opt ? 700 : 400,
                  color: q.correct_answer === opt ? 'var(--success)' : 'var(--text)'
                }}>
                  {opt.toUpperCase()}. {q[`option_${opt}`]} {q.correct_answer === opt && '✓'}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}