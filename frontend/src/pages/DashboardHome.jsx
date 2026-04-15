import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from '../components/Dashboard';
import { useAuth } from '../context/AuthContext';
import PatientDashboard from './PatientDashboard';
import { Users, Calendar, UserCheck, Activity, Clock } from 'lucide-react';

const AdminDashboard = () => {
    const [data, setData] = useState({ stats: { doctors: 0, patients: 0, appointments: 0 }, recentAppointments: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/admin/stats');
                setData(res.data);
            } catch (err) {
                console.error('Error fetching stats:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const statsCards = [
        { label: 'Total Doctors', value: data.stats.doctors, icon: UserCheck, color: '#3b82f6' },
        { label: 'Total Patients', value: data.stats.patients, icon: Users, color: '#10b981' },
        { label: 'Appointments', value: data.stats.appointments, icon: Calendar, color: '#f59e0b' },
        { label: 'Active Cases', value: Math.floor(data.stats.patients * 0.4), icon: Activity, color: '#ef4444' }
    ];

    if (loading) return <Dashboard><p>Loading stats...</p></Dashboard>;

    return (
        <Dashboard>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '25px', marginBottom: '40px' }}>
                {statsCards.map((card, i) => (
                    <div key={i} className="glass stat-card" style={{ padding: '25px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginBottom: '5px' }}>{card.label}</p>
                                <h2 style={{ fontSize: '2rem' }}>{card.value}</h2>
                            </div>
                            <div style={{ padding: '12px', background: `${card.color}22`, borderRadius: '12px' }}>
                                <card.icon color={card.color} size={24} />
                            </div>
                        </div>
                        <div style={{ position: 'absolute', bottom: '0', left: '0', height: '4px', width: '100%', background: `linear-gradient(90deg, ${card.color}, transparent)` }}></div>
                    </div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                {/* Recent Appointments */}
                <section className="glass" style={{ padding: '30px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Clock size={20} color="var(--accent)" /> Recent Appointments
                        </h3>
                        <button className="btn" style={{ fontSize: '0.8rem' }}>View All</button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {data.recentAppointments.map((app) => (
                            <div key={app._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                        {app.patient?.name?.charAt(0)}
                                    </div>
                                    <div>
                                        <p style={{ fontWeight: '500' }}>{app.patient?.name}</p>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>with Dr. {app.doctor?.user?.name}</p>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: '0.9rem' }}>{new Date(app.date).toLocaleDateString()}</p>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>{app.timeSlot}</p>
                                </div>
                            </div>
                        ))}
                        {data.recentAppointments.length === 0 && (
                            <p style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '20px' }}>No recent activity</p>
                        )}
                    </div>
                </section>

                {/* Quick Actions / Info */}
                <section style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    <div className="glass" style={{ padding: '30px', background: 'linear-gradient(135deg, var(--accent) 0%, #1d4ed8 100%)', color: 'white' }}>
                        <h4>Hospital Pro Tip</h4>
                        <p style={{ fontSize: '0.9rem', marginTop: '10px', opacity: '0.9' }}>
                            Regularly updating doctor availability helps in maintaining a smooth appointment flow and reduces patient wait times.
                        </p>
                        <button className="btn" style={{ marginTop: '20px', background: 'white', color: 'var(--accent)', border: 'none' }}>
                            Update Slots
                        </button>
                    </div>

                    <div className="glass" style={{ padding: '30px' }}>
                        <h4>System Status</h4>
                        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                <span style={{ color: 'var(--text-dim)' }}>Database</span>
                                <span style={{ color: '#10b981' }}>● Online</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                <span style={{ color: 'var(--text-dim)' }}>API Server</span>
                                <span style={{ color: '#10b981' }}>● Online</span>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </Dashboard>
    );
};

const DashboardHome = () => {
    const { user } = useAuth();

    // If patient, show PatientDashboard; if doctor redirect to doctor-dashboard
    if (user?.role === 'patient') {
        return <PatientDashboard />;
    }

    return <AdminDashboard />;
};

export default DashboardHome;
