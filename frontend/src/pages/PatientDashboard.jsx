import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from '../components/Dashboard';
import { Link } from 'react-router-dom';
import { Calendar, FileText, Activity, Clock, User, Heart, Droplet, Plus, Eye, CheckCircle, XCircle, AlertCircle, TrendingUp, RefreshCw, Mail, Phone, MapPin } from 'lucide-react';

const PatientDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdate, setLastUpdate] = useState(new Date());

    const fetchData = async (isManualRefresh = false) => {
        setRefreshing(true);
        try {
            const [appointmentsRes, prescriptionsRes, profileRes] = await Promise.all([
                axios.get('http://localhost:5000/api/appointments'),
                axios.get('http://localhost:5000/api/prescriptions'),
                axios.get('http://localhost:5000/api/patients/profile')
            ]);

            setAppointments(appointmentsRes.data);
            setPrescriptions(prescriptionsRes.data);
            setProfile(profileRes.data);
            setLastUpdate(new Date());
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();

        // Auto-refresh every 10 seconds for "Live" experience
        const interval = setInterval(() => {
            fetchData();
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    const handleManualRefresh = () => {
        fetchData(true);
    };

    // Get next upcoming appointment
    const nextAppointment = appointments
        .filter(app => new Date(app.date) >= new Date() && app.status !== 'Cancelled')
        .sort((a, b) => new Date(a.date) - new Date(b.date))[0];

    // Get upcoming appointments (excluding the next one)
    const upcomingAppointments = appointments
        .filter(app => new Date(app.date) >= new Date() && app.status !== 'Cancelled')
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(1, 4);

    // Get past appointments
    const pastAppointments = appointments
        .filter(app => new Date(app.date) < new Date() || app.status === 'Completed')
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 3);

    // Get recent prescriptions
    const recentPrescriptions = prescriptions
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 3);

    // Calculate stats
    const totalAppointments = appointments.length;
    const completedAppointments = appointments.filter(a => a.status === 'Completed').length;
    const cancelledAppointments = appointments.filter(a => a.status === 'Cancelled').length;
    const pendingAppointments = appointments.filter(a => a.status === 'Pending').length;

    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed': return '#10b981';
            case 'Cancelled': return '#ef4444';
            case 'Pending': return '#f59e0b';
            default: return '#6b7280';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Completed': return CheckCircle;
            case 'Cancelled': return XCircle;
            case 'Pending': return AlertCircle;
            default: return Clock;
        }
    };

    if (loading) return <Dashboard><p>Loading your portal...</p></Dashboard>;

    return (
        <Dashboard>
            {/* Welcome Section */}
            <div className="glass" style={{ padding: '30px', marginBottom: '30px', background: 'linear-gradient(135deg, var(--accent) 0%, #1d4ed8 100%)', color: 'white' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                            <h2 style={{ margin: 0 }}>Welcome back, {profile?.user?.name || 'Patient'}!</h2>
                            <div style={{ display: 'flex', gap: '8px' }}>

                                <span style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '4px 10px',
                                    background: 'rgba(16, 185, 129, 0.2)',
                                    borderRadius: '20px',
                                    fontSize: '0.65rem',
                                    fontWeight: 'bold',
                                    color: '#4ade80',
                                    letterSpacing: '1px',
                                    border: '1px solid rgba(74, 222, 128, 0.3)'
                                }}>
                                    <span className="pulse-dot"></span> LIVE
                                </span>
                            </div>
                        </div>
                        <p style={{ opacity: 0.9 }}>Your personal health portal - Track appointments, prescriptions, and health records</p>
                        <p style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {refreshing ? (
                                <><RefreshCw size={12} className="spin" /> Syncing records...</>
                            ) : (
                                <>🔄 Last updated: {lastUpdate.toLocaleTimeString()} • Auto-refreshes Every 10s</>
                            )}
                        </p>
                    </div>
                    <button
                        onClick={handleManualRefresh}
                        className="btn"
                        style={{
                            background: 'rgba(255,255,255,0.2)',
                            border: '1px solid rgba(255,255,255,0.3)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                        disabled={refreshing}
                    >
                        <RefreshCw size={16} className={refreshing ? 'spin' : ''} />
                        {refreshing ? 'Refreshing...' : 'Refresh'}
                    </button>
                </div>
            </div>

            {/* Next Appointment Highlight */}
            {nextAppointment && (
                <div className="glass" style={{ padding: '25px', marginBottom: '30px', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.05) 100%)', border: '2px solid #10b981' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <p style={{ fontSize: '0.85rem', color: '#10b981', fontWeight: 'bold', marginBottom: '8px' }}>
                                ⏰ NEXT APPOINTMENT
                            </p>
                            <h3 style={{ marginBottom: '8px' }}>Dr. {nextAppointment.doctor?.user?.name}</h3>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-dim)', marginBottom: '4px' }}>
                                {nextAppointment.doctor?.specialization}
                            </p>
                            <p style={{ fontSize: '0.9rem', color: 'var(--accent)', fontWeight: 'bold' }}>
                                📅 {new Date(nextAppointment.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} at {nextAppointment.timeSlot}
                            </p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ padding: '15px', background: 'rgba(16, 185, 129, 0.2)', borderRadius: '12px', marginBottom: '10px' }}>
                                <Calendar size={32} color="#10b981" />
                            </div>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                                {Math.ceil((new Date(nextAppointment.date) - new Date()) / (1000 * 60 * 60 * 24))} days away
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '30px' }}>
                {/* Left Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    {/* Upcoming Appointments */}
                    <section className="glass" style={{ padding: '30px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Calendar size={20} color="var(--accent)" /> Upcoming Appointments
                            </h3>
                            <Link to="/appointments" className="btn" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>
                                <Plus size={16} /> Book New
                            </Link>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {upcomingAppointments.length > 0 ? (
                                upcomingAppointments.map((app) => {
                                    const StatusIcon = getStatusIcon(app.status);
                                    return (
                                        <div key={app._id} style={{ padding: '15px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
                                                <div style={{ flex: 1 }}>
                                                    <p style={{ fontWeight: '500', marginBottom: '5px' }}>Dr. {app.doctor?.user?.name}</p>
                                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                                                        {app.doctor?.specialization}
                                                    </p>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <p style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 'bold' }}>
                                                        {new Date(app.date).toLocaleDateString()}
                                                    </p>
                                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{app.timeSlot}</p>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                                                <StatusIcon size={14} color={getStatusColor(app.status)} />
                                                <span style={{ fontSize: '0.75rem', color: getStatusColor(app.status) }}>{app.status}</span>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-dim)' }}>
                                    <Calendar size={48} style={{ opacity: 0.3, margin: '0 auto 15px' }} />
                                    <p>No upcoming appointments</p>
                                    <Link to="/appointments" className="btn btn-primary" style={{ marginTop: '15px' }}>
                                        <Plus size={16} /> Book Appointment
                                    </Link>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Appointment History */}
                    <section className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <TrendingUp size={20} color="var(--accent)" /> Recent History
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {pastAppointments.length > 0 ? (
                                pastAppointments.map((app) => {
                                    const StatusIcon = getStatusIcon(app.status);
                                    return (
                                        <div key={app._id} style={{ padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <p style={{ fontSize: '0.85rem', fontWeight: '500' }}>Dr. {app.doctor?.user?.name}</p>
                                                <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                                                    {new Date(app.date).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <StatusIcon size={14} color={getStatusColor(app.status)} />
                                                <span style={{ fontSize: '0.75rem', color: getStatusColor(app.status) }}>{app.status}</span>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', textAlign: 'center', padding: '20px' }}>
                                    No appointment history
                                </p>
                            )}
                        </div>
                        {pastAppointments.length > 0 && (
                            <Link to="/appointments" style={{ display: 'block', textAlign: 'center', marginTop: '15px', fontSize: '0.85rem', color: 'var(--accent)' }}>
                                View All History →
                            </Link>
                        )}
                    </section>
                </div>

                {/* Right Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>


                    {/* Recent Prescriptions */}
                    <div className="glass" style={{ padding: '25px' }}>
                        <h4 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FileText size={18} color="var(--accent)" /> Recent Prescriptions
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {recentPrescriptions.length > 0 ? (
                                recentPrescriptions.map((rx) => (
                                    <div key={rx._id} style={{ padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                                            <div style={{ flex: 1 }}>
                                                <p style={{ fontSize: '0.85rem', fontWeight: '500' }}>Dr. {rx.doctor?.user?.name}</p>
                                                <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '4px' }}>
                                                    {new Date(rx.date).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <Link to={`/prescription/${rx.appointment}`} style={{ color: 'var(--accent)' }}>
                                                <Eye size={16} />
                                            </Link>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', padding: '6px', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '4px' }}>
                                            <FileText size={12} color="#8b5cf6" />
                                            <span style={{ fontSize: '0.75rem', color: '#8b5cf6' }}>
                                                {rx.medicines?.length || 0} medicine(s)
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', textAlign: 'center', padding: '20px' }}>
                                    No prescriptions yet
                                </p>
                            )}
                        </div>
                        {recentPrescriptions.length > 0 && (
                            <Link to="/prescriptions" style={{ display: 'block', textAlign: 'center', marginTop: '15px', fontSize: '0.85rem', color: 'var(--accent)' }}>
                                View All →
                            </Link>
                        )}
                    </div>

                    {/* Health Tip */}
                    <div className="glass" style={{ padding: '25px', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.05) 100%)' }}>
                        <h4 style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Heart size={18} color="#10b981" /> Health Tip
                        </h4>
                        <p style={{ fontSize: '0.85rem', lineHeight: '1.6', color: 'var(--text-dim)' }}>
                            Regular health checkups help in early detection of potential health issues. Schedule your annual checkup today!
                        </p>
                    </div>

                    {/* Quick Stats */}
                    <div className="glass" style={{ padding: '25px' }}>
                        <h4 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Activity size={18} color="var(--accent)" /> Quick Stats
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Total Appointments</span>
                                <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>{totalAppointments}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Completed</span>
                                <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#10b981' }}>{completedAppointments}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Cancelled</span>
                                <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#ef4444' }}>{cancelledAppointments}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Dashboard>
    );
};

export default PatientDashboard;
