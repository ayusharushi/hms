import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardHome from './pages/DashboardHome';
import DoctorManagement from './pages/DoctorManagement';
import PatientManagement from './pages/PatientManagement';
import AppointmentManagement from './pages/AppointmentManagement';
import DoctorDashboard from './pages/DoctorDashboard';
import Profile from './pages/Profile';
import PrescriptionView from './pages/PrescriptionView';
import PrescriptionList from './pages/PrescriptionList';
import PatientDetails from './pages/PatientDetails';
import PatientDashboard from './pages/PatientDashboard';
import BillManagement from './pages/BillManagement';
import BillInvoice from './pages/BillInvoice';
import MyBills from './pages/MyBills';

function App() {
    return (
        <AuthProvider>
            <Router>
                <Navbar />
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/dashboard" element={<DashboardHome />} />
                    <Route path="/doctors" element={<DoctorManagement />} />
                    <Route path="/patients" element={<PatientManagement />} />
                    <Route path="/patients/:id" element={<PatientDetails />} />
                    <Route path="/patient-dashboard" element={<PatientDashboard />} />
                    <Route path="/appointments" element={<AppointmentManagement />} />
                    <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/prescription/:appointmentId" element={<PrescriptionView />} />
                    <Route path="/prescriptions" element={<PrescriptionList />} />
                    <Route path="/bills" element={<BillManagement />} />
                    <Route path="/bill/:id" element={<BillInvoice />} />
                    <Route path="/my-bills" element={<MyBills />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
