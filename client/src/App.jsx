import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router';
import Registration from './patientmodule/registration.jsx';
import Patient from './patientmodule/patient.jsx';
import DoctorList from './patientmodule/doctorList.jsx';

function RegisterPage() {
  const navigate = useNavigate();
  return <Registration onDone={(email) => navigate('/login', { state: { email } })} />;
}

function LoginPage({ setVerified }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const email = state?.email ?? '';

  return (
    <Patient
      initialEmail={email}
      initialMessage={email ? 'Registration successful. Click Send OTP.' : ''}
            onVerified={(verifiedEmail) => {
        setVerified(verifiedEmail);
        navigate('/doctors', { replace: true });
      }}
    />
  );
}

export default function App() {
  const [verified, setVerified] = useState(false);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage setVerified={setVerified} />} />
        <Route path="/doctors"
         element={verified ? <DoctorList email={verified} /> : <Navigate to="/login" replace />} /> 
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}