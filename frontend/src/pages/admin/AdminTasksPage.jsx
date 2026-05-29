import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { tasksAPI, periodAPI, classesAPI, questionBanksAPI, instrumentBanksAPI, schedulesAPI } from '../../services/api';

const PHASES = ['ISC1', 'OJC', 'ISC2'];

const COMPONENT_OPTIONS = {
  OJC: [
    { value: 'OJC_RPS_INSTRUMEN', label: 'Penyusunan RPS dan Instrumen Penilaian', weight: 30 },
    { value: 'OJC_VIDEO_PEMBELAJARAN_PRAKTIK', label: 'Video bahan/sumber pembelajaran & video praktik mengajar', weight: 30 },
    { value: 'OJC_ARTIKEL_ILMIAH', label: 'Penulisan Artikel Ilmiah', weight: 25 },
    { value: 'OJC_KONTEN_MODERASI', label: 'Konten moderasi beragama pada media sosial', weight: 15 }
  ],
  ISC2: [
    { value: 'ISC2_VIDEO_PRAKTIK', label: 'Video praktik mengajar', weight: 50 },
    { value: 'ISC2_ARTIKEL_SUBMITTED', label: 'Artikel ilmiah siap submitted pada jurnal', weight: 50 }
  ]
};

const mapBankTitleToComponent = (phase, title = '') => {
  const t = String(title || '').toLowerCase();
  if (phase === 'OJC') {
    if (t.includes('rps') || t.includes('instrumen')) return 'OJC_RPS_INSTRUMEN';
    if (t.includes('video') || t.includes('praktik mengajar')) return 'OJC_VIDEO_PEMBELAJARAN_PRAKTIK';
    if (t.includes('artikel')) return 'OJC_ARTIKEL_ILMIAH';
    if (t.includes('moderasi')) return 'OJC_KONTEN_MODERASI';
  }
  if (phase === 'ISC2') {
    if (t.includes('video')) return 'ISC2_VIDEO_PRAKTIK';
    if (t.includes('artikel')) return 'ISC2_ARTIKEL_SUBMITTED';
  }
  return '';
};

const getComponentLabel = (phase, component) => {
  const opt = (COMPONENT_OPTIONS[phase] || []).find(x => x.value === component);
  return opt ? `${opt.label} (${opt.weight}%)` : 'Belum terdeteksi';
};

const getPhaseWeightSummary = phase => (COMPONENT_OPTIONS[phase] || []).map(x => `${x.weight}% ${x.label}`).join(' · ');

const toDateTimeLocalValue = (date) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const detectAssessmentComponentFromBank = (phase, bank) => {
  if (!bank) return '';
  if (bank.assessment_component) return String(bank.assessment_component).trim().toUpperCase();
  return mapBankTitleToComponent(phase, bank.title);
};

const PHASE_INFO = {
  ISC1: { name: 'In Service Course 1', desc: 'Pretest & Posttest MCQ' },
  OJC: { name: 'On The Job Course', desc: 'Upload tugas dinilai narasumber' },
  ISC2: { name: 'In Service Course 2', desc: 'Upload tugas dinilai narasumber' }
};

const splitScheduleDateTime = (value) => {
  if (!value) return { date: '', time: '' };
  const normalized = String(value).trim().replace(' ', 'T');
  const [date = '', rawTime = ''] = normalized.split('T');
  return { date, time: rawTime.slice(0, 5) };
};

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [periods, setPeriods] = useState([]);
  const activePeriods = periods.filter(p => p.is_active);
  const hasActivePeriod = activePeriods.length > 0;
  const [classes, setClasses] = useState([]);
  const [questionBanks, setQuestionBanks] = useState([]);
  const [instrumentBanks, setInstrumentBanks] = useState([]);
  const [selectedQuestionBank, setSelectedQuestionBank] = useState('');
  const [selectedInstrumentBank, setSelectedInstrumentBank] = useState('');
  const [replaceSnapshotOnEdit, setReplaceSnapshotOnEdit] = useState(false);
  const [filter, setFilter] = useState({ period_id: '', phase: '', class_id: '', task_id: '', q: '' });
  const [modal, setModal] = useState(null);
  const [step, setStep] = useState(1);
  const [selPhase, setSelPhase] = useState('');
  const [form, setForm] = useState({
    period_id: '', class_id: '', title: '', description: '', phase: '',
    task_type: '', assessment_component: '', order_no: 1,
    pretest_open: '', pretest_close: '',
    posttest_open: '', posttest_close: '',
    upload_open: '', upload_close: ''
  });
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    const p = {};
    if (filter.period_id) p.period_id = filter.period_id;
    if (filter.phase) p.phase = filter.phase;
    tasksAPI.getAll(p).then(r => setTasks(r.data));
  };

  useEffect(() => { load(); }, [filter]);
  useEffect(() => { periodAPI.getAll().then(r => setPeriods(r.data)); }, []);
  useEffect(() => {
    if (filter.period_id) loadClasses(filter.period_id, filter.phase);
    else classesAPI.getAll(filter.phase ? { phase: filter.phase } : {}).then(r => setClasses(r.data || []));
  }, [filter.period_id, filter.phase]);

  const loadClasses = (pid, phase) => {
    if (!pid) return setClasses([]);
    classesAPI.getAll({ period_id: pid }).then(r => {
      const all = r.data || [];
      if (!phase) return setClasses(all);
      const filtered = all.filter(c => !c.phase || c.phase === phase);
      setClasses(filtered.length ? filtered : all);
    });
  };

  const syncTaskSchedule = async ({ taskId, data, classId }) => {
    if (!['OJC', 'ISC2'].includes(data.phase)) return;
    if (!data.upload_open || !data.upload_close || !classId) return;

    const openParts = splitScheduleDateTime(data.upload_open);
    const closeParts = splitScheduleDateTime(data.upload_close);
    if (!openParts.date || !openParts.time || !closeParts.time) return;

    const existing = await schedulesAPI.getAll({ period_id: data.period_id, phase: data.phase, class_id: classId });
    const rows = existing.data || [];
    const current = rows.find(row => Number(row.task_id) === Number(taskId) && Array.isArray(row.class_ids) && row.class_ids.includes(Number(classId)));

    const payload = {
      period_id: data.period_id,
      task_id: taskId,
      phase: data.phase,
      slot_date: openParts.date,
      start_time: `${openParts.time}:00`,
      end_time: `${closeParts.time}:00`,
      module_title: data.title,
      class_ids: [Number(classId)]
    };

    if (current) await schedulesAPI.update(current.id, payload);
    else await schedulesAPI.create(payload);
  };

  const openAdd = () => {
    setStep(1);
    setSelPhase('');
    setSelectedQuestionBank('');
    setSelectedInstrumentBank('');
    setReplaceSnapshotOnEdit(false);
    setForm({
      period_id: '', class_id: '', title: '', description: '', phase: '',
      task_type: '', assessment_component: '', order_no: 1,
      pretest_open: '', pretest_close: '', posttest_open: '', posttest_close: '',
      upload_open: '', upload_close: ''
    });
    setEditId(null);
    setModal('form');
    setMsg('');
  };

  const goStep2 = (phase) => {
    setSelPhase(phase);
    setSelectedQuestionBank('');
    setSelectedInstrumentBank('');
    setForm(f => ({
      ...f,
      phase,
      task_type: phase === 'ISC1' ? '' : 'UPLOAD',
      assessment_component: '',
      pretest_open: '',
      pretest_close: '',
      posttest_open: '',
      posttest_close: ''
    }));
    if (form.period_id) loadClasses(form.period_id, phase);
    if (phase === 'ISC1') questionBanksAPI.getAll({ status: 'published' }).then(r => setQuestionBanks(r.data || []));
    if (phase === 'OJC' || phase === 'ISC2') instrumentBanksAPI.getAll({ status: 'published', phase }).then(r => setInstrumentBanks(r.data || []));
    setStep(2);
  };

  const onPeriodChange = (e) => {
    const pid = e.target.value;
    setForm(f => ({ ...f, period_id: pid, class_id: '' }));
  };

  useEffect(() => {
    if (modal !== 'form' || step !== 2) return;
    if (!form.period_id) return setClasses([]);
    loadClasses(form.period_id, form.phase || selPhase);
  }, [modal, step, form.period_id, form.phase, selPhase]);

  useEffect(() => {
    if (modal !== 'form' || step !== 2) return;
    setForm(f => {
      if (!f.class_id) return f;
      const exists = classes.some(c => String(c.id) === String(f.class_id));
      return exists ? f : { ...f, class_id: '' };
    });
  }, [classes, modal, step]);

  const classOptions = (() => {
    const seen = new Set();
    return classes.filter(c => {
      const key = `${c.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  })();

  const phaseBadge = (p) => (p ? ` — ${p}` : '');
  const buildClassLabel = (c) => `${c.name}${phaseBadge(c.phase)}`;

  const openEdit = (t) => {
    setSelPhase(t.phase);
    setSelectedQuestionBank('');
    setSelectedInstrumentBank('');
    setReplaceSnapshotOnEdit(false);
    setForm({
      period_id: t.period_id,
      class_id: t.class_id || '',
      title: t.title,
      description: t.description || '',
      phase: t.phase,
      task_type: t.task_type,
      assessment_component: t.assessment_component || '',
      order_no: t.order_no || 1,
      pretest_open: t.pretest_open || '',
      pretest_close: t.pretest_close || '',
      posttest_open: t.posttest_open || '',
      posttest_close: t.posttest_close || '',
      upload_open: t.upload_open || '',
      upload_close: t.upload_close || ''
    });
    setEditId(t.id);
    setStep(2);
    setModal('form');
    setMsg('');
    loadClasses(t.period_id, t.phase);
    if (t.phase === 'ISC1') questionBanksAPI.getAll({ status: 'published' }).then(r => setQuestionBanks(r.data || []));
    if (t.phase === 'OJC' || t.phase === 'ISC2') instrumentBanksAPI.getAll({ status: 'published', phase: t.phase }).then(r => setInstrumentBanks(r.data || []));
  };

  const saveTask = async (e) => {
    e.preventDefault();
    setMsg('');
    const isOjcOrIsc2 = selPhase === 'OJC' || selPhase === 'ISC2';
    const isAllClasses = isOjcOrIsc2 && !editId && form.class_id === '__ALL__';

    if (isOjcOrIsc2 && !form.class_id) return setMsg('Pilih kelas atau opsi Semua Kelas untuk OJC/ISC2');
    if (selPhase === 'ISC1' && !['PRETEST', 'POSTTEST'].includes(form.task_type)) return setMsg('ISC1 hanya boleh PRETEST/POSTTEST');
    if (isOjcOrIsc2 && form.task_type !== 'UPLOAD') return setMsg('OJC/ISC2 hanya boleh UPLOAD');
    if (isOjcOrIsc2 && !selectedInstrumentBank && !editId) return setMsg('Pilih Bank Instrumen untuk menentukan komponen penilaian');
    if (editId && replaceSnapshotOnEdit && !selectedInstrumentBank) return setMsg('Pilih Bank Instrumen untuk mengganti snapshot saat edit');
    if (isOjcOrIsc2 && !form.assessment_component && (!editId || replaceSnapshotOnEdit)) return setMsg('Komponen penilaian dari Bank Instrumen belum terdeteksi');
    if (selPhase === 'ISC1' && form.assessment_component) return setMsg('ISC1 tidak menggunakan komponen penilaian');
    if (editId && form.class_id === '__ALL__') return setMsg('Mode edit tidak mendukung Semua Kelas');
    if (isAllClasses && !classOptions.length) return setMsg('Tidak ada kelas pada fase ini untuk dibuatkan tugas');
    if (isOjcOrIsc2 && (!form.upload_open || !form.upload_close)) return setMsg('Tanggal & Jam Buka/Tutup wajib diisi untuk membentuk jadwal sesi.');
    if (isOjcOrIsc2 && new Date(form.upload_open) >= new Date(form.upload_close)) return setMsg('Tanggal & Jam Tutup harus setelah Tanggal & Jam Buka.');

    try {
      const d = {
        ...form,
        period_id: parseInt(form.period_id),
        class_id: form.class_id || null,
        order_no: parseInt(form.order_no) || 1
      };

      if (editId) {
        await tasksAPI.update(editId, d);
        if (replaceSnapshotOnEdit && selectedInstrumentBank && isOjcOrIsc2 && form.task_type === 'UPLOAD') {
          await tasksAPI.cloneInstrumentBank(editId, selectedInstrumentBank);
        }
        if (isOjcOrIsc2 && form.task_type === 'UPLOAD' && d.class_id) {
          await syncTaskSchedule({ taskId: editId, data: d, classId: d.class_id });
        }
      } else if (isAllClasses) {
        for (const c of classOptions) {
          const r = await tasksAPI.create({ ...d, class_id: c.id });
          const newId = r.data.id;
          if (selectedInstrumentBank && isOjcOrIsc2 && form.task_type === 'UPLOAD') {
            await tasksAPI.cloneInstrumentBank(newId, selectedInstrumentBank);
          }
          if (isOjcOrIsc2 && form.task_type === 'UPLOAD') {
            await syncTaskSchedule({ taskId: newId, data: { ...d, class_id: c.id }, classId: c.id });
          }
        }
      } else {
        const r = await tasksAPI.create(d);
        const newId = r.data.id;
        if (selectedQuestionBank && form.phase === 'ISC1' && ['PRETEST', 'POSTTEST'].includes(form.task_type)) {
          await tasksAPI.cloneQuestionBank(newId, selectedQuestionBank);
          await tasksAPI.syncLegacy(newId);
        }
        if (selectedInstrumentBank && isOjcOrIsc2 && form.task_type === 'UPLOAD') {
          await tasksAPI.cloneInstrumentBank(newId, selectedInstrumentBank);
        }
        if (isOjcOrIsc2 && form.task_type === 'UPLOAD' && d.class_id) {
          await syncTaskSchedule({ taskId: newId, data: d, classId: d.class_id });
        }
      }

      setModal(null);
      load();
    } catch (e) {
      setMsg(e.response?.data?.message || 'Gagal menyimpan');
    }
  };

  const applyStartNowForAllClasses = () => {
    if (!(selPhase === 'OJC' || selPhase === 'ISC2')) return;
    const start = new Date();
    const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    setForm(f => ({
      ...f,
      class_id: editId ? f.class_id : '__ALL__',
      upload_open: toDateTimeLocalValue(start),
      upload_close: toDateTimeLocalValue(end)
    }));
  };

  const removeTask = async (id) => {
    if (!confirm('Hapus tugas ini?')) return;
    await tasksAPI.remove(id);
    load();
  };

  const formatDateTime = (dt) => {
    if (!dt) return '—';
    const d = new Date(dt);
    return d.toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  const visibleTasks = tasks.filter(t => {
    if (filter.class_id && String(t.class_id || '') !== String(filter.class_id)) return false;
    if (filter.task_id && String(t.id) !== String(filter.task_id)) return false;
    if (filter.q) {
      const q = filter.q.toLowerCase();
      const haystack = `${t.title || ''} ${t.description || ''} ${t.class_name || ''} ${t.period_label || ''}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const taskFilterOptions = tasks.filter(t => !filter.class_id || String(t.class_id || '') === String(filter.class_id));

  const tasksByPhase = PHASES.reduce((acc, phase) => {
    acc[phase] = visibleTasks.filter(t => t.phase === phase);
    return acc;
  }, {});

  const TaskCard = ({ task }) => {
    const isPretest = task.task_type === 'PRETEST';
    const isPosttest = task.task_type === 'POSTTEST';
    const isUpload = task.task_type === 'UPLOAD';

    return (
      <div className="admin-task-card">
        <div className="admin-task-card-head">
          <div>
            <div className="admin-task-card-title">{task.title}</div>
            <div className="admin-task-card-meta">
              <span className={`badge badge-${task.task_type}`}>{task.task_type}</span>
              {task.class_name && <span className="admin-meta-sub">{task.class_name}</span>}
              <span className="admin-meta-sub">{task.period_label}</span>
            </div>
          </div>
          <div className="admin-action-group-tight">
            <button className="btn btn-outline btn-sm" onClick={() => openEdit(task)}>Edit</button>
            <button className="btn btn-danger btn-sm" onClick={() => removeTask(task.id)}>Hapus</button>
          </div>
        </div>

        {(isPretest || isPosttest) && (
          <div className="admin-task-timing">
            {isPretest && (
              <>
                <div>
                  <div className="admin-task-time-label">🕐 Pretest Dibuka</div>
                  <div className="admin-task-time-val">{formatDateTime(task.pretest_open)}</div>
                </div>
                <div>
                  <div className="admin-task-time-label">🔒 Pretest Ditutup</div>
                  <div className="admin-task-time-val">{formatDateTime(task.pretest_close)}</div>
                </div>
              </>
            )}
            {isPosttest && (
              <>
                <div>
                  <div className="admin-task-time-label">🕐 Posttest Dibuka</div>
                  <div className="admin-task-time-val">{formatDateTime(task.posttest_open)}</div>
                </div>
                <div>
                  <div className="admin-task-time-label">🔒 Posttest Ditutup</div>
                  <div className="admin-task-time-val">{formatDateTime(task.posttest_close)}</div>
                </div>
              </>
            )}
          </div>
        )}

        {isUpload && (task.upload_open || task.upload_close) && (
          <div className="admin-task-timing">
            <div>
              <div className="admin-task-time-label">🕐 Pengumpulan Dibuka</div>
              <div className="admin-task-time-val">{formatDateTime(task.upload_open) || 'Selalu terbuka'}</div>
            </div>
            <div>
              <div className="admin-task-time-label">🔒 Pengumpulan Ditutup</div>
              <div className="admin-task-time-val">{formatDateTime(task.upload_close) || 'Selalu terbuka'}</div>
            </div>
          </div>
        )}

        {task.description && <div className="admin-task-desc">{task.description}</div>}
      </div>
    );
  };

  return (
    <div>
      <div className="ph">
        <div>
          <h1>Manajemen Tugas & Soal</h1>
          <p>Kelola tugas, soal MCQ, dan instrumen per fase</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd} disabled={!hasActivePeriod}>+ Tambah Tugas</button>
      </div>
      {!hasActivePeriod && <div className="alert alert-info" style={{marginBottom:'1rem'}}>Aktifkan periode di Manajemen Periode terlebih dahulu untuk menambah tugas.</div>}

      <div className="admin-filter-row admin-filter-row-spaced">
        <select className="form-select admin-filter-select" value={filter.period_id} onChange={e => setFilter(f => ({ ...f, period_id: e.target.value, class_id: '', task_id: '' }))}>
          <option value="">Semua Periode</option>
          {periods.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <select className="form-select admin-filter-select" value={filter.class_id} onChange={e => setFilter(f => ({ ...f, class_id: e.target.value, task_id: '' }))}>
          <option value="">Semua Kelas</option>
          {classOptions.map(c => <option key={c.id} value={c.id}>{buildClassLabel(c)}</option>)}
        </select>
        <select className="form-select admin-filter-select admin-task-filter-select-wide" value={filter.task_id} onChange={e => setFilter(f => ({ ...f, task_id: e.target.value }))}>
          <option value="">Semua Tugas</option>
          {taskFilterOptions.map(t => <option key={t.id} value={t.id}>[{t.phase}] {t.title}{t.class_name ? ` — ${t.class_name}` : ''}</option>)}
        </select>
        <input className="form-input admin-task-search" value={filter.q} onChange={e => setFilter(f => ({ ...f, q: e.target.value }))} placeholder="Cari tugas, kelas, deskripsi..." />
        <div className="admin-action-group">
          <button className={`btn btn-sm ${filter.phase === '' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(f => ({ ...f, phase: '', class_id: '', task_id: '' }))}>
            Semua
          </button>
          {PHASES.map(p => (
            <button key={p} className={`btn btn-sm ${filter.phase === p ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(f => ({ ...f, phase: p, class_id: '', task_id: '' }))}>
              {p}
            </button>
          ))}
        </div>
        {(filter.period_id || filter.phase || filter.class_id || filter.task_id || filter.q) && (
          <button className="btn btn-ghost btn-sm" onClick={() => setFilter({ period_id: '', phase: '', class_id: '', task_id: '', q: '' })}>Reset</button>
        )}
      </div>

      {PHASES.map(phase => {
        const phaseTasks = tasksByPhase[phase];
        const hasActiveNarrowFilter = filter.class_id || filter.task_id || filter.q;
        const showPhase = filter.phase === '' || filter.phase === phase;
        if (!showPhase || (hasActiveNarrowFilter && phaseTasks.length === 0)) return null;

        return (
          <div key={phase} className="admin-phase-section">
            <div className="admin-phase-head">
              <div className="admin-phase-title-wrap">
                <span className={`badge badge-${phase}`}>{phase}</span>
                <div>
                  <div className="admin-phase-title">{PHASE_INFO[phase].name}</div>
                  <div className="admin-phase-desc">{PHASE_INFO[phase].desc}</div>
                </div>
              </div>
              <span className="admin-phase-count">{phaseTasks.length} tugas</span>
            </div>

            {phaseTasks.length === 0 ? (
              <div className="card">
                <div className="empty">
                  <div className="empty-icon">📋</div>
                  <p>Belum ada tugas untuk fase {phase}</p>
                </div>
              </div>
            ) : (
              phaseTasks.map(task => <TaskCard key={task.id} task={task} />)
            )}
          </div>
        );
      })}

      {modal === 'form' && createPortal(
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal admin-modal-full" onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <span className="modal-title">{editId ? 'Edit Tugas' : 'Tambah Tugas Baru'}</span>
              <button className="modal-close" onClick={() => setModal(null)}>×</button>
            </div>

            {step === 1 && !editId && (
              <div>
                <p className="admin-step-note">Pilih fase untuk tugas yang akan dibuat:</p>
                <div className="admin-step-list">
                  {PHASES.map(p => (
                    <button key={p} onClick={() => goStep2(p)} className="admin-phase-select-btn">
                      <div className="admin-phase-select-head">
                        <span className={`badge badge-${p}`}>{p}</span>
                        <strong>{PHASE_INFO[p].name}</strong>
                      </div>
                      <p className="admin-phase-select-desc">{PHASE_INFO[p].desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                {!editId && (
                  <div className="admin-step-summary">
                    <button className="btn btn-ghost btn-sm" onClick={() => setStep(1)}>← Kembali</button>
                    <span className={`badge badge-${selPhase}`}>{selPhase}</span>
                    <span className="admin-step-summary-text">
                      {selPhase === 'ISC1' ? 'Pretest / Posttest MCQ' : selPhase === 'OJC' ? 'On The Job Course' : 'In Service Course 2'}
                    </span>
                  </div>
                )}

                {msg && <div className="alert alert-error">{msg}</div>}

                <form onSubmit={saveTask} className={selPhase === 'OJC' || selPhase === 'ISC2' ? 'admin-task-side-form' : ''}>
                  {selPhase === 'ISC1' && (
                    <>
                      <div className="alert alert-info admin-info-alert-sm">
                        💡 Pertanyaan ISC1 dikelola dari <strong>Bank Soal</strong>. Tambah/ubah pertanyaan langsung di menu Bank Soal.
                      </div>

                      <div className="form-group">
                        <label className="form-label">Pakai dari Bank Soal (opsional)</label>
                        <select
                          className="form-select"
                          value={selectedQuestionBank}
                          onChange={e => {
                            const v = e.target.value;
                            setSelectedQuestionBank(v);
                            const b = questionBanks.find(x => String(x.id) === String(v));
                            if (b) setForm(f => ({ ...f, title: b.title }));
                          }}
                        >
                          <option value="">— Manual —</option>
                          {questionBanks.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}
                        </select>
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Jenis Test</label>
                          <select
                            className="form-select"
                            value={form.task_type}
                            onChange={e => {
                              const tt = e.target.value;
                              setForm(f => ({
                                ...f,
                                task_type: tt,
                                class_id: f.class_id || '',
                                title: tt === 'PRETEST' ? 'Pretest ISC1' : tt === 'POSTTEST' ? 'Posttest ISC1' : f.title
                              }));
                            }}
                            required
                          >
                            <option value="">— Pilih —</option>
                            <option value="PRETEST">Pretest</option>
                            <option value="POSTTEST">Posttest</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Judul</label>
                          <input className="form-input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                        </div>
                      </div>

                      {form.task_type === 'PRETEST' && (
                        <div className="admin-time-block">
                          <div className="admin-time-block-title">⏱️ Jadwal Pretest</div>
                          <div className="form-row">
                            <div className="form-group">
                              <label className="form-label">Tanggal & Jam Buka</label>
                              <input className="form-input" type="datetime-local" value={form.pretest_open} onChange={e => setForm({ ...form, pretest_open: e.target.value })} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Tanggal & Jam Tutup</label>
                              <input className="form-input" type="datetime-local" value={form.pretest_close} onChange={e => setForm({ ...form, pretest_close: e.target.value })} />
                            </div>
                          </div>
                          {form.pretest_open && form.pretest_close && (
                            <div className="admin-time-hint-ok">
                              ✓ Durasi: {Math.round((new Date(form.pretest_close) - new Date(form.pretest_open)) / 60000)} menit
                            </div>
                          )}
                        </div>
                      )}

                      {form.task_type === 'POSTTEST' && (
                        <div className="admin-time-block">
                          <div className="admin-time-block-title">⏱️ Jadwal Posttest</div>
                          <div className="form-row">
                            <div className="form-group">
                              <label className="form-label">Tanggal & Jam Buka</label>
                              <input className="form-input" type="datetime-local" value={form.posttest_open} onChange={e => setForm({ ...form, posttest_open: e.target.value })} />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Tanggal & Jam Tutup</label>
                              <input className="form-input" type="datetime-local" value={form.posttest_close} onChange={e => setForm({ ...form, posttest_close: e.target.value })} />
                            </div>
                          </div>
                          {form.posttest_open && form.posttest_close && (
                            <div className="admin-time-hint-ok">
                              ✓ Durasi: {Math.round((new Date(form.posttest_close) - new Date(form.posttest_open)) / 60000)} menit
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}

                  {(selPhase === 'OJC' || selPhase === 'ISC2') && (
                    <>
                      <div className="alert alert-info admin-info-alert-sm admin-task-side-span-2">
                        💡 Komponen penilaian diambil otomatis dari <strong>Bank Instrumen</strong>.
                        <div style={{ marginTop: '.35rem', fontSize: '.78rem' }}>
                          Bobot fase {selPhase}: {getPhaseWeightSummary(selPhase)}
                        </div>
                      </div>

                      {!editId && (
                        <div className="admin-task-quick-actions admin-task-side-span-2">
                          <button type="button" className="btn btn-outline btn-sm" onClick={applyStartNowForAllClasses}>
                            ⚡ Mulai sekarang untuk semua kelas
                          </button>
                          <span className="admin-time-hint-muted">
                            Mengisi otomatis: Kelas = Semua Kelas, Buka = sekarang, Tutup = +7 hari.
                          </span>
                        </div>
                      )}

                      <div className="form-group">
                        <label className="form-label">Pilih Bank Instrumen</label>
                        <select
                          className="form-select"
                          value={selectedInstrumentBank}
                          onChange={e => {
                            const v = e.target.value;
                            setSelectedInstrumentBank(v);
                            const b = instrumentBanks.find(x => String(x.id) === String(v));
                            if (!b) {
                              setForm(f => editId && !replaceSnapshotOnEdit ? f : { ...f, assessment_component: '' });
                              return;
                            }
                            const component = detectAssessmentComponentFromBank(selPhase, b);
                            setForm(f => {
                              if (editId && !replaceSnapshotOnEdit) return f;
                              return { ...f, title: b.title, assessment_component: component };
                            });
                          }}
                          required={!editId || replaceSnapshotOnEdit}
                          disabled={editId && !replaceSnapshotOnEdit}
                        >
                          <option value="">— Pilih bank instrumen —</option>
                          {instrumentBanks.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}
                        </select>
                      </div>

                      {editId && (
                        <div className="form-group admin-task-side-span-2">
                          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                            <input
                              type="checkbox"
                              checked={replaceSnapshotOnEdit}
                              onChange={e => {
                                const checked = e.target.checked;
                                setReplaceSnapshotOnEdit(checked);
                                if (!checked) {
                                  setSelectedInstrumentBank('');
                                }
                              }}
                            />
                            Ganti snapshot dari Bank Instrumen saat simpan
                          </label>
                          <div className="admin-time-hint-muted" style={{ marginTop: '.35rem' }}>
                            Default edit akan mempertahankan riwayat instrumen lama. Aktifkan opsi ini hanya jika ingin menimpa snapshot dengan bank instrumen baru.
                          </div>
                        </div>
                      )}

                      <div className="form-group">
                        <label className="form-label">Komponen Penilaian {editId && !replaceSnapshotOnEdit ? '(dipertahankan)' : '(otomatis)'}</label>
                        <div className="form-input" style={{ background: 'var(--bg)' }}>
                          {form.assessment_component ? getComponentLabel(selPhase, form.assessment_component) : 'Belum terdeteksi'}
                        </div>
                        {!form.assessment_component && (
                          <div className="admin-time-hint-muted" style={{ marginTop: '.35rem' }}>
                            💡 Pilih bank instrumen yang judulnya mengandung komponen.
                          </div>
                        )}
                        {editId && !replaceSnapshotOnEdit && (
                          <div className="admin-time-hint-muted" style={{ marginTop: '.35rem' }}>
                            Snapshot lama tetap dipakai sampai Anda mengaktifkan opsi penggantian snapshot.
                          </div>
                        )}
                      </div>

                      <div className="form-group admin-task-side-span-2">
                        <label className="form-label">Judul Tugas</label>
                        <input className="form-input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Tanggal & Jam Mulai Sesi / Buka Pengumpulan</label>
                        <input className="form-input" type="datetime-local" value={form.upload_open} onChange={e => setForm({ ...form, upload_open: e.target.value })} />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Tanggal & Jam Selesai Sesi / Tutup Pengumpulan</label>
                        <input className="form-input" type="datetime-local" value={form.upload_close} onChange={e => setForm({ ...form, upload_close: e.target.value })} />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Periode</label>
                        <select className="form-select" value={form.period_id} onChange={onPeriodChange} required>
                          <option value="">— Pilih —</option>
                          {activePeriods.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Kelas *</label>
                        <select className="form-select" value={form.class_id} onChange={e => setForm({ ...form, class_id: e.target.value })} required>
                          <option value="">— Pilih Kelas —</option>
                          {!editId && <option value="__ALL__">— Semua Kelas ({selPhase}) —</option>}
                          {classOptions.map(c => <option key={c.id} value={c.id}>{buildClassLabel(c)}</option>)}
                        </select>
                        {!editId && form.class_id === '__ALL__' && (
                          <div className="admin-time-hint-muted" style={{ marginTop: '.35rem' }}>
                            💡 Sistem akan membuat tugas ke semua kelas fase {selPhase}.
                          </div>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Urutan</label>
                        <input className="form-input" type="number" min={1} value={form.order_no} onChange={e => setForm({ ...form, order_no: e.target.value })} />
                      </div>

                      <div className="form-group admin-task-side-span-2">
                        <label className="form-label">Deskripsi (opsional)</label>
                        <textarea className="form-textarea admin-task-side-desc" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                      </div>
                    </>
                  )}

                  {selPhase === 'ISC1' && (
                    <>
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Periode</label>
                          <select className="form-select" value={form.period_id} onChange={onPeriodChange} required>
                            <option value="">— Pilih —</option>
                            {activePeriods.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Kelas (opsional)</label>
                          <select className="form-select" value={form.class_id} onChange={e => setForm({ ...form, class_id: e.target.value })}>
                            <option value="">— Semua Kelas —</option>
                            {classOptions.map(c => <option key={c.id} value={c.id}>{buildClassLabel(c)}</option>)}
                          </select>
                        </div>
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Deskripsi (opsional)</label>
                          <textarea className="form-textarea" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Urutan</label>
                          <input className="form-input" type="number" min={1} value={form.order_no} onChange={e => setForm({ ...form, order_no: e.target.value })} />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="admin-form-actions">
                    <button className="btn btn-primary" type="submit">💾 Simpan Tugas</button>
                    <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Batal</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
