import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_URL || '/api';
const fileBaseUrl = import.meta.env.VITE_FILE_URL || apiBaseUrl.replace(/\/api$/, '');
const publicAppBaseUrl = typeof window !== 'undefined'
  ? window.location.origin
  : fileBaseUrl;

const trimTrailingSlash = (value = '') => value.replace(/\/+$/, '');
const trimLeadingSlash = (value = '') => value.replace(/^\/+/, '');
const apiRootUrl = trimTrailingSlash(apiBaseUrl);
const fileRootUrl = trimTrailingSlash(fileBaseUrl);

export const authStorage = {
  getToken: () => typeof window === 'undefined' ? null : (sessionStorage.getItem('pkdp_token') || localStorage.getItem('pkdp_token')),
  setToken: (token, persistent = true) => {
    if (typeof window === 'undefined') return;
    sessionStorage.removeItem('pkdp_token');
    localStorage.removeItem('pkdp_token');
    (persistent ? localStorage : sessionStorage).setItem('pkdp_token', token);
  },
  clearToken: () => {
    if (typeof window === 'undefined') return;
    sessionStorage.removeItem('pkdp_token');
    localStorage.removeItem('pkdp_token');
  }
};

export const buildFileUrl = path => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${fileRootUrl}/${trimLeadingSlash(path)}`;
};

export const buildApiUrl = path => {
  if (!path) return apiRootUrl;
  if (/^https?:\/\//i.test(path)) return path;
  return `${apiRootUrl}/${trimLeadingSlash(path)}`;
};

export const uploadFile = async file => {
  const formData = new FormData();
  const endpoint = file?.type?.startsWith('image/') ? 'upload' : 'upload-doc';
  formData.append('file', file);

  const response = await fetch(buildApiUrl(endpoint), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authStorage.getToken() || ''}`
    },
    body: formData
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.message || 'Upload gagal');
  }

  if (!data?.url) {
    throw new Error(data?.message || 'Upload gagal');
  }

  return data;
};

const api = axios.create({ baseURL: apiBaseUrl });
api.interceptors.request.use(c => { const t = authStorage.getToken(); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
api.interceptors.response.use(r => r, e => { if (e.response?.status === 401) { authStorage.clearToken(); window.dispatchEvent(new CustomEvent('auth:unauthorized')); } return Promise.reject(e); });
export default api;
export const authAPI = { register: d => api.post('/auth/register', d), registerNarasumber: fd => api.post('/auth/register', fd, { headers: { 'Content-Type': 'multipart/form-data' } }), login: d => api.post('/auth/login', d), forgotPassword: d => api.post('/auth/forgot-password', d), resetPassword: d => api.post('/auth/reset-password', d), me: () => api.get('/auth/me') };
export const periodAPI = { getAll: () => api.get('/periods'), create: d => api.post('/periods', d), update: (id, d) => api.put(`/periods/${id}`, d), setActive: id => api.patch(`/periods/${id}/activate`), deactivateAll: () => api.post('/periods/deactivate-all'), remove: id => api.delete(`/periods/${id}`) };
export const usersAPI = { getAll: p => api.get('/users', { params: p }), getOne: id => api.get(`/users/${id}`), update: (id, d) => api.put(`/users/${id}`, d), remove: id => api.delete(`/users/${id}`), toggleBlock: id => api.patch(`/users/${id}/block`), getProfile: () => api.get('/users/profile'), getHistory: () => api.get('/users/history/me'), updateProfile: d => api.put('/users/profile', d), verifyPassword: d => api.post('/users/verify-password', d), selectClass: d => api.post('/users/select-class', d) };
export const classesAPI = { getAll: p => api.get('/classes', { params: p }), matrix: p => api.get('/classes/matrix', { params: p }), setMatrixVisibility: d => api.patch('/classes/matrix/visibility', d), myScheduleMatrix: () => api.get('/classes/my-schedule-matrix'), exportParticipantsPdf: p => api.get('/classes/export/participants-pdf', { params: p, responseType: 'blob' }), getOne: id => api.get(`/classes/${id}`), create: d => api.post('/classes', d), update: (id, d) => api.put(`/classes/${id}`, d), remove: id => api.delete(`/classes/${id}`), assignNS: (id, data) => api.post(`/classes/${id}/narasumber`, data), removeNS: (id, ns, mid) => api.delete(`/classes/${id}/narasumber/${ns}${mid ? `/${mid}` : ''}`), addMember: (id, uid) => api.post(`/classes/${id}/members`, { user_id: uid }), removeMember: (id, uid) => api.delete(`/classes/${id}/members/${uid}`), myClasses: () => api.get('/classes/my'), nsClasses: () => api.get('/classes/narasumber'), generateCohort: d => api.post('/classes/cohorts/generate', d), rebalanceCohort: id => api.post(`/classes/cohorts/${id}/rebalance`), removeCohort: id => api.delete(`/classes/cohorts/${id}`) };
export const materialsAPI = { getAll: p => api.get('/materials', { params: p }), getOne: id => api.get(`/materials/${id}`), create: fd => api.post('/materials', fd, { headers: { 'Content-Type': 'multipart/form-data' } }), update: (id, fd) => api.put(`/materials/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }), remove: id => api.delete(`/materials/${id}`) };
export const tasksAPI = { getAll: p => api.get('/tasks', { params: p }), getOne: id => api.get(`/tasks/${id}`), create: d => api.post('/tasks', d), update: (id, d) => api.put(`/tasks/${id}`, d), remove: id => api.delete(`/tasks/${id}`), addQ: (id, data) => { const fd = new FormData(); Object.keys(data).forEach(k => fd.append(k, data[k])); return api.post(`/tasks/${id}/questions`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }); }, updateQ: (id, qid, data) => { const fd = new FormData(); Object.keys(data).forEach(k => data[k] != null && fd.append(k, data[k])); return api.put(`/tasks/${id}/questions/${qid}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }); }, removeQ: (id, qid) => api.delete(`/tasks/${id}/questions/${qid}`), linkIns: (id, iid) => api.post(`/tasks/${id}/instruments`, { instrument_id: iid }), unlinkIns: (id, iid) => api.delete(`/tasks/${id}/instruments/${iid}`), cloneQuestionBank: (id, bankId) => api.post(`/tasks/${id}/clone-question-bank`, { bank_id: bankId }), cloneInstrumentBank: (id, bankId) => api.post(`/tasks/${id}/clone-instrument-bank`, { bank_id: bankId }), getSnapshots: id => api.get(`/tasks/${id}/snapshots`), syncLegacy: id => api.post(`/tasks/${id}/sync-legacy`) };
export const instrumentAPI = { getAll: p => api.get('/instruments', { params: p }), getOne: id => api.get(`/instruments/${id}`), create: d => api.post('/instruments', d), update: (id, d) => api.put(`/instruments/${id}`, d), remove: id => api.delete(`/instruments/${id}`), addAspect: (id, d) => api.post(`/instruments/${id}/aspects`, d), updateAspect: (id, aid, d) => api.put(`/instruments/${id}/aspects/${aid}`, d), removeAspect: (id, aid) => api.delete(`/instruments/${id}/aspects/${aid}`) };
export const submissionsAPI = { getAll: p => api.get('/submissions', { params: p }), getOne: id => api.get(`/submissions/${id}`), create: fd => api.post('/submissions', fd, { headers: { 'Content-Type': 'multipart/form-data' } }), reupload: (id, fd) => api.patch(`/submissions/${id}/reupload`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }), submitMcq: d => api.post('/submissions/mcq', d), getMcqResult: p => api.get('/submissions/mcq-result', { params: p }), updateStatus: (id, s) => api.patch(`/submissions/${id}/status`, { status: s }), openRemedial: id => api.patch(`/submissions/${id}/remedial/open`), closeRemedial: id => api.patch(`/submissions/${id}/remedial/close`), remove: id => api.delete(`/submissions/${id}`) };
export const gradesAPI = { getAll: p => api.get('/grades', { params: p }), summary: uid => api.get(`/grades/summary/${uid}`), create: d => api.post('/grades', d), update: (id, d) => api.put(`/grades/${id}`, d), remove: id => api.delete(`/grades/${id}`), lock: id => api.patch(`/grades/${id}/lock`), unlock: id => api.patch(`/grades/${id}/unlock`), allSummary: p => api.get('/grades/all-summary', { params: p }), narasumberSummary: p => api.get('/grades/narasumber-summary', { params: p }), participantRecap: p => api.get('/grades/participant-recap', { params: p }), participantRecapTasksDetail: p => api.get('/grades/participant-recap/tasks-detail', { params: p }) };
export const revisionsAPI = { getAll: p => api.get('/revisions', { params: p }), create: d => api.post('/revisions', d), remove: id => api.delete(`/revisions/${id}`) };
export const dashboardAPI = { getStats: () => api.get('/dashboard') };
export const attendanceAPI = {
  myAttendance: () => api.get('/attendance/me'),
  mark: taskId => api.post(`/attendance/tasks/${taskId}/mark`),
  adminRecap: p => api.get('/attendance/admin/recap', { params: p }),
  adminRecapPdf: p => api.get('/attendance/admin/recap-pdf', { params: p, responseType: 'blob' }),
  setOverride: (taskId, is_open_override) => api.patch(`/attendance/admin/tasks/${taskId}/override`, { is_open_override })
};
export const questionBanksAPI = {
  getAll: p => api.get('/question-banks', { params: p }),
  getOne: id => api.get(`/question-banks/${id}`),
  create: d => api.post('/question-banks', d),
  update: (id, d) => api.put(`/question-banks/${id}`, d),
  remove: id => api.delete(`/question-banks/${id}`),
  addItem: (id, data) => { const fd = new FormData(); Object.keys(data).forEach(k => data[k] != null && fd.append(k, data[k])); return api.post(`/question-banks/${id}/items`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }); },
  removeItem: (id, itemId) => api.delete(`/question-banks/${id}/items/${itemId}`)
};
export const instrumentBanksAPI = {
  getAll: p => api.get('/instrument-banks', { params: p }),
  getOne: id => api.get(`/instrument-banks/${id}`),
  create: d => api.post('/instrument-banks', d),
  update: (id, d) => api.put(`/instrument-banks/${id}`, d),
  remove: id => api.delete(`/instrument-banks/${id}`),
  addAspect: (id, d) => api.post(`/instrument-banks/${id}/aspects`, d),
  removeAspect: (id, aspectId) => api.delete(`/instrument-banks/${id}/aspects/${aspectId}`)
};
export const surveyBanksAPI = {
  getAll: p => api.get('/survey-banks', { params: p }),
  getOne: id => api.get(`/survey-banks/${id}`),
  create: d => api.post('/survey-banks', d),
  update: (id, d) => api.put(`/survey-banks/${id}`, d),
  remove: id => api.delete(`/survey-banks/${id}`),
  addQuestion: (id, d) => api.post(`/survey-banks/${id}/questions`, d),
  updateQuestion: (id, questionId, d) => api.put(`/survey-banks/${id}/questions/${questionId}`, d),
  removeQuestion: (id, questionId) => api.delete(`/survey-banks/${id}/questions/${questionId}`)
};

export const surveysAPI = {
  mySurveys: () => api.get('/surveys/me'),
  getOne: id => api.get(`/surveys/${id}`),
  submit: (id, answers) => api.post(`/surveys/${id}/submit`, { answers }),
  publishFromBank: d => api.post('/surveys/publish-from-bank', d),
  adminInstances: p => api.get('/surveys/admin/instances', { params: p }),
  adminRecap: p => api.get('/surveys/admin/recap', { params: p }),
  adminRecapCsv: p => api.get('/surveys/admin/recap-csv', { params: p, responseType: 'blob' }),
  adminRecapPdf: p => api.get('/surveys/admin/recap-pdf', { params: p, responseType: 'blob' }),
  adminSyncQuestions: survey_instance_id => api.post('/surveys/admin/sync-questions', { survey_instance_id }),
  adminSyncQuestionsByBank: bank_id => api.post('/surveys/admin/sync-questions', { bank_id })
};
export const surveyFoundationAPI = {
  getIsc1Materials: p => api.get('/survey-foundation/isc1-materials', { params: p }),
  createIsc1Material: d => api.post('/survey-foundation/isc1-materials', d),
  updateIsc1Material: (id, d) => api.put(`/survey-foundation/isc1-materials/${id}`, d),
  removeIsc1Material: id => api.delete(`/survey-foundation/isc1-materials/${id}`),
  getIsc1Narasumbers: p => api.get('/survey-foundation/isc1-narasumbers', { params: p }),
  createIsc1Narasumber: d => api.post('/survey-foundation/isc1-narasumbers', d),
  updateIsc1Narasumber: (id, d) => api.put(`/survey-foundation/isc1-narasumbers/${id}`, d),
  removeIsc1Narasumber: id => api.delete(`/survey-foundation/isc1-narasumbers/${id}`),
  getMappings: p => api.get('/survey-foundation/mappings', { params: p }),
  createMapping: d => api.post('/survey-foundation/mappings', d),
  updateMapping: (id, d) => api.put(`/survey-foundation/mappings/${id}`, d),
  removeMapping: id => api.delete(`/survey-foundation/mappings/${id}`),
  getOjcCategories: p => api.get('/survey-foundation/ojc-categories', { params: p }),
  createOjcCategory: d => api.post('/survey-foundation/ojc-categories', d),
  updateOjcCategory: (id, d) => api.put(`/survey-foundation/ojc-categories/${id}`, d),
  removeOjcCategory: id => api.delete(`/survey-foundation/ojc-categories/${id}`),
  getActivations: p => api.get('/survey-foundation/activations', { params: p }),
  createActivation: d => api.post('/survey-foundation/activations', d),
  updateActivation: (id, d) => api.put(`/survey-foundation/activations/${id}`, d),
  removeActivation: id => api.delete(`/survey-foundation/activations/${id}`)
};
export const classUsersAPI = {
  narasumberByClass: classId => api.get(`/classes/${classId}`).then(r => r.data?.narasumber || [])
};

export const schedulesAPI = {
  getAll: p => api.get('/schedules', { params: p }),
  create: d => api.post('/schedules', d),
  update: (id, d) => api.put(`/schedules/${id}`, d),
  remove: id => api.delete(`/schedules/${id}`)
};

export const paymentsAPI = {
  myStatus: () => api.get('/payments/me'),
  submit: formData => api.post('/payments/submit', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  adminList: status => api.get('/payments/admin/submissions', { params: { status } }),
  adminVerify: id => api.patch(`/payments/admin/submissions/${id}/verify`),
  adminReject: (id, reject_reason) => api.patch(`/payments/admin/submissions/${id}/reject`, { reject_reason })
};

export const dosenVerificationAPI = {
  myStatus: () => api.get('/dosen-verifications/me'),
  submit: formData => api.post('/dosen-verifications/submit', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  adminList: status => api.get('/dosen-verifications/admin/submissions', { params: { status } }),
  adminVerify: id => api.patch(`/dosen-verifications/admin/submissions/${id}/verify`),
  adminReject: (id, reject_reason) => api.patch(`/dosen-verifications/admin/submissions/${id}/reject`, { reject_reason }),
  adminDelete: id => api.delete(`/dosen-verifications/admin/submissions/${id}`)
};

export const narasumberAPI = {
  template: () => api.get('/narasumber/template'),
  myStatus: () => api.get('/narasumber/me'),
  submit: formData => api.post('/narasumber/submit', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  adminList: status => api.get('/narasumber/admin/submissions', { params: { status } }),
  adminRecap: p => api.get('/narasumber/admin/recap', { params: p }),
  adminRecapPdf: p => api.get('/narasumber/admin/recap-pdf', { params: p, responseType: 'blob' }),
  adminHistory: userId => api.get(`/narasumber/admin/users/${userId}/history`),
  adminVerify: id => api.patch(`/narasumber/admin/submissions/${id}/verify`),
  adminReject: (id, reject_reason) => api.patch(`/narasumber/admin/submissions/${id}/reject`, { reject_reason }),
  adminSetTemplate: formData => api.post('/narasumber/admin/template', formData, { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${authStorage.getToken() || ''}` } })
};

export const publicDocumentsAPI = {
  listPublic: () => api.get('/public-documents/public'),
  getLoginLogo: () => api.get('/public-documents/logo'),
  downloadUrl: id => buildApiUrl(`public-documents/public/${id}/download`),
  listAdmin: () => api.get('/public-documents'),
  uploadLoginLogo: fd => api.post('/public-documents/logo', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  create: fd => api.post('/public-documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, fd) => api.put(`/public-documents/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  togglePublish: id => api.patch(`/public-documents/${id}/publish`),
  remove: id => api.delete(`/public-documents/${id}`)
};

export const certificatesAPI = {
  adminTemplates: () => api.get('/certificates/admin/templates'),
  adminSettings: () => api.get('/certificates/admin/settings'),
  adminList: p => api.get('/certificates/admin/list', { params: p }),
  withdraw: id => api.patch(`/certificates/admin/${id}/withdraw`),
  remove: id => api.delete(`/certificates/admin/${id}`),
  createTemplate: fd => api.post('/certificates/templates', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateTemplate: (id, fd) => api.put(`/certificates/templates/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  setSignatures: fd => api.post('/certificates/settings/signatures', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  distributeParticipant: d => api.post('/certificates/distribute/participant', d),
  distributeNarasumber: d => api.post('/certificates/distribute/narasumber', d),
  my: () => api.get('/certificates/my'),
  download: id => api.get(`/certificates/${id}/download`, { responseType: 'blob' }),
  downloadUrl: id => buildApiUrl(`certificates/${id}/download`),
  verify: token => api.get(`/certificates/verify/${token}`),
  verifyUrl: token => `${trimTrailingSlash(publicAppBaseUrl)}/certificates/verify/${token}`
};
