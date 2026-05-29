import React from 'react';
import{BrowserRouter,Routes,Route,Navigate}from'react-router-dom';
import{AuthProvider,useAuth}from'./context/AuthContext';
import AppLayout from'./components/AppLayout';
import LoginPage from'./pages/LoginPage';
import RegisterPage from'./pages/RegisterPage';
import ForgotPasswordPage from'./pages/ForgotPasswordPage';
import ResetPasswordPage from'./pages/ResetPasswordPage';
import DashboardPage from'./pages/DashboardPage';
import ProfilePage from'./pages/ProfilePage';
import ParticipantProfilePage from'./pages/participant/ProfilePage';
import NarasumberProfilePage from'./pages/narasumber/ProfilePage';
import DosenVerificationPage from'./pages/participant/DosenVerificationPage';
import MaterialsPage from'./pages/MaterialsPage';
import TasksPage from'./pages/TasksPage';
import TaskDetailPage from'./pages/TaskDetailPage';
import SubmissionsPage from'./pages/SubmissionsPage';
import SubmissionDetailPage from'./pages/SubmissionDetailPage';
import GradesPage from'./pages/GradesPage';
import SurveyPage from'./pages/SurveyPage';
import SchedulePage from'./pages/SchedulePage';
import AdminUsersPage from'./pages/admin/AdminUsersPage';
import AdminClassesPage from'./pages/admin/AdminClassesPage';
import AdminTasksPage from'./pages/admin/AdminTasksPage';
import AdminMaterialsPage from'./pages/admin/AdminMaterialsPage';
import AdminPublicDocumentsPage from'./pages/admin/AdminPublicDocumentsPage';
import AdminAdminsPage from'./pages/admin/AdminAdminsPage';
import AdminPeriodsPage from'./pages/admin/AdminPeriodsPage';
import AdminMonitoringDosenPage from'./pages/admin/AdminMonitoringDosenPage';
import AdminRecapPenilaianPage from'./pages/admin/AdminRecapPenilaianPage';
import AdminRecapPenilaianNarasumberPage from'./pages/admin/AdminRecapPenilaianNarasumberPage';
import AdminRecapPesertaPage from'./pages/admin/AdminRecapPesertaPage';
import AdminRecapNarasumberPage from'./pages/admin/AdminRecapNarasumberPage';
import AdminAttendanceRecapPage from'./pages/admin/AdminAttendanceRecapPage';
import AdminQuestionBanksPage from'./pages/admin/AdminQuestionBanksPage';
import AdminInstrumentBanksPage from'./pages/admin/AdminInstrumentBanksPage';
import AdminSurveyBanksPage from'./pages/admin/AdminSurveyBanksPage';
import AdminSurveyRecapPage from'./pages/admin/AdminSurveyRecapPage';
import AdminSurveyPlaceholderPage from'./pages/admin/AdminSurveyPlaceholderPage';
import PaymentVerificationPage from'./pages/participant/PaymentVerificationPage';
import AdminDosenVerificationsPage from'./pages/admin/AdminDosenVerificationsPage';
import AdminPaymentVerificationsPage from'./pages/admin/AdminPaymentVerificationsPage';
import AdminNarasumberVerificationsPage from'./pages/admin/AdminNarasumberVerificationsPage';
import AdminCertificatesEditorPage from'./pages/admin/AdminCertificatesEditorPage';
import AdminCertificatesPublishedPage from'./pages/admin/AdminCertificatesPublishedPage';
import MyCertificatesPage from'./pages/MyCertificatesPage';
import CertificateVerifyPage from'./pages/CertificateVerifyPage';

const AdminCertificatesRedirect=()=> <Navigate to="/admin/certificates/editor" replace/>;

const Guard=({children,roles})=>{
  const{user,loading}=useAuth();
  if(loading)return<div className="spinner"/>;
  if(!user)return<Navigate to="/login" replace/>;
  if(roles&&!roles.includes(user.role))return<Navigate to="/dashboard" replace/>;
  return children;
};

const userHomePath=user=>user?.restricted_to_certificates?'/my-certificates':'/dashboard';

const Public=({children})=>{
  const{user,loading}=useAuth();
  if(loading)return<div className="spinner"/>;
  if(user)return<Navigate to={userHomePath(user)} replace/>;
  return children;
};

const ProfileGuard=()=>{
  const{user,loading}=useAuth();
  if(loading)return<div className="spinner"/>;
  if(!user)return<Navigate to="/login" replace/>;
  if(user.role==='ADMIN')return<ProfilePage/>;
  if(user.role==='NARASUMBER')return<NarasumberProfilePage/>;
  return<ParticipantProfilePage/>;
};

const RequireComplete=({children})=>{
  const{user,loading}=useAuth();
  if(loading)return<div className="spinner"/>;
  if(!user)return<Navigate to="/login" replace/>;
  if(user.restricted_to_certificates)return<Navigate to="/my-certificates" replace/>;

  if(user.role==='DOSEN'&&user.dosen_verification_status!=='verified'){
    return<Navigate to="/dosen/verify" replace/>;
  }

  if(user.role==='DOSEN'&&user.payment_status!=='verified'){
    return<Navigate to="/payment/verify" replace/>;
  }

  if(user.role!=='ADMIN'&&!user.profile_complete){
    if(user.role==='NARASUMBER')return<Navigate to="/profile" replace/>;
    return<Navigate to="/profile/complete" replace/>;
  }
  return children;
};

const DosenVerificationGuard=({children})=>{
  const{user,loading}=useAuth();
  if(loading)return<div className="spinner"/>;
  if(!user)return<Navigate to="/login" replace/>;
  if(user.restricted_to_certificates)return<Navigate to="/my-certificates" replace/>;
  if(user.role!=='DOSEN')return<Navigate to="/dashboard" replace/>;
  if(user.dosen_verification_status==='verified')return<Navigate to="/payment/verify" replace/>;
  return children;
};

const PaymentGuard=({children})=>{
  const{user,loading}=useAuth();
  if(loading)return<div className="spinner"/>;
  if(!user)return<Navigate to="/login" replace/>;
  if(user.restricted_to_certificates)return<Navigate to="/my-certificates" replace/>;
  if(user.role!=='DOSEN')return<Navigate to="/dashboard" replace/>;
  if(user.dosen_verification_status!=='verified')return<Navigate to="/dosen/verify" replace/>;
  if(user.payment_status==='verified'&&user.profile_complete)return<Navigate to="/dashboard" replace/>;
  if(user.payment_status==='verified'&&!user.profile_complete)return<Navigate to="/profile/complete" replace/>;
  return children;
};

const DosenProfileRoute=()=>{
  const{user,loading}=useAuth();
  if(loading)return<div className="spinner"/>;
  if(!user)return<Navigate to="/login" replace/>;
  if(user.restricted_to_certificates)return<Navigate to="/my-certificates" replace/>;
  if(user.role==='DOSEN'&&user.dosen_verification_status!=='verified')return<Navigate to="/dosen/verify" replace/>;
  return<ProfileGuard/>;
};

const HomeRedirect=()=>{
  const{user,loading}=useAuth();
  if(loading)return<div className="spinner"/>;
  if(!user)return<Navigate to="/login" replace/>;
  if(user.restricted_to_certificates)return<Navigate to="/my-certificates" replace/>;
  if(user.role==='DOSEN'&&user.dosen_verification_status!=='verified')return<Navigate to="/dosen/verify" replace/>;
  return<Navigate to="/dashboard" replace/>;
};

const CatchAllRedirect=()=>{
  const{user,loading}=useAuth();
  if(loading)return<div className="spinner"/>;
  if(!user)return<Navigate to="/login" replace/>;
  if(user.restricted_to_certificates)return<Navigate to="/my-certificates" replace/>;
  if(user.role==='DOSEN'&&user.dosen_verification_status!=='verified')return<Navigate to="/dosen/verify" replace/>;
  if(user.role==='DOSEN'&&user.payment_status!=='verified')return<Navigate to="/payment/verify" replace/>;
  return<Navigate to="/dashboard" replace/>;
};

export default function App(){
  return(
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Public><LoginPage/></Public>}/>
          <Route path="/register" element={<Public><RegisterPage/></Public>}/>
          <Route path="/forgot-password" element={<Public><ForgotPasswordPage/></Public>}/>
          <Route path="/reset-password/:token" element={<Public><ResetPasswordPage/></Public>}/>
          <Route path="/" element={<Guard><AppLayout/></Guard>}>
            <Route index element={<HomeRedirect/>}/>
            <Route path="dosen/verify" element={<DosenVerificationGuard><DosenVerificationPage/></DosenVerificationGuard>}/>
            <Route path="payment/verify" element={<PaymentGuard><PaymentVerificationPage/></PaymentGuard>}/>
            <Route path="profile/complete" element={<Guard><DosenProfileRoute/></Guard>}/>
            <Route path="dashboard" element={<RequireComplete><DashboardPage/></RequireComplete>}/>
            <Route path="profile" element={<Guard><DosenProfileRoute/></Guard>}/>
            <Route path="materials" element={<RequireComplete><MaterialsPage/></RequireComplete>}/>
            <Route path="tasks" element={<RequireComplete><TasksPage/></RequireComplete>}/>
            <Route path="tasks/:id" element={<RequireComplete><TaskDetailPage/></RequireComplete>}/>
            <Route path="submissions" element={<RequireComplete><SubmissionsPage/></RequireComplete>}/>
            <Route path="submissions/:id" element={<RequireComplete><SubmissionDetailPage/></RequireComplete>}/>
            <Route path="grades" element={<RequireComplete><GradesPage/></RequireComplete>}/>
            <Route path="survey" element={<RequireComplete><SurveyPage/></RequireComplete>}/>
            <Route path="schedule" element={<Guard roles={['DOSEN','NARASUMBER']}><RequireComplete><SchedulePage/></RequireComplete></Guard>}/>
            <Route path="admin/periods" element={<Guard roles={['ADMIN']}><AdminPeriodsPage/></Guard>}/>
            <Route path="admin/users" element={<Guard roles={['ADMIN']}><AdminUsersPage/></Guard>}/>
            <Route path="admin/classes" element={<Guard roles={['ADMIN']}><AdminClassesPage/></Guard>}/>
            <Route path="admin/materials" element={<Guard roles={['ADMIN']}><AdminMaterialsPage/></Guard>}/>
            <Route path="admin/public-documents" element={<Guard roles={['ADMIN']}><AdminPublicDocumentsPage/></Guard>}/>
            <Route path="admin/tasks" element={<Guard roles={['ADMIN']}><AdminTasksPage/></Guard>}/>
            <Route path="admin/admins" element={<Navigate to="/admin/users" replace/>}/>
            <Route path="admin/monitoring-dosen" element={<Guard roles={['ADMIN']}><AdminMonitoringDosenPage/></Guard>}/>
            <Route path="admin/dosen-verifications" element={<Guard roles={['ADMIN']}><AdminDosenVerificationsPage/></Guard>}/>
            <Route path="admin/recap-penilaian" element={<Guard roles={['ADMIN']}><AdminRecapPenilaianPage/></Guard>}/>
            <Route path="admin/recap-penilaian-narasumber" element={<Guard roles={['ADMIN']}><AdminRecapPenilaianNarasumberPage/></Guard>}/>
            <Route path="admin/recap-peserta" element={<Guard roles={['ADMIN']}><AdminRecapPesertaPage/></Guard>}/>
            <Route path="admin/recap-narasumber" element={<Guard roles={['ADMIN']}><AdminRecapNarasumberPage/></Guard>}/>
            <Route path="admin/attendance" element={<Guard roles={['ADMIN']}><AdminAttendanceRecapPage/></Guard>}/>
            <Route path="admin/bank-soal" element={<Guard roles={['ADMIN']}><AdminQuestionBanksPage/></Guard>}/>
            <Route path="admin/bank-instrumen" element={<Guard roles={['ADMIN']}><AdminInstrumentBanksPage/></Guard>}/>
            <Route path="admin/survey" element={<Guard roles={['ADMIN']}><Navigate to="/admin/survey/activation" replace/></Guard>}/>
            <Route path="admin/survey/isc1-mapping" element={<Guard roles={['ADMIN']}><AdminSurveyPlaceholderPage type="isc1"/></Guard>}/>
            <Route path="admin/survey/ojc" element={<Guard roles={['ADMIN']}><AdminSurveyPlaceholderPage type="ojc"/></Guard>}/>
            <Route path="admin/survey/bank-instrumen" element={<Guard roles={['ADMIN']}><AdminSurveyBanksPage/></Guard>}/>
            <Route path="admin/survey/activation" element={<Guard roles={['ADMIN']}><AdminSurveyPlaceholderPage type="activation"/></Guard>}/>
            <Route path="admin/survey/recap" element={<Guard roles={['ADMIN']}><AdminSurveyRecapPage/></Guard>}/>
            <Route path="admin/bank-survei" element={<Guard roles={['ADMIN']}><Navigate to="/admin/survey/bank-instrumen" replace/></Guard>}/>
            <Route path="admin/rekap-survei" element={<Guard roles={['ADMIN']}><Navigate to="/admin/survey/recap" replace/></Guard>}/>
            <Route path="admin/payment-verifications" element={<Guard roles={['ADMIN']}><AdminPaymentVerificationsPage/></Guard>}/>
            <Route path="admin/narasumber-verifications" element={<Guard roles={['ADMIN']}><AdminNarasumberVerificationsPage/></Guard>}/>
            <Route path="admin/certificates" element={<Guard roles={['ADMIN']}><AdminCertificatesRedirect/></Guard>}/>
            <Route path="admin/certificates/editor" element={<Guard roles={['ADMIN']}><AdminCertificatesEditorPage/></Guard>}/>
            <Route path="admin/certificates/published" element={<Guard roles={['ADMIN']}><AdminCertificatesPublishedPage/></Guard>}/>
            <Route path="my-certificates" element={<Guard roles={['DOSEN','NARASUMBER']}><MyCertificatesPage/></Guard>}/>
          </Route>
          <Route path="/certificates/verify/:token" element={<CertificateVerifyPage/>}/>
          <Route path="*" element={<CatchAllRedirect/>}/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
