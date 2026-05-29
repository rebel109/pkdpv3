import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { submissionsAPI, gradesAPI, revisionsAPI, instrumentAPI, buildFileUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

function ytId(url) { const m = url?.match(/(?:youtu\.be\/|watch\?v=|embed\/)([^#&?]*)/); return m?.[1]; }
function formatUploadTime(dt) { return dt ? new Date(dt).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'; }

// ===== Komponen Upload Ulang Revisi =====
function UploadReupload({ subId, onSuccess }) {
  const [file, setFile] = useState(null);
  const [link, setLink] = useState('');
  const [mode, setMode] = useState('file');
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleFileChange = (e) => {
    const input = e.target;
    const selected = input.files?.[0] || null;
    if (selected && selected.size > 2 * 1024 * 1024) {
      input.value = '';
      setFile(null);
      setMsg('File terlalu besar. Maks 2MB');
      alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
      return;
    }
    setFile(selected);
  };

  const submit = async () => {
    setUploading(true); setMsg('');
    try {
      const fd = new FormData();
      fd.append('task_id', subId); // submissionController.create uses task_id but for reupload we pass submission id
      if (mode === 'file' && file) fd.append('file', file);
      else if (mode === 'link' && link) fd.append('link_url', link);
      else { setMsg('Pilih file atau masukkan link'); setUploading(false); return; }
      await submissionsAPI.reupload(subId, fd);
      setMsg('✅ File berhasil diupload ulang!');
      setTimeout(onSuccess, 1000);
    } catch (e) { setMsg('❌ ' + (e.response?.data?.message || 'Gagal upload')); }
    finally { setUploading(false); }
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '.5rem', marginBottom: '.75rem' }}>
        <button className={`btn btn-sm ${mode === 'file' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('file')}>📄 File PDF</button>
        <button className={`btn btn-sm ${mode === 'link' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('link')}>🔗 Link</button>
      </div>
      {mode === 'file' ? (
        <div className="form-group">
          <input type="file" accept="application/pdf" className="form-input" onChange={handleFileChange} />
          <p style={{ fontSize: '.72rem', color: 'var(--muted)', marginTop: '.3rem' }}>Maksimal 2MB</p>
          {file && <p style={{ fontSize: '.8rem', color: 'var(--success)', marginTop: '.3rem' }}>✓ {file.name}</p>}
        </div>
      ) : (
        <div className="form-group">
          <input className="form-input" type="url" placeholder="https://drive.google.com/..." value={link} onChange={e => setLink(e.target.value)} />
        </div>
      )}
      <button className="btn btn-warning btn-sm" onClick={submit} disabled={uploading}>
        {uploading ? 'Mengupload...' : '🔄 Upload Ulang'}
      </button>
      {msg && <span style={{ marginLeft: '.75rem', fontSize: '.82rem' }}>{msg}</span>}
    </div>
  );
}

// ===== Komponen Chat Revisi =====
function RevisionChat({ threads, onSend, userRole, placeholder, disabled }) {
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [threads]);
  useEffect(() => {
    if (disabled) {
      setMsg('');
      setSending(false);
    }
  }, [disabled]);

  const send = async () => {
    if (disabled || !msg.trim()) return;
    setSending(true);
    await onSend(msg.trim());
    setMsg('');
    setSending(false);
  };

  const handleKey = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <div>
      <div style={{ minHeight: 120, maxHeight: 360, overflowY: 'auto', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '.6rem' }}>
        {threads.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '2rem', fontSize: '.875rem' }}>
            Belum ada pesan. Mulai percakapan di sini.
          </div>
        )}
        {threads.map((t, i) => {
          const isMe = t.sender_role === userRole;
          const isNS = t.sender_role === 'NARASUMBER' || t.sender_role === 'ADMIN';
          return (
            <div key={t.id || i} style={{
              display: 'flex',
              flexDirection: isMe ? 'row-reverse' : 'row',
              alignItems: 'flex-end',
              gap: '.5rem',
            }}>
              <div style={{
                width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                background: isNS ? 'var(--primary)' : 'var(--accent)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '.7rem', fontWeight: 700, color: '#fff',
              }}>
                {t.sender_name?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}
              </div>
              <div style={{ maxWidth: '72%' }}>
                <div style={{
                  fontSize: '.7rem', color: 'var(--muted)', marginBottom: '.2rem',
                  textAlign: isMe ? 'right' : 'left',
                }}>
                  {t.sender_name} · {t.sender_role}
                </div>
                <div style={{
                  padding: '.6rem .9rem',
                  borderRadius: isMe ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                  background: isMe ? 'var(--primary)' : '#f3f4f6',
                  color: isMe ? '#fff' : 'var(--text)',
                  fontSize: '.875rem',
                  lineHeight: 1.6,
                  wordBreak: 'break-word',
                }}>
                  {t.message}
                </div>
                <div style={{ fontSize: '.68rem', color: 'var(--muted)', marginTop: '.2rem', textAlign: isMe ? 'right' : 'left' }}>
                  {new Date(t.created_at).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div style={{ display: 'flex', gap: '.5rem', alignItems: 'flex-end' }}>
        <textarea
          className="form-textarea"
          style={{ flex: 1, minHeight: 60, resize: 'none', opacity: disabled ? 0.75 : 1 }}
          placeholder={placeholder}
          value={msg}
          onChange={e => setMsg(e.target.value)}
          onKeyDown={handleKey}
          disabled={disabled}
        />
        <button className="btn btn-primary" onClick={send} disabled={disabled || sending || !msg.trim()}
          style={{ alignSelf: 'flex-end', padding: '.6rem 1rem' }}>
          {sending ? '...' : '➤ Kirim'}
        </button>
      </div>
      <p style={{ fontSize: '.72rem', color: 'var(--muted)', marginTop: '.3rem' }}>Enter untuk kirim · Shift+Enter untuk baris baru</p>
    </div>
  );
}

// ===== Komponen Form Penilaian Instrumen =====
function GradingForm({ instrument, existingScores, existingNotes, onSave, isLocked, isApproved, onApprove, requireNotes }) {
  const [scores, setScores] = useState(existingScores || {});
  const [notes, setNotes] = useState(existingNotes || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (instrument?.aspects) {
      const defaults = {};
      instrument.aspects.forEach(a => { defaults[a.id] = existingScores?.[a.id] ?? null; });
      setScores(defaults);
    }
  }, [instrument]);

  const total = Object.values(scores).reduce((s, v) => s + (parseInt(v) || 0), 0);
  const maxScore = instrument?.max_score || 90;
  const maxAspectScore = (instrument?.aspects?.length || 0) * 3;
  const final = maxAspectScore > 0 ? Math.round((total / maxAspectScore) * 100) : 0;
  const allFilled = instrument?.aspects?.every(a => scores[a.id]);

  const save = async () => {
    if (isApproved) {
      alert('⚠️ Nilai sudah disetujui dan tidak bisa diubah. Hubungi Admin jika perlu membuka kunci.');
      return;
    }

    if (requireNotes && !notes.trim()) {
      setMsg('❌ Catatan nilai wajib diisi untuk OJC/ISC2');
      return;
    }

    const confirmed = confirm('⚠️ PERHATIAN:\n\nApakah Anda yakin sudah mengisi nilai dengan benar?\n\nSetelah disimpan, nilai TIDAK BISA diubah lagi kecuali oleh Admin.\n\nPastikan:\n• Semua aspek sudah dinilai\n• Skor sudah sesuai');
    if (!confirmed) return;

    setSaving(true); setMsg('');
    try {
      const asp = Object.entries(scores).map(([aid, score]) => ({
        aspect_id: parseInt(aid), score: parseInt(score)
      }));
      await onSave({ aspect_scores: asp, notes });
      setMsg('✅ Nilai berhasil disimpan');
      // Notify parent to change status to approved
      if (onApprove) onApprove();
    } catch (e) { setMsg('❌ ' + (e.message || 'Gagal menyimpan')); }
    finally { setSaving(false); }
  };

  return (
    <div>
      {isApproved && (
        <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
          🔒 Nilai sudah disetujui. Tidak bisa diubah. Hubungi Admin untuk membuka kunci jika diperlukan.
        </div>
      )}
      {isLocked && !isApproved && (
        <div className="alert alert-warning" style={{ marginBottom: '1rem' }}>
          🔒 Nilai sudah dikunci dan tidak bisa diubah. Hubungi Admin untuk membuka kunci jika diperlukan.
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', padding: '.75rem 1rem', background: 'var(--bg)', borderRadius: 'var(--radius)' }}>
        <div>
          <div style={{ fontWeight: 700 }}>📊 {instrument.title}</div>
          <div style={{ fontSize: '.78rem', color: 'var(--muted)' }}>{instrument.aspects?.length} aspek penilaian</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: final >= 70 ? 'var(--success)' : final >= 50 ? 'var(--warning)' : 'var(--danger)', lineHeight: 1 }}>
            {final}
          </div>
          <div style={{ fontSize: '.72rem', color: 'var(--muted)' }}>Nilai Akhir</div>
        </div>
      </div>

      {msg && <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

      <div className="tbl-wrap" style={{ marginBottom: '1rem' }}>
        <table>
          <thead>
            <tr>
              <th style={{ width: 40 }}>#</th>
              <th>Aspek Penilaian</th>
              <th style={{ width: 160 }}>Skor</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {instrument.aspects?.map(a => (
              <tr key={a.id}>
                <td style={{ color: 'var(--muted)', fontSize: '.8rem' }}>{a.order_no}</td>
                <td style={{ fontSize: '.85rem', lineHeight: 1.5 }}>{a.aspect_name}</td>
                <td>
                  <div style={{ display: 'flex', gap: '.3rem' }}>
                    {[1, 2, 3].map(v => (
                      <button key={v} type="button"
                        onClick={() => setScores(s => ({ ...s, [a.id]: v }))}
                        disabled={isLocked}
                        style={{
                          width: 38, height: 34, borderRadius: 6, cursor: isLocked ? 'not-allowed' : 'pointer',
                          fontWeight: 700, fontSize: '.9rem', transition: '.1s',
                          border: `1.5px solid ${scores[a.id] === v ? 'var(--primary)' : 'var(--border)'}`,
                          background: scores[a.id] === v ? 'var(--primary)' : 'transparent',
                          color: scores[a.id] === v ? '#fff' : 'var(--text)',
                          opacity: isLocked ? 0.6 : 1,
                        }}>
                        {v}
                      </button>
                    ))}
                  </div>
                </td>
                <td style={{ fontSize: '.75rem', color: scores[a.id] === 3 ? 'var(--success)' : scores[a.id] === 2 ? 'var(--warning)' : scores[a.id] === 1 ? 'var(--danger)' : 'var(--muted)' }}>
                  {scores[a.id] === 3 ? a.score_3 : scores[a.id] === 2 ? a.score_2 : scores[a.id] === 1 ? a.score_1 : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="form-group">
        <label className="form-label">Catatan Nilai {requireNotes ? '(wajib)' : '(opsional)'}</label>
        <textarea
          className="form-textarea"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder={requireNotes ? 'Wajib isi catatan penilaian untuk dosen...' : 'Catatan tambahan untuk dosen...'}
          disabled={isLocked}
        />
      </div>

      {requireNotes && !notes.trim() && !isLocked && (
        <p style={{ fontSize: '.8rem', color: 'var(--warning)', marginBottom: '.75rem' }}>
          ⚠ Catatan nilai wajib diisi untuk OJC/ISC2
        </p>
      )}

      {!allFilled && !isLocked && (
        <p style={{ fontSize: '.8rem', color: 'var(--warning)', marginBottom: '.75rem' }}>
          ⚠ Isi semua {instrument.aspects?.length} aspek sebelum menyimpan
        </p>
      )}

      {!isLocked && !isApproved && (
        <button className="btn btn-success btn-lg" onClick={save} disabled={saving || !allFilled}>
          {saving ? 'Menyimpan...' : '💾 Simpan & Setujui Nilai'}
        </button>
      )}
    </div>
  );
}

// ===== Halaman Utama =====
export default function SubmissionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('file'); // file | chat | penilaian
  const [instrument, setInstrument] = useState(null);
  const [showGrading, setShowGrading] = useState(false);
  const [locking, setLocking] = useState(false);
  const [mcqResult, setMcqResult] = useState(null);

  const load = async () => {
    try {
      const r = await submissionsAPI.getOne(id);
      setSub(r.data);
      // Jika sudah ada grade dengan instrumen, load instrumennya
      if (r.data.grade?.instrument_id) {
        const ri = await instrumentAPI.getOne(r.data.grade.instrument_id);
        setInstrument(ri.data);
      }
      if ((r.data.task_type === 'PRETEST' || r.data.task_type === 'POSTTEST') && (user.role === 'ADMIN' || user.role === 'DOSEN')) {
        const rm = await submissionsAPI.getMcqResult({ task_id: r.data.task_id, user_id: r.data.user_id });
        setMcqResult(rm.data);
        setActiveTab('mcq');
      } else {
        setMcqResult(null);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  // Auto-update status to 'reviewed' when narasumber opens the detail
  useEffect(() => {
    if (sub && (user.role === 'NARASUMBER') && sub.status === 'submitted') {
      changeStatus('reviewed');
    }
  }, [sub?.id, user?.role]);

  const sendChat = async (message) => {
    await revisionsAPI.create({ submission_id: parseInt(id), message });
    await load();
  };

  const saveGrade = async ({ aspect_scores, notes }) => {
    await gradesAPI.create({
      submission_id: parseInt(id),
      instrument_id: instrument?.id || null,
      aspect_scores,
      notes
    });
    await load();
  };

  const changeStatus = async s => {
    await submissionsAPI.updateStatus(id, s);
    await load();
    const isApprovedStatus = s === 'approved' || s === 'remedial_approved';
    if (isApprovedStatus && sub.grade?.id) {
      await gradesAPI.lock(sub.grade.id);
      await load();
    }
  };

  const openRemedial = async () => {
    if (!confirm('Buka akses remedial untuk pengumpulan ini?')) return;
    await submissionsAPI.openRemedial(id);
    await load();
  };

  const closeRemedial = async () => {
    if (!confirm('Tutup remedial? Peserta tidak bisa mengerjakan atau upload remedial lagi.')) return;
    await submissionsAPI.closeRemedial(id);
    await load();
  };

  const toggleLock = async () => {
    if (!sub.grade?.id) return;
    setLocking(true);
    try {
      if (sub.grade.is_locked) {
        await gradesAPI.unlock(sub.grade.id);
      } else {
        await gradesAPI.lock(sub.grade.id);
      }
      await load();
    } catch (e) { console.error(e); }
    finally { setLocking(false); }
  };

  const pickInstrument = async (insId) => {
    const r = await instrumentAPI.getOne(insId);
    setInstrument(r.data);
    setShowGrading(true);
  };

  if (loading) return <div className="spinner" />;
  if (!sub) return <div className="alert alert-error">Data tidak ditemukan</div>;

  const isNS = user.role === 'NARASUMBER';
  const isAdmin = user.role === 'ADMIN';
  const isDosen = user.role === 'DOSEN';
  const isOJCISC2 = sub.phase === 'OJC' || sub.phase === 'ISC2';
  const isMcqTask = sub.task_type === 'PRETEST' || sub.task_type === 'POSTTEST';
  const isRemedialStatus = ['remedial_open','remedial_submitted','remedial_reviewed','remedial_approved'].includes(sub.status);
  const isApprovedStatus = ['approved','remedial_approved'].includes(sub.status);
  const approvalTargetStatus = isRemedialStatus ? 'remedial_approved' : 'approved';
  const isFinalLocked = isApprovedStatus;
  const remedialAwaitingUpload = isOJCISC2 && sub.remedial_enabled && sub.status === 'remedial_open';
  const canGradeCurrentSubmission = !remedialAwaitingUpload;
  const canOpenRemedial = isAdmin && !sub.remedial_enabled && ((sub.phase === 'ISC1' && sub.task_type === 'POSTTEST' && (sub.initial_final_score ?? mcqResult?.score ?? 100) < 60) || isOJCISC2);
  const unreadRevision = sub.revision_threads?.some(t => t.sender_role !== user.role);
  const existingScores = sub.grade_aspects?.reduce((m, a) => { m[a.aspect_id] = a.score; return m; }, {});
  const isLocked = sub.grade?.is_locked && !isAdmin;
  const reviewerName = sub.narasumber_name || sub.grade?.narasumber_name || 'Belum ditetapkan';
  const canParticipantReupload = isDosen && (sub.status === 'revision' || (isRemedialStatus && sub.remedial_enabled));
  const canMarkRevision = isNS && !isFinalLocked && !isRemedialStatus;
  const profileSummaryItems = (isNS || isAdmin)
    ? [
        { label: 'Nama Peserta', value: sub.dosen_name || '—' },
        { label: 'Kelas', value: sub.class_name || '—' },
        { label: 'Materi', value: sub.task_title || '—' }
      ]
    : [
        { label: 'Narasumber', value: reviewerName },
        { label: 'Kelas', value: sub.class_name || '—' },
        { label: 'Materi', value: sub.task_title || '—' }
      ];

  const profileSummaryTitle = (isNS || isAdmin) ? 'Profil Peserta' : 'Informasi Penilai';
  const chatInputDisabled = false;
  const chatPlaceholder = isFinalLocked
    ? 'Submission sudah final. Pesan diskusi tetap boleh dipakai untuk komunikasi, tetapi tidak akan membuka revisi lagi.'
    : user.role === 'NARASUMBER' || user.role === 'ADMIN'
      ? 'Tulis catatan revisi atau komentar untuk dosen...'
      : 'Balas catatan dari narasumber atau tanyakan sesuatu...';
  const fileCardBorderColor = canParticipantReupload ? 'var(--warning)' : 'var(--border)';
  const fileCardBackground = canParticipantReupload ? 'var(--bg)' : '#f8fafc';
  const fileCardTitle = isRemedialStatus ? 'Upload File Remedial' : 'Upload Ulang File Revisi';
  const fileCardDescription = isRemedialStatus
    ? 'Remedial sudah dibuka oleh admin. Silakan upload perbaikan tugas Anda.'
    : 'Narasumber telah memberikan catatan revisi. Silakan perbaiki dan upload ulang file tugas Anda.';
  const fileLockedTitle = isFinalLocked ? 'Submission sudah final' : 'Upload ulang belum tersedia';
  const fileLockedDescription = isFinalLocked
    ? 'Nilai sudah final sehingga upload ulang bukti revisi tidak tersedia lagi.'
    : 'Upload ulang hanya tersedia saat status revisi atau remedial dibuka.';
  const canShowFileActionCard = isDosen;
  const showFinalLockNotice = isFinalLocked && (isNS || isAdmin);
  const finalLockNoticeText = sub.status === 'remedial_approved'
    ? 'Status remedial sudah final. Diskusi tetap tersedia, tetapi tidak bisa membuka remedial atau revisi lagi.'
    : 'Status submission sudah final. Diskusi tetap tersedia, tetapi tidak bisa membuka revisi lagi.';
  const markRevisionButtonLabel = sub.status === 'revision' ? '↩ Tandai Revisi' : '↩ Minta Revisi';
  const markRevisionButtonClass = sub.status === 'revision' ? 'btn-danger' : 'btn-outline';
  const showReviewerRevisionAction = isNS && !isFinalLocked;
  const showRevisionButton = canMarkRevision;
  const canShowChatHeaderNote = isFinalLocked || isRemedialStatus;
  const chatHeaderNote = isFinalLocked
    ? finalLockNoticeText
    : isRemedialStatus
      ? 'Submission sedang berada di jalur remedial. Gunakan diskusi untuk koordinasi tanpa mengubah status lewat tombol revisi.'
      : null;
  const participantRevisionAlert = isDosen && sub.revision_threads?.some(t => t.sender_role !== 'DOSEN');
  const reviewerResubmittedAlert = isNS && sub.status === 'submitted' && sub.revision_threads?.length > 0;
  const uploadedContentLabel = sub.file_path ? 'PDF Peserta' : sub.link_url ? 'Link Peserta' : 'Berkas Peserta';
  const profileSummaryAccent = (isNS || isAdmin) ? 'var(--primary)' : 'var(--accent)';
  const profileSummaryIntro = (isNS || isAdmin)
    ? 'Ringkasan peserta untuk membantu review file dan diskusi.'
    : 'Ringkasan penilai dan materi untuk membantu Anda memastikan submission ini.';
  const profileSummarySecondary = isDosen
    ? { label: 'Status', value: sub.status || '—' }
    : { label: 'Status', value: sub.status || '—' };
  const profileSummaryData = [...profileSummaryItems, profileSummarySecondary];
  const canShowPreviewActions = !!(sub.file_path || sub.link_url);
  const previewActionLabel = sub.file_path ? 'Unduh / Buka PDF Tugas' : 'Buka Link Tugas';
  const previewActionClass = sub.file_path ? 'btn btn-outline' : 'btn btn-info';
  const previewActionHref = sub.file_path ? buildFileUrl(sub.file_path) : sub.link_url;
  const canRenderYoutube = !!(sub.link_url && ytId(sub.link_url));
  const isExternalTaskLink = !!(sub.link_url && !canRenderYoutube);
  const previewActionHint = sub.file_path
    ? 'Dokumen PDF yang dikumpulkan peserta.'
    : 'Tautan tugas yang dikumpulkan peserta.';
  const previewActionUrlLabel = sub.link_url ? (()=>{
    try{
      return new URL(sub.link_url).hostname;
    }catch{
      return sub.link_url;
    }
  })() : '';
  const uploadEmptyLabel = sub.file_path || sub.link_url ? '—' : 'Tidak ada file atau link';
  const uploadedContentValue = sub.file_path ? 'PDF tugas peserta' : sub.link_url ? 'Link tugas peserta' : uploadEmptyLabel;
  const currentFileSectionTitle = canParticipantReupload ? fileCardTitle : fileLockedTitle;
  const currentFileSectionDescription = canParticipantReupload ? fileCardDescription : fileLockedDescription;

  const tabs = isMcqTask && (isAdmin || isDosen) ? [
    { key: 'mcq', label: 'Hasil Jawaban' }
  ] : [
    { key: 'file', label: '📄 File' },
    { key: 'chat', label: `💬 Revisi / Diskusi${sub.revision_threads?.length ? ` (${sub.revision_threads.length})` : ''}` },
    ...(isOJCISC2 && (isNS || isAdmin) ? [{ key: 'penilaian', label: '📊 Penilaian' }] : []),
    ...(sub.grade ? [{ key: 'nilai', label: '🎯 Nilai' }] : []),
  ];

  return (
    <div>
      {/* Header */}
      <div className="ph">
        <div>
          <h1>{sub.task_title}</h1>
          <p>
            <strong>{sub.dosen_name}</strong>
            {' '}<span className={`badge badge-${sub.phase}`}>{sub.phase}</span>
            {' '}<span className={`badge badge-${sub.task_type}`}>{sub.task_type}</span>
            {sub.class_name && <span style={{ color: 'var(--muted)' }}> · {sub.class_name}</span>}
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '.5rem' }}>
          <StatusBadge status={sub.status} />
          {(isNS || isAdmin) && (
            <div style={{ fontSize: '.8rem', color: 'var(--muted)' }}>
              {sub.status === 'submitted' ? 'Menunggu review...' : sub.status === 'reviewed' ? 'Sedang direview' : isApprovedStatus ? 'Sudah disetujui' : sub.status === 'revision' ? 'Menunggu revisi' : ''}
            </div>
          )}
        </div>
      </div>

      {(sub.remedial_enabled || canOpenRemedial || isRemedialStatus) && (
        <div className="card" style={{ marginBottom: '1.25rem', borderColor: sub.remedial_enabled ? 'var(--warning)' : 'var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontWeight: 800, marginBottom: '.25rem' }}>Remedial</div>
              <div style={{ fontSize: '.84rem', color: 'var(--muted)' }}>
                {sub.remedial_enabled
                  ? `Sudah dibuka${sub.remedial_opened_at ? ` pada ${formatUploadTime(sub.remedial_opened_at)}` : ''}. Attempt: ${sub.remedial_attempt_no || 1}`
                  : isRemedialStatus ? 'Remedial sudah ditutup. Peserta tidak bisa mengerjakan atau upload remedial lagi.'
                  : sub.phase === 'ISC1' ? 'Posttest di bawah 60 dapat dibuka remedial oleh admin.' : 'Admin dapat membuka remedial untuk tugas ini.'}
              </div>
              {(sub.initial_final_score != null || sub.remedial_final_score != null) && (
                <div style={{ fontSize: '.82rem', marginTop: '.4rem' }}>
                  Nilai awal: <strong>{sub.initial_final_score ?? '—'}</strong> · Nilai remedial: <strong>{sub.remedial_final_score ?? '—'}</strong> · Nilai efektif: <strong>{sub.effective_final_score ?? '—'}</strong>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
              {canOpenRemedial && <button className="btn btn-warning" onClick={openRemedial}>Buka Remedial</button>}
              {isAdmin && sub.remedial_enabled && <button className="btn btn-outline" onClick={closeRemedial}>Tutup Remedial</button>}
            </div>
          </div>
        </div>
      )}

      {/* Notif untuk dosen: ada catatan revisi */}
      {participantRevisionAlert && (
        <div className="alert alert-warning" style={{ marginBottom: '1.25rem' }}>
          💬 Ada catatan dari narasumber. Buka tab <strong>Revisi / Diskusi</strong> untuk melihat dan membalas.
        </div>
      )}

      {/* Notif untuk narasumber: dosen sudah re-submit */}
      {reviewerResubmittedAlert && (
        <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
          📤 Dosen sudah mengumpulkan ulang setelah revisi. Silakan review kembali.
        </div>
      )}

      {showFinalLockNotice && (
        <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
          🔒 {finalLockNoticeText}
        </div>
      )}

      {unreadRevision && activeTab !== 'chat' && (
        <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
          Ada pesan baru di tab <strong>Revisi / Diskusi</strong>.
        </div>
      )}

      {/* Tabs */}
      <div className="tabs">
        {tabs.map(t => (
          <button key={t.key} className={`tab-btn${activeTab === t.key ? ' active' : ''}`} onClick={() => setActiveTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: File */}
      {activeTab === 'file' && (
        <div className="card">
          <div style={{
            marginBottom: '1.25rem',
            padding: '1rem 1.1rem',
            borderRadius: 'var(--radius)',
            border: `1px solid ${profileSummaryAccent}`,
            background: 'linear-gradient(135deg, rgba(29,182,231,.08), rgba(255,255,255,.96))'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: '.85rem' }}>
              <div>
                <div style={{ fontWeight: 800, marginBottom: '.2rem' }}>{profileSummaryTitle}</div>
                <div style={{ fontSize: '.82rem', color: 'var(--muted)' }}>{profileSummaryIntro}</div>
              </div>
              <span className="badge badge-ISC2" style={{ background: profileSummaryAccent, color: '#fff' }}>{uploadedContentLabel}</span>
            </div>
            <div style={{ marginBottom: '.85rem', padding: '.7rem .85rem', background: '#fff', borderRadius: 12, border: '1px solid rgba(148,163,184,.2)' }}>
              <div style={{ fontSize: '.72rem', color: 'var(--muted)', marginBottom: '.2rem' }}>Submission yang dibuka</div>
              <div style={{ fontWeight: 700, lineHeight: 1.5 }}>{uploadedContentValue}</div>
              {sub.link_url && (
                <div style={{ fontSize: '.78rem', color: 'var(--muted)', marginTop: '.28rem', wordBreak: 'break-all' }}>
                  {sub.link_url}
                </div>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '.75rem' }}>
              {profileSummaryData.map(item => (
                <div key={item.label} style={{ padding: '.8rem .9rem', background: '#fff', borderRadius: 12, border: '1px solid rgba(148,163,184,.2)' }}>
                  <div style={{ fontSize: '.72rem', color: 'var(--muted)', marginBottom: '.25rem' }}>{item.label}</div>
                  <div style={{ fontWeight: 700, lineHeight: 1.5 }}>{item.value || '—'}</div>
                </div>
              ))}
            </div>
          </div>

          {canShowPreviewActions && (
            <div style={{ marginBottom: '1rem' }}>
              <a href={previewActionHref} target="_blank" rel="noreferrer"
                className={previewActionClass} style={{ marginBottom: '.45rem' }}>
                {sub.file_path ? '📄' : '🔗'} {previewActionLabel}
              </a>
              <div style={{ fontSize: '.8rem', color: 'var(--muted)' }}>
                {previewActionHint}
                {sub.link_url && previewActionUrlLabel ? ` (${previewActionUrlLabel})` : ''}
              </div>
            </div>
          )}

          {sub.file_path && (
            <div style={{ marginTop: '.75rem', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', height: 520 }}>
              <iframe src={buildFileUrl(sub.file_path)} style={{ width: '100%', height: '100%', border: 'none' }} title="PDF" />
            </div>
          )}
          {sub.link_url && canRenderYoutube && (
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, marginTop: '.75rem' }}>
              <iframe src={`https://www.youtube.com/embed/${ytId(sub.link_url)}`}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none', borderRadius: 'var(--radius)' }}
                allowFullScreen title="YouTube" />
            </div>
          )}
          {isExternalTaskLink && (
            <div className="alert alert-info" style={{ marginTop: '.75rem', marginBottom: 0 }}>
              Tombol <strong>{previewActionLabel}</strong> akan membuka tautan tugas yang dikirim peserta di tab baru.
            </div>
          )}
          {!sub.file_path && !sub.link_url && (
            <div className="empty"><div className="empty-icon">📭</div><p>Tidak ada file atau link</p></div>
          )}

          {sub.upload_history?.length > 0 && (
            <div style={{ marginTop: '1.25rem', padding: '1rem', background: 'var(--bg)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 700, marginBottom: '.75rem' }}>Riwayat Upload Sebelumnya</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
                {sub.upload_history.map((h, idx) => (
                  <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '.75rem', padding: '.65rem .75rem', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '.86rem' }}>Versi sebelumnya #{sub.upload_history.length - idx}</div>
                      <div style={{ fontSize: '.76rem', color: 'var(--muted)' }}>Diarsipkan: {formatUploadTime(h.archived_at)} · Status saat itu: {h.status || '—'}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap' }}>
                      {h.file_path && <a href={buildFileUrl(h.file_path)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Buka PDF Lama</a>}
                      {h.link_url && <a href={h.link_url} target="_blank" rel="noreferrer" className="btn btn-info btn-sm">Buka Link Lama</a>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {canShowFileActionCard && (
            <div style={{ marginTop: '1.25rem', padding: '1rem', background: fileCardBackground, borderRadius: 'var(--radius)', border: `1px solid ${fileCardBorderColor}` }}>
              <div style={{ fontWeight: 600, marginBottom: '.75rem', color: canParticipantReupload ? 'var(--warning)' : 'var(--text)' }}>
                {canParticipantReupload ? `🔄 ${currentFileSectionTitle}` : `🔒 ${currentFileSectionTitle}`}
              </div>
              <p style={{ fontSize: '.82rem', color: 'var(--muted)', marginBottom: canParticipantReupload ? '1rem' : 0 }}>
                {currentFileSectionDescription}
              </p>
              {canParticipantReupload && <UploadReupload subId={sub.id} onSuccess={() => load()} />}
            </div>
          )}
        </div>
      )}

      {/* Tab: Hasil Jawaban MCQ */}
      {activeTab === 'mcq' && isMcqTask && (isAdmin || isDosen) && (
        <div className="card">
          <div className="card-title">Hasil Jawaban {sub.task_type}</div>
          {mcqResult ? (
            <>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <div style={{ padding: '.8rem 1rem', background: '#d1fae5', borderRadius: 'var(--radius)', fontWeight: 700 }}>Benar: {mcqResult.correct}</div>
                <div style={{ padding: '.8rem 1rem', background: '#fee2e2', borderRadius: 'var(--radius)', fontWeight: 700 }}>Salah: {Math.max((mcqResult.total || 0) - (mcqResult.correct || 0), 0)}</div>
                <div style={{ padding: '.8rem 1rem', background: 'var(--bg)', borderRadius: 'var(--radius)', fontWeight: 700 }}>Nilai: {mcqResult.score}</div>
              </div>
              <div className="tbl-wrap">
                <table>
                  <thead>
                    <tr><th>#</th><th>Soal</th><th>Jawaban Peserta</th><th>Jawaban Benar</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {mcqResult.answers?.map((a, idx) => {
                      const selectedText = a.answer ? a[`option_${a.answer}`] : '';
                      const correctText = a.correct_answer ? a[`option_${a.correct_answer}`] : '';
                      return (
                        <tr key={a.question_id || idx}>
                          <td>{a.order_no || idx + 1}</td>
                          <td style={{ minWidth: 260 }}>
                            <div style={{ fontWeight: 600, marginBottom: '.45rem' }}>{a.question_text}</div>
                            {['a','b','c','d'].map(opt => {
                              const isSelected = a.answer === opt;
                              const isCorrect = a.correct_answer === opt;
                              return <div key={opt} style={{ fontSize: '.78rem', padding: '.18rem .35rem', borderRadius: 6, background: isCorrect ? '#d1fae5' : isSelected ? '#fee2e2' : 'transparent', color: isCorrect ? '#065f46' : isSelected ? '#991b1b' : 'var(--muted)', fontWeight: isCorrect || isSelected ? 700 : 400 }}>{opt.toUpperCase()}. {a[`option_${opt}`]}</div>;
                            })}
                          </td>
                          <td style={{ color: a.is_correct ? 'var(--success)' : 'var(--danger)', fontWeight: 700 }}>{a.answer ? `${a.answer.toUpperCase()}. ${selectedText}` : 'Tidak dijawab'}</td>
                          <td style={{ color: 'var(--success)', fontWeight: 700 }}>{a.correct_answer?.toUpperCase()}. {correctText}</td>
                          <td><span className={`badge ${a.is_correct ? 'badge-ISC2' : 'badge-OJC'}`} style={{ background: a.is_correct ? 'var(--success)' : 'var(--danger)', color: '#fff' }}>{a.is_correct ? 'Benar' : 'Salah'}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : <div className="empty"><p>Hasil jawaban belum tersedia.</p></div>}
        </div>
      )}

      {/* Tab: Chat Revisi */}
      {activeTab === 'chat' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '.75rem', flexWrap: 'wrap' }}>
            <div>
              <div className="card-title" style={{ margin: 0 }}>💬 Revisi & Diskusi</div>
              {canShowChatHeaderNote && (
                <div style={{ fontSize: '.8rem', color: 'var(--muted)', marginTop: '.25rem' }}>{chatHeaderNote}</div>
              )}
            </div>
            {showReviewerRevisionAction && (
              <div style={{ display: 'flex', gap: '.4rem' }}>
                {showRevisionButton ? (
                  <button className={`btn btn-sm ${markRevisionButtonClass}`}
                    onClick={() => changeStatus('revision')}>
                    {markRevisionButtonLabel}
                  </button>
                ) : (
                  <button className="btn btn-sm btn-outline" disabled>
                    Revisi terkunci
                  </button>
                )}
              </div>
            )}
          </div>
          <RevisionChat
            threads={sub.revision_threads || []}
            onSend={sendChat}
            userRole={user.role}
            placeholder={chatPlaceholder}
            disabled={chatInputDisabled}
          />
        </div>
      )}

      {/* Tab: Penilaian (Narasumber/Admin) */}
      {activeTab === 'penilaian' && isOJCISC2 && (isNS || isAdmin) && (
        <div className="card">
          <div className="card-title">📊 Penilaian dengan Instrumen</div>

          {isOJCISC2 && isRemedialStatus && !sub.remedial_enabled && (
            <div className="alert alert-warning" style={{ marginBottom: '1rem' }}>
              Remedial sudah ditutup oleh admin.
            </div>
          )}

          {remedialAwaitingUpload && (
            <div className="alert alert-warning" style={{ marginBottom: '1rem' }}>
              Peserta belum upload tugas remedial. Narasumber baru bisa menilai setelah upload remedial dikirim.
            </div>
          )}

          {/* Jika sudah dinilai sebelumnya */}
          {sub.grade && instrument && (
            <div className={`alert ${sub.grade.is_locked ? 'alert-warning' : 'alert-info'}`} style={{ marginBottom: '1rem' }}>
              {sub.grade.is_locked
                ? '🔒 Nilai sudah dikunci dan tidak bisa diubah. Hubungi Admin untuk membuka kunci.'
                : '✏️ Sudah dinilai sebelumnya. Ubah skor di bawah dan klik Simpan Nilai untuk update.'}
            </div>
          )}

          {/* Pilih instrumen jika belum */}
          {!instrument && !showGrading && canGradeCurrentSubmission && (
            <div>
              {sub.available_instruments?.length > 0 ? (
                <>
                  <p style={{ fontSize: '.875rem', color: 'var(--muted)', marginBottom: '1rem' }}>
                    Pilih instrumen penilaian untuk tugas <strong>{sub.phase}</strong> ini:
                  </p>
                  {sub.available_instruments.map(ins => (
                    <button key={ins.id} onClick={() => pickInstrument(ins.id)}
                      style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        width: '100%', padding: '.9rem 1.1rem', marginBottom: '.5rem',
                        border: '1.5px solid var(--border)', borderRadius: 'var(--radius)',
                        background: 'var(--surface)', cursor: 'pointer', transition: '.15s',
                      }}
                      onMouseOver={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                      onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: 700 }}>📊 {ins.title}</div>
                        <div style={{ fontSize: '.78rem', color: 'var(--muted)' }}>{ins.aspect_count} aspek · Skor maks {ins.max_score}</div>
                      </div>
                      <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Mulai Nilai →</span>
                    </button>
                  ))}
                </>
              ) : (
                <div className="alert alert-warning">
                  ⚠ Tidak ada instrumen yang ditautkan ke tugas ini. Hubungi admin.
                </div>
              )}
            </div>
          )}

          {/* Form penilaian */}
          {instrument && canGradeCurrentSubmission && (!isRemedialStatus || sub.remedial_enabled) && (
            <GradingForm
              instrument={instrument}
              existingScores={existingScores}
              existingNotes={sub.grade?.notes}
              onSave={saveGrade}
              isLocked={isLocked}
              isApproved={isApprovedStatus}
              onApprove={() => changeStatus(approvalTargetStatus)}
              requireNotes={isOJCISC2}
            />
          )}
        </div>
      )}

      {/* Tab: Nilai yang sudah ada */}
      {activeTab === 'nilai' && sub.grade && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="card-title">🎯 Hasil Penilaian</div>
            {sub.grade.is_locked && (
              <span className="badge badge-ISC2" style={{ background: 'var(--warning)', color: '#fff' }}>🔒 Dikunci</span>
            )}
          </div>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', padding: '1rem', background: 'var(--bg)', borderRadius: 'var(--radius)', marginBottom: '1.25rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', fontWeight: 700, color: sub.grade.final_score >= 70 ? 'var(--success)' : 'var(--danger)', lineHeight: 1 }}>
                {sub.grade.final_score}
              </div>
              <div style={{ fontSize: '.78rem', color: 'var(--muted)' }}>Nilai Akhir</div>
            </div>
            <div>
              <div style={{ fontWeight: 600 }}>{sub.grade.narasumber_name}</div>
              <div style={{ fontSize: '.78rem', color: 'var(--muted)' }}>Dinilai oleh</div>
            </div>
            {sub.grade.instrument_title && (
              <div>
                <div style={{ fontWeight: 600 }}>{sub.grade.instrument_title}</div>
                <div style={{ fontSize: '.78rem', color: 'var(--muted)' }}>Instrumen</div>
              </div>
            )}
          </div>

          {sub.grade.notes && (
            <div style={{ padding: '.85rem 1rem', background: '#f8fafc', borderRadius: 'var(--radius)', marginBottom: '1rem', fontSize: '.875rem', lineHeight: 1.7 }}>
              <strong>Catatan:</strong> {sub.grade.notes}
            </div>
          )}

          {sub.grade_aspects?.length > 0 && (
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>#</th><th>Aspek</th><th>Skor</th></tr></thead>
                <tbody>
                  {sub.grade_aspects.map(ga => (
                    <tr key={ga.id}>
                      <td style={{ color: 'var(--muted)', fontSize: '.8rem' }}>{ga.order_no}</td>
                      <td style={{ fontSize: '.82rem' }}>{ga.aspect_name}</td>
                      <td>
                        <span style={{ fontWeight: 700, fontSize: '1.1rem', color: ga.score === 3 ? 'var(--success)' : ga.score === 2 ? 'var(--warning)' : 'var(--danger)' }}>
                          {ga.score}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Update nilai dan lock/unlock controls */}
          {(isNS || isAdmin) && (
            <div style={{ marginTop: '1rem', display: 'flex', gap: '.5rem', alignItems: 'center' }}>
              {!sub.grade.is_locked && canGradeCurrentSubmission ? (
                <button className="btn btn-outline btn-sm" onClick={() => { setActiveTab('penilaian'); setShowGrading(true); }}>
                  ✏️ Update Nilai
                </button>
              ) : null}
              {isAdmin && (
                <button className={`btn btn-sm ${sub.grade.is_locked ? 'btn-warning' : 'btn-outline'}`}
                  onClick={toggleLock} disabled={locking}>
                  {locking ? '...' : sub.grade.is_locked ? '🔓 Buka Kunci' : '🔒 Kunci Nilai'}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
