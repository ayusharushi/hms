import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Dashboard from '../components/Dashboard';
import { User, Phone, MapPin, Calendar, FileText, ArrowLeft, Clock } from 'lucide-react';

const PatientDetails = () => {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/patients/${id}`);
                setData(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    if (loading) return <Dashboard><p>Loading patient records...</p></Dashboard>;
    if (!data) return <Dashboard><p>Patient not found.</p></Dashboard>;

    const { patient, appointments, prescriptions } = data;

    return (
        <Dashboard>
            <div style={{ marginBottom: '30px' }}>
                <Link to="/patients" style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--accent)', textDecoration: 'none', marginBottom: '15px', fontSize: '0.9rem' }}>
                    <ArrowLeft size={16} /> Back to Records
                </Link>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <h2 style={{ marginBottom: '5px' }}>{patient.user?.name}</h2>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <p style={{ color: 'var(--text-dim)', margin: 0 }}>Official Patient ID:</p>
                            <span style={{
                                padding: '4px 10px',
                                background: 'rgba(99, 102, 241, 0.1)',
                                borderRadius: '6px',
                                fontSize: '0.9rem',
                                fontWeight: 'bold',
                                color: 'var(--accent)',
                                fontFamily: 'monospace'
                            }}>
                                {patient.patientId || 'N/A'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px' }}>
                {/* Left Column: Profile Info */}
                <section style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    <div className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>Profile Info</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                                    <User size={20} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', margin: 0 }}>Age / Gender</p>
                                    <p style={{ margin: 0 }}>{patient.calculatedAge || patient.age} years / {patient.gender}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
                                    <Calendar size={20} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', margin: 0 }}>Date of Birth</p>
                                    <p style={{ margin: 0 }}>{patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
                                    <FileText size={20} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', margin: 0 }}>Blood Group</p>
                                    <p style={{ margin: 0, fontWeight: 'bold', color: '#ef4444' }}>{patient.bloodGroup || 'Not Specified'}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                                    <Phone size={20} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', margin: 0 }}>Phone</p>
                                    <p style={{ margin: 0 }}>{patient.phone || 'N/A'}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                                    <MapPin size={20} />
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', margin: 0 }}>Address</p>
                                    <p style={{ margin: 0 }}>{patient.address || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Right Column: History */}
                <section style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    {/* Appointments */}
                    <div className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Calendar size={20} color="var(--accent)" /> Appointment History
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {appointments.map(app => (
                                <div key={app._id} style={{ padding: '15px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <p style={{ fontWeight: '500', margin: '0 0 5px 0' }}>Dr. {app.doctor?.user?.name}</p>
                                        <div style={{ display: 'flex', gap: '15px', fontSize: '0.85rem', color: 'var(--text-dim)' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Clock size={14} /> {new Date(app.date).toLocaleDateString()} at {app.timeSlot}</span>
                                        </div>
                                    </div>
                                    <span style={{
                                        padding: '5px 12px',
                                        borderRadius: '20px',
                                        fontSize: '0.75rem',
                                        fontWeight: 'bold',
                                        background: app.status === 'Completed' ? 'rgba(16, 185, 129, 0.1)' : app.status === 'Cancelled' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                        color: app.status === 'Completed' ? '#10b981' : app.status === 'Cancelled' ? '#ef4444' : '#f59e0b'
                                    }}>
                                        {app.status}
                                    </span>
                                </div>
                            ))}
                            {appointments.length === 0 && <p style={{ color: 'var(--text-dim)', textAlign: 'center' }}>No appointment records found.</p>}
                        </div>
                    </div>

                    {/* Prescriptions */}
                    <div className="glass" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <FileText size={20} color="var(--accent)" /> Medical Prescriptions
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                            {prescriptions.map(p => (
                                <div key={p._id} style={{ padding: '20px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 'bold' }}>{new Date(p.date).toLocaleDateString()}</span>
                                        <Link to={`/prescription/${p.appointment}`} style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>View Rx</Link>
                                    </div>
                                    <h5 style={{ margin: '0 0 5px 0' }}>{p.diagnosis}</h5>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-dim)' }}>by Dr. {p.doctor?.user?.name}</p>
                                </div>
                            ))}
                            {prescriptions.length === 0 && <p style={{ color: 'var(--text-dim)', textAlign: 'center', gridColumn: '1/-1' }}>No prescriptions found.</p>}
                        </div>
                    </div>
                </section>
            </div>
        </Dashboard>
    );
};

export default PatientDetails;
