import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { tasksAPI, submissionsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function TasksPage() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startModal, setStartModal] = useState({
    open: false,
    task: null,
    buttonState: null,
    confirmText: '',
    error: ''
  });
  const phase = searchParams.get('phase') || '';

  useEffect(() => {
    setLoading(true);
    Promise.all([
      tasksAPI.getAll(phase ? { phase } : {}),
      submissionsAPI.getMySubmissions ? submissionsAPI.getMySubmissions() : submissionsAPI.getAll({ user_id: user?.id })
    ])
      .then(([tasksRes, submissionsRes]) => {
        setTasks(tasksRes.data || []);
        setSubmissions(submissionsRes.data || []);
      })
      .finally(() => setLoading(false));
  }, [phase, user?.id]);

  const formatDate = (dt) => {
    if (!dt) return '—';
    return new Date(dt).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  const formatScheduleDate = (dt) => {
    if (!dt) return '—';
    const formatted = new Date(dt).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    return formatted.replace(',', ' pukul');
  };

  const activeStatuses = ['submitted', 'reviewed', 'approved', 'revision', 'remedial_open', 'remedial_submitted', 'remedial_reviewed', 'remedial_approved'];
  const getSubmission = (taskId) => submissions.find(s => s.task_id === taskId && activeStatuses.includes(s.status));
  const hasSubmitted = (taskId) => !!getSubmission(taskId);

  const isTestOpen = (task) => {
    const now = new Date();
    if (task.task_type === 'PRETEST') {
      if (!task.pretest_open || !task.pretest_close) return { open: false, label: 'Belum dijadwalkan' };
      if (now < new Date(task.pretest_open)) return { open: false, label: `Dibuka ${formatDate(task.pretest_open)}` };
      if (now > new Date(task.pretest_close)) return { open: false, label: `Ditutup ${formatDate(task.pretest_close)}` };
      return { open: true, label: 'Aktif' };
    }
    if (task.task_type === 'POSTTEST') {
      if (!task.posttest_open || !task.posttest_close) return { open: false, label: 'Belum dijadwalkan' };
      if (now < new Date(task.posttest_open)) return { open: false, label: `Dibuka ${formatDate(task.posttest_open)}` };
      if (now > new Date(task.posttest_close)) return { open: false, label: `Ditutup ${formatDate(task.posttest_close)}` };
      return { open: true, label: 'Aktif' };
    }
    if (task.task_type === 'UPLOAD') {
      const hasTiming = task.upload_open || task.upload_close;
      if (!hasTiming) return { open: false, label: 'Belum dijadwalkan' };
      if (task.upload_open && now < new Date(task.upload_open)) return { open: false, label: `Dibuka ${formatDate(task.upload_open)}` };
      if (task.upload_close && now > new Date(task.upload_close)) return { open: false, label: `Ditutup ${formatDate(task.upload_close)}` };
      return { open: true, label: 'Aktif' };
    }
    return { open: true, label: 'Aktif' };
  };

  const closeStartModal = () => {
    setStartModal({
      open: false,
      task: null,
      buttonState: null,
      confirmText: '',
      error: ''
    });
  };

  const goToTask = (task, buttonState) => {
    if (buttonState.submissionId && task.task_type === 'UPLOAD') {
      nav(`/submissions/${buttonState.submissionId}`);
      return;
    }
    nav(`/tasks/${task.id}${buttonState.label.includes('Remedial') ? '?remedial=1' : ''}`);
  };

  const confirmStartTask = () => {
    if (startModal.confirmText.trim().toLowerCase() !== 'mulai') {
      setStartModal(m => ({ ...m, error: 'Kata konfirmasi salah. Ketik "mulai" untuk memulai ujian.' }));
      return;
    }
    const { task, buttonState } = startModal;
    closeStartModal();
    goToTask(task, buttonState);
  };

  const openTask = (task, buttonState) => {
    if (!buttonState.open) return;

    const isIsc1Mcq = task.phase === 'ISC1' && (task.task_type === 'PRETEST' || task.task_type === 'POSTTEST');
    if (isIsc1Mcq) {
      setStartModal({
        open: true,
        task,
        buttonState,
        confirmText: '',
        error: ''
      });
      return;
    }

    goToTask(task, buttonState);
  };

  if (loading) return <div className="spinner" />;

  const phases = ['ISC1', 'OJC', 'ISC2'];
  const taskTypes = ['PRETEST', 'POSTTEST', 'UPLOAD'];

  const tasksByPhase = phases.reduce((acc, p) => {
    acc[p] = tasks.filter(t => t.phase === p);
    return acc;
  }, {});

  return (
    <div>
      <div className="ph">
        <div>
          <h1>Daftar Tugas</h1>
          <p>Tugas yang harus diselesaikan dalam program PKDP</p>
        </div>
        <div style={{ display: 'flex', gap: '.5rem' }}>
          {['', 'ISC1', 'OJC', 'ISC2'].map(p => (
            <button
              key={p}
              className={`btn btn-sm ${phase === p ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => p ? setSearchParams({ phase: p }) : setSearchParams({})}
            >
              {p || 'Semua'}
            </button>
          ))}
        </div>
      </div>

      {tasks.length === 0 && (
        <div className="card">
          <div className="empty">
            <div className="empty-icon">📋</div>
            <p>Belum ada tugas</p>
          </div>
        </div>
      )}

      {phases.map(p => {
        const phaseTasks = tasksByPhase[p];
        if (phase && phase !== p) return null;
        if (!phaseTasks.length) return null;

        const tasksByType = taskTypes.reduce((acc, type) => {
          acc[type] = phaseTasks.filter(t => t.task_type === type);
          return acc;
        }, {});

        return (
          <div key={p} style={{ marginBottom: '1.5rem' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '.75rem',
              marginBottom: '1rem', padding: '.75rem 1rem',
              background: p === 'ISC1' ? 'linear-gradient(135deg, #fef3c7, #fde68a)' : p === 'OJC' ? 'linear-gradient(135deg, #dbeafe, #bfdbfe)' : 'linear-gradient(135deg, #d1fae5, #a7f3d0)',
              borderRadius: 'var(--radius)',
              boxShadow: 'var(--shadow)'
            }}>
              <span className={`badge badge-${p}`} style={{ fontSize: '.85rem' }}>{p}</span>
              <span style={{ fontWeight: 700, fontSize: '.95rem' }}>
                {p === 'ISC1' ? 'In Service Course 1' : p === 'OJC' ? 'On The Job Course' : 'In Service Course 2'}
              </span>
              <span style={{ marginLeft: 'auto', fontSize: '.8rem', fontWeight: 600, color: 'var(--text)' }}>{phaseTasks.length} tugas</span>
            </div>

            {taskTypes.map(type => {
              const typeTasks = tasksByType[type];
              if (!typeTasks.length) return null;

              return (
                <div key={type} style={{ marginBottom: '1.25rem' }}>
                  <div style={{
                    padding: '.5rem .75rem',
                    marginBottom: '.75rem',
                    borderLeft: '3px solid var(--primary)',
                    fontSize: '.85rem',
                    fontWeight: 600,
                    color: 'var(--text)'
                  }}>
                    {type === 'PRETEST' && '✓ Pre-Test'}
                    {type === 'POSTTEST' && '✓ Post-Test'}
                    {type === 'UPLOAD' && '✓ Tugas Upload'}
                    <span style={{ color: 'var(--muted)', marginLeft: '.5rem', fontWeight: 500 }}>({typeTasks.length})</span>
                  </div>

                  {typeTasks.map(t => {
                    const timing = isTestOpen(t);
                    const isMCQ = t.task_type === 'PRETEST' || t.task_type === 'POSTTEST';
                    const sub = getSubmission(t.id);
                    const submitted = !!sub;
                    const remedialOpen = sub?.status === 'remedial_open' && sub?.remedial_enabled;
                    const nsMissing = (t.phase === 'OJC' || t.phase === 'ISC2') && !t.narasumber_name;

                    let buttonState = { open: timing.open && !submitted && !nsMissing, label: 'Kerjakan' };
                    if (remedialOpen && t.task_type === 'POSTTEST') buttonState = { open: true, label: 'Kerjakan Remedial' };
                    else if (remedialOpen && t.task_type === 'UPLOAD') buttonState = { open: true, label: 'Upload Remedial', submissionId: sub.id };
                    else if (submitted) buttonState = { open: false, label: sub?.status?.startsWith('remedial_') ? 'Remedial Ditutup' : 'Sudah Dikumpulkan' };
                    else if (nsMissing) buttonState = { open: false, label: 'Narasumber belum ditetapkan' };
                    else if (!timing.open) buttonState = { open: false, label: timing.label };

                    return (
                      <div key={t.id} style={{
                        background: 'var(--surface)',
                        border: `1px solid ${nsMissing ? '#fecaca' : 'var(--border)'}`,
                        borderRadius: 'var(--radius)',
                        padding: '1rem',
                        marginBottom: '.75rem',
                        opacity: submitted ? 0.7 : 1
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginBottom: '.5rem' }}>
                              <span className={`badge badge-${t.task_type}`}>{t.task_type}</span>
                              <span style={{ fontWeight: 600, textDecoration: submitted ? 'line-through' : 'none' }}>{t.title}</span>
                              {submitted && <span style={{ fontSize: '.7rem', background: '#d1fae5', color: '#065f46', padding: '.2rem .4rem', borderRadius: '12px', fontWeight: 600 }}>✓ Selesai</span>}
                            </div>

                            {(t.phase === 'OJC' || t.phase === 'ISC2') && (
                              <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                gap: '.45rem',
                                marginBottom: '.45rem',
                                width: 'fit-content',
                                maxWidth: '100%'
                              }}>
                                <div style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '.4rem',
                                  padding: '.35rem .6rem',
                                  borderRadius: 10,
                                  background: nsMissing ? '#fef2f2' : '#eff6ff',
                                  border: `1px solid ${nsMissing ? '#fecaca' : '#bfdbfe'}`,
                                  fontSize: '.78rem',
                                  lineHeight: 1.35,
                                  maxWidth: '100%'
                                }}>
                                  <span style={{ fontWeight: 600, color: nsMissing ? '#b91c1c' : '#1d4ed8', whiteSpace: 'nowrap' }}>
                                    👤 Narasumber
                                  </span>
                                  <span style={{ color: nsMissing ? '#991b1b' : '#1e3a8a', wordBreak: 'break-word' }}>
                                    {t.narasumber_name || 'Belum ditetapkan'}
                                  </span>
                                </div>

                                {t.task_type === 'UPLOAD' && (t.upload_open || t.upload_close) && (
                                  <div style={{
                                    display: 'inline-block',
                                    width: 'fit-content',
                                    maxWidth: '100%',
                                    padding: '.38rem .55rem',
                                    borderRadius: 10,
                                    background: '#f8fafc',
                                    border: '1px solid #e5e7eb',
                                    fontSize: '.78rem',
                                    lineHeight: 1.35
                                  }}>
                                    <div style={{ fontWeight: 600, marginBottom: '.15rem' }}>Informasi Waktu {t.phase}</div>
                                    <div>🕐 Dibuka: {formatScheduleDate(t.upload_open)}</div>
                                    <div>🔒 Ditutup: {formatScheduleDate(t.upload_close)}</div>
                                  </div>
                                )}
                              </div>
                            )}

                            {isMCQ && (
                              <div style={{
                                display: 'inline-block',
                                width: 'fit-content',
                                maxWidth: '100%',
                                marginBottom: '.45rem',
                                padding: '.38rem .55rem',
                                borderRadius: 10,
                                background: '#f8fafc',
                                border: '1px solid #e5e7eb',
                                fontSize: '.78rem',
                                lineHeight: 1.35
                              }}>
                                <div style={{ fontWeight: 600, marginBottom: '.15rem' }}>Informasi Waktu ISC1</div>
                                <div>🕐 Dibuka: {formatScheduleDate(t.task_type === 'PRETEST' ? t.pretest_open : t.posttest_open)}</div>
                                <div>🔒 Ditutup: {formatScheduleDate(t.task_type === 'PRETEST' ? t.pretest_close : t.posttest_close)}</div>
                              </div>
                            )}

                            {isMCQ && !submitted && (
                              <div style={{
                                display: 'inline-flex', alignItems: 'center', gap: '.4rem',
                                padding: '.3rem .6rem', borderRadius: 20,
                                background: timing.open ? '#d1fae5' : '#fee2e2',
                                fontSize: '.78rem'
                              }}>
                                <span>{timing.open ? '🟢' : '🔴'}</span>
                                <span style={{ color: timing.open ? '#065f46' : '#991b1b', fontWeight: 500 }}>{timing.label}</span>
                              </div>
                            )}

                            {!submitted && nsMissing && (
                              <div style={{ marginTop: '.35rem', fontSize: '.74rem', color: '#b91c1c', fontWeight: 600 }}>
                                Tugas dikunci sampai admin menetapkan narasumber.
                              </div>
                            )}

                            {t.description && <p style={{ fontSize: '.82rem', color: 'var(--muted)', marginTop: '.5rem' }}>{t.description}</p>}
                          </div>

                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{
                              background: buttonState.open ? 'var(--primary)' : submitted ? '#2a7d4f' : 'var(--muted)',
                              color: '#fff',
                              cursor: buttonState.open ? 'pointer' : 'not-allowed',
                              opacity: buttonState.open ? 1 : 0.6
                            }}
                            onClick={() => openTask(t, buttonState)}
                            disabled={!buttonState.open}
                            title={buttonState.open ? 'Kerjakan tugas' : buttonState.label}
                          >
                            {buttonState.label}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        );
      })}

      {startModal.open && createPortal(
        <div className="modal-overlay" onClick={closeStartModal}>
          <div className="modal admin-modal-medium" onClick={e => e.stopPropagation()} style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{
              padding: '1.35rem 1.35rem 1rem',
              background: 'linear-gradient(135deg, rgba(29,182,231,.18), rgba(120,229,255,.14) 45%, rgba(255,255,255,.88) 100%)',
              borderBottom: '1px solid rgba(123,190,225,.24)'
            }}>
              <div className="modal-hd" style={{ marginBottom: '.9rem' }}>
                <div>
                  <div style={{ fontSize: '.76rem', fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', color: '#0f6a91', marginBottom: '.3rem' }}>
                    Exam Launch
                  </div>
                  <span className="modal-title">Konfirmasi Mulai Ujian</span>
                  <div style={{ fontSize: '.84rem', color: 'var(--muted)', marginTop: '.2rem' }}>
                    Pastikan Anda siap karena ujian akan langsung dimulai setelah konfirmasi berhasil.
                  </div>
                </div>
                <button type="button" className="modal-close" onClick={closeStartModal}>×</button>
              </div>

              <div style={{
                borderRadius: 16,
                padding: '1rem',
                background: 'linear-gradient(145deg, rgba(255,255,255,.95), rgba(236,248,255,.92) 55%, rgba(224,241,252,.88) 100%)',
                border: '1px solid rgba(123,190,225,.3)',
                boxShadow: '0 10px 24px rgba(15,69,102,.08)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginBottom: '.55rem', flexWrap: 'wrap' }}>
                  <span className={`badge badge-${startModal.task?.phase || 'ISC1'}`}>{startModal.task?.phase}</span>
                  <span className={`badge badge-${startModal.task?.task_type || 'PRETEST'}`}>{startModal.task?.task_type}</span>
                  {startModal.buttonState?.label?.includes('Remedial') && <span className="badge badge-reviewed">REMEDIAL</span>}
                </div>
                <div style={{ fontWeight: 800, fontSize: '1.06rem', lineHeight: 1.35, marginBottom: '.35rem', color: '#123f5c' }}>
                  {startModal.task?.title}
                </div>
                <div style={{ fontSize: '.84rem', color: 'var(--muted)', lineHeight: 1.55 }}>
                  Satu langkah lagi untuk masuk ke sesi ujian. Pastikan koneksi stabil dan fokus Anda sudah siap.
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: '.65rem', marginTop: '.85rem' }}>
                  <div style={{ padding: '.7rem .8rem', borderRadius: 12, background: 'rgba(255,255,255,.78)', border: '1px solid rgba(123,190,225,.24)' }}>
                    <div style={{ fontSize: '.72rem', color: 'var(--muted)', marginBottom: '.18rem', textTransform: 'uppercase', letterSpacing: '.05em', fontWeight: 700 }}>Durasi</div>
                    <div style={{ fontWeight: 800, color: '#0f6a91' }}>30 Menit</div>
                  </div>
                  <div style={{ padding: '.7rem .8rem', borderRadius: 12, background: 'rgba(255,255,255,.78)', border: '1px solid rgba(123,190,225,.24)' }}>
                    <div style={{ fontSize: '.72rem', color: 'var(--muted)', marginBottom: '.18rem', textTransform: 'uppercase', letterSpacing: '.05em', fontWeight: 700 }}>Aksi</div>
                    <div style={{ fontWeight: 800, color: '#8a5a0c' }}>Butuh Submit</div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ padding: '1.1rem 1.35rem 1.35rem', display: 'grid', gap: '.9rem' }}>
              <div className="alert alert-warning" style={{ marginBottom: 0, borderRadius: 14 }}>
                <div style={{ fontWeight: 800, marginBottom: '.38rem' }}>Perhatian sebelum mulai</div>
                <div style={{ display: 'grid', gap: '.3rem', lineHeight: 1.5 }}>
                  <div>• Durasi ujian 30 menit (fixed).</div>
                  <div>• Setelah waktu habis, ujian otomatis terkunci dan jawaban yang sudah terisi akan disimpan.</div>
                  <div>• Submit manual tetap wajib mengisi semua soal.</div>
                </div>
              </div>

              {startModal.error && <div className="alert alert-error" style={{ marginBottom: 0, borderRadius: 14 }}>{startModal.error}</div>}

              <div style={{
                padding: '1rem',
                borderRadius: 14,
                background: 'linear-gradient(145deg, rgba(255,255,255,.94), rgba(240,249,255,.9))',
                border: '1px solid rgba(123,190,225,.24)'
              }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Ketik konfirmasi untuk mulai</label>
                  <input
                    className="form-input"
                    value={startModal.confirmText}
                    onChange={e => setStartModal(m => ({ ...m, confirmText: e.target.value, error: '' }))}
                    placeholder='Ketik "mulai"'
                    autoFocus
                    style={{ marginBottom: '.45rem' }}
                  />
                  <div style={{ fontSize: '.78rem', color: 'var(--muted)' }}>
                    Untuk keamanan, ketik <strong style={{ color: '#123f5c' }}>mulai</strong> sebelum masuk ke ujian.
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" onClick={confirmStartTask} style={{ paddingInline: '1.4rem', minWidth: 160, justifyContent: 'center' }}>
                  Mulai Ujian
                </button>
                <button type="button" className="btn btn-outline" onClick={closeStartModal}>
                  Kembali
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
