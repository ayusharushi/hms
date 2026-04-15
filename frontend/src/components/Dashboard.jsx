import React from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Calendar, LogOut, UserCircle, FileText, DollarSign } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Dashboard = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [patientId, setPatientId] = React.useState(null);

    React.useEffect(() => {
        if (user?.role === 'patient') {
            const fetchPatientId = async () => {
                try {
                    const res = await axios.get('http://localhost:5000/api/patients/profile');
                    setPatientId(res.data.patientId);
                } catch (err) {
                    console.error('Error fetching patient ID:', err);
                }
            };
            fetchPatientId();
        }
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            {/* Sidebar */}
            <aside className="glass no-print" style={{ width: '280px', margin: '20px', padding: '30px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ marginBottom: '40px' }}>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ color: 'var(--accent)' }}>HMS</span> Dashboard
                    </h2>
                    {user?.role === 'patient' && patientId && (
                        <div style={{
                            marginTop: '10px',
                            padding: '8px 12px',
                            background: 'rgba(99, 102, 241, 0.1)',
                            borderRadius: '8px',
                            border: '1px solid rgba(99, 102, 241, 0.2)',
                            fontSize: '0.8rem'
                        }}>
                            <span style={{ color: 'var(--text-dim)', display: 'block', fontSize: '0.7rem' }}>PATIENT ID</span>
                            <span style={{ fontWeight: 'bold', fontFamily: 'monospace', color: 'var(--accent)' }}>{patientId}</span>
                        </div>
                    )}
                </div>

                <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {user?.role === 'admin' ? (
                        <>
                            <Link to="/dashboard" className="btn" style={{ justifyContent: 'flex-start', background: 'var(--primary-light)' }}>
                                <LayoutDashboard size={20} /> Overview
                            </Link>
                            <Link to="/doctors" className="btn" style={{ justifyContent: 'flex-start' }}>
                                <Users size={20} /> Doctors
                            </Link>
                            <Link to="/patients" className="btn" style={{ justifyContent: 'flex-start' }}>
                                <Users size={20} /> Patients
                            </Link>
                            <Link to="/appointments" className="btn" style={{ justifyContent: 'flex-start' }}>
                                <Calendar size={20} /> Appointments
                            </Link>
                            <Link to="/bills" className="btn" style={{ justifyContent: 'flex-start' }}>
                                <DollarSign size={20} /> Bills
                            </Link>
                        </>
                    ) : user?.role === 'doctor' ? (
                        <>
                            <Link to="/doctor-dashboard" className="btn" style={{ justifyContent: 'flex-start' }}>
                                <LayoutDashboard size={20} /> Dashboard
                            </Link>
                            <Link to="/appointments" className="btn" style={{ justifyContent: 'flex-start' }}>
                                <Calendar size={20} /> My Schedule
                            </Link>

                            <Link to="/prescriptions" className="btn" style={{ justifyContent: 'flex-start' }}>
                                <FileText size={20} /> History
                            </Link>
                            <Link to="/patients" className="btn" style={{ justifyContent: 'flex-start' }}>
                                <Users size={20} /> My Patients
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link to="/dashboard" className="btn" style={{ justifyContent: 'flex-start', background: 'var(--primary-light)' }}>
                                <LayoutDashboard size={20} /> My Portal
                            </Link>
                            <Link to="/prescriptions" className="btn" style={{ justifyContent: 'flex-start' }}>
                                <FileText size={20} /> My Prescriptions
                            </Link>
                            <Link to="/appointments" className="btn" style={{ justifyContent: 'flex-start' }}>
                                <Calendar size={20} /> My Appointments
                            </Link>
                            <Link to="/my-bills" className="btn" style={{ justifyContent: 'flex-start' }}>
                                <DollarSign size={20} /> My Bills
                            </Link>
                        </>
                    )}
                    <Link to="/profile" className="btn" style={{ justifyContent: 'flex-start' }}>
                        <UserCircle size={20} /> Profile
                    </Link>
                </nav>

                <button onClick={handleLogout} className="btn" style={{ justifyContent: 'flex-start', color: 'var(--error)', marginTop: '20px' }}>
                    <LogOut size={20} /> Logout
                </button>
            </aside>

            {/* Main Content */}
            <main className="printable-content" style={{ flex: 1, padding: '40px' }}>
                <header className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                    <div>
                        <h1>{user?.hospitalId ? 'Hospital Panel' : 'Healthcare Panel'}</h1>
                        <p style={{ color: 'var(--text-dim)' }}>Managing {user?.name || 'Healthcare'} profile</p>
                    </div>
                    <div className="glass" style={{ padding: '10px 20px', borderRadius: '30px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                            {user?.name?.charAt(0)}
                        </div>
                        <span>{user?.role}</span>
                    </div>
                </header>

                {children}
            </main>
        </div>
    );
};

export default Dashboard;
