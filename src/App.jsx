import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HospitalProvider, useHospital } from './context/HospitalContext';
import LoginPage from './pages/LoginPage';
import PrescriptionRecordsPage from './pages/PrescriptionRecordsPage';
import InvestigationsPage from './pages/InvestigationsPage';
import IpdPatientsPage from './pages/IpdPatientsPage';

import ReceptionLayout from './pages/reception/ReceptionLayout';
import ReceptionOverview from './pages/reception/ReceptionOverview';
import NewPatientPage from './pages/reception/NewPatientPage';
import PatientListPage from './pages/reception/PatientListPage';
import WaitingListPage from './pages/reception/WaitingListPage';
import PaymentsPage from './pages/reception/PaymentsPage';

import DoctorLayout from './pages/doctor/DoctorLayout';
import DoctorOverview from './pages/doctor/DoctorOverview';
import LiveWaitingListPage from './pages/doctor/LiveWaitingListPage';
import PatientHistoryPage from './pages/doctor/PatientHistoryPage';
import PrescriptionBuilderPage from './pages/doctor/PrescriptionBuilderPage';
import MedicineManagementPage from './pages/doctor/MedicineManagementPage';

function ProtectedRoute({ allowedRole, children }) {
  const { auth, authLoading } = useHospital();
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-500">
        Verifying session...
      </div>
    );
  }
  if (!auth) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRole && auth.role !== allowedRole) {
    return (
      <Navigate
        to={auth.role === 'reception' ? '/reception' : '/doctor'}
        replace
      />
    );
  }
  return children;
}

function RootRedirect() {
  const { auth, authLoading } = useHospital();
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-500">
        Loading...
      </div>
    );
  }
  if (!auth) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={auth.role === 'reception' ? '/reception' : '/doctor'}
      replace
    />
  );
}

export default function App() {
  return (
    <HospitalProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Reception Dashboard Routes */}
          <Route
            path="/reception"
            element={
              <ProtectedRoute allowedRole="reception">
                <ReceptionLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ReceptionOverview />} />
            <Route path="new-patient" element={<NewPatientPage />} />
            <Route
              path="patients"
              element={
                <PatientListPage
                  categoryFilter="ALL"
                  title="Patient List"
                  subtitle="All registered OPD and Follow-up patients."
                />
              }
            />
            <Route path="waiting-list" element={<WaitingListPage />} />
            <Route
              path="opd-patients"
              element={
                <PatientListPage
                  categoryFilter="OPD"
                  title="OPD Patients"
                  subtitle="Outpatient department registrations and walk-in visits."
                />
              }
            />
            <Route path="ipd-patients" element={<IpdPatientsPage />} />
            <Route
              path="regular-patients"
              element={
                <PatientListPage
                  categoryFilter="Follow-up"
                  title="Follow-up Patients"
                  subtitle="Follow-up and recurring patients."
                />
              }
            />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="investigations" element={<InvestigationsPage />} />
            <Route path="prescriptions" element={<PrescriptionRecordsPage />} />
          </Route>

          {/* Doctor Dashboard Routes */}
          <Route
            path="/doctor"
            element={
              <ProtectedRoute allowedRole="doctor">
                <DoctorLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DoctorOverview />} />
            <Route path="waiting-list" element={<LiveWaitingListPage />} />
            <Route path="ipd-patients" element={<IpdPatientsPage />} />
            <Route path="patient-history" element={<PatientHistoryPage />} />
            <Route
              path="prescription-builder"
              element={<PrescriptionBuilderPage />}
            />
            <Route path="investigations" element={<InvestigationsPage />} />
            <Route path="medicines" element={<MedicineManagementPage />} />
            <Route path="prescriptions" element={<PrescriptionRecordsPage />} />
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </HospitalProvider>
  );
}
