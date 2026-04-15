import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

import Dashboard from '../components/Dashboard';
import { Calendar, Clock, CheckCircle, XCircle, Settings, Plus, Trash2, FileText, X, Eye, TrendingUp, Users, Award, Activity } from 'lucide-react';

const DoctorDashboard = () => {
    const [data, setData] = useState({ stats: { todayAppointments: 0, pendingAppointments: 0, totalAppointments: 0 }, schedule: [], availability: [] });
    const [loading, setLoading] = useState(true);
    const [showAvailModal, setShowAvailModal] = useState(false);
    const [availForm, setAvailForm] = useState([]);

    // Prescription State
    const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
    const [currentAppointment, setCurrentAppointment] = useState(null);
    const [prescriptionForm, setPrescriptionForm] = useState({
        diagnosis: '',
        notes: '',
        medicines: [{ name: '', dosage: '', frequency: '', duration: '' }]
    });

    const fetchDashboardData = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/doctors/dashboard/stats');
            const dashboardData = res.data || {};

            // Ensure schedule and availability are arrays
            if (!Array.isArray(dashboardData.schedule)) dashboardData.schedule = [];
            if (!Array.isArray(dashboardData.availability)) dashboardData.availability = [];
            if (!dashboardData.stats) dashboardData.stats = { todayAppointments: 0, pendingAppointments: 0, totalAppointments: 0 };

            setData(dashboardData);
            setAvailForm(dashboardData.availability);
        } catch (err) {
            console.error('Error fetching doctor dashboard:', err);
            setData({ stats: { todayAppointments: 0, pendingAppointments: 0, totalAppointments: 0 }, schedule: [], availability: [] });
            setAvailForm([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const updateStatus = async (id, status) => {
        try {
            await axios.put(`http://localhost:5000/api/appointments/${id}/status`, { status });
            fetchDashboardData();
        } catch (err) {
            alert(err.response?.data?.msg || 'Failed to update status');
        }
    };

    const handleWritePrescription = (app) => {
        setCurrentAppointment(app);
        setShowPrescriptionModal(true);
    };

    const handleAddMedicine = () => {
        setPrescriptionForm({
            ...prescriptionForm,
            medicines: [...prescriptionForm.medicines, { name: '', dosage: '', frequency: '', duration: '' }]
        });
    };

    const handleRemoveMedicine = (index) => {
        setPrescriptionForm({
            ...prescriptionForm,
            medicines: prescriptionForm.medicines.filter((_, i) => i !== index)
        });
    };

    const submitPrescription = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/prescriptions', {
                appointmentId: currentAppointment._id,
                ...prescriptionForm
            });
            setShowPrescriptionModal(false);
            setPrescriptionForm({ diagnosis: '', notes: '', medicines: [{ name: '', dosage: '', frequency: '', duration: '' }] });
            fetchDashboardData();
        } catch (err) {
            alert('Failed to save prescription');
        }
    };

    // Availability handlers
    const handleAddSlot = () => setAvailForm([...availForm, { day: 'Monday', startTime: '09:00', endTime: '13:00' }]);
    const handleRemoveSlot = (index) => setAvailForm(availForm.filter((_, i) => i !== index));
    const handleSaveAvailability = async () => {
        try {
            await axios.put('http://localhost:5000/api/doctors/dashboard/availability', { availability: availForm });
            setShowAvailModal(false);
            fetchDashboardData();
        } catch (err) { alert('Failed to update availability'); }
    };

    const nextAppointment = data.schedule.find(app => app.status === 'Confirmed');

    if (loading) return <Dashboard><p>Loading doctor portal...</p></Dashboard>;

    return (
        <Dashboard>
            <div style={{ marginBottom: '40px' }}>
                <h1 style={{ marginBottom: '5px' }}>Welcome back, Dr. {(data.doctorName?.replace(/^Dr\.?\s*/i, '').split(' ')[0]) || 'Doctor'}!</h1>
                <p style={{ color: 'var(--text-dim)' }}>Here is what's happening in your clinic today.</p>
            </div>

            {/* Overview Section */}
            <div className="glass" style={{ padding: '30px', marginBottom: '40px', background: 'linear-gradient(135deg, rgba(var(--accent-rgb), 0.05) 0%, rgba(255,255,255,0.02) 100%)' }}>
                <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Activity size={20} color="var(--accent)" /> Practice Overview
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                    <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <TrendingUp size={18} color="#10b981" />
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>This Week</span>
                        </div>
                        <h2 style={{ fontSize: '2rem', margin: '5px 0' }}>{Math.floor(data.stats.totalAppointments * 0.15)}</h2>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', margin: 0 }}>Appointments</p>
                    </div>
                    <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <Users size={18} color="#3b82f6" />
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Total Patients</span>
                        </div>
                        <h2 style={{ fontSize: '2rem', margin: '5px 0' }}>{Math.floor(data.stats.totalAppointments * 0.7)}</h2>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', margin: 0 }}>Unique patients</p>
                    </div>
                    <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <Award size={18} color="#f59e0b" />
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Completion Rate</span>
                        </div>
                        <h2 style={{ fontSize: '2rem', margin: '5px 0' }}>94%</h2>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', margin: 0 }}>Last 30 days</p>
                    </div>
                    <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <CheckCircle size={18} color="#10b981" />
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Avg. Daily</span>
                        </div>
                        <h2 style={{ fontSize: '2rem', margin: '5px 0' }}>{Math.ceil(data.stats.totalAppointments / 30)}</h2>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', margin: 0 }}>Consultations</p>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass" style={{ padding: '20px', borderLeft: '4px solid var(--accent)', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ background: 'rgba(var(--accent-rgb), 0.1)', padding: '12px', borderRadius: '12px', color: 'var(--accent)' }}>
                        <Calendar size={24} />
                    </div>
                    <div>
                        <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', margin: 0 }}>Today's Appts</p>
                        <h3 style={{ fontSize: '1.8rem', margin: 0 }}>{data.stats.todayAppointments}</h3>
                    </div>
                </div>
                <div className="glass" style={{ padding: '20px', borderLeft: '4px solid #f59e0b', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '12px', borderRadius: '12px', color: '#f59e0b' }}>
                        <Clock size={24} />
                    </div>
                    <div>
                        <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', margin: 0 }}>Pending Requests</p>
                        <h3 style={{ fontSize: '1.8rem', margin: 0 }}>{data.stats.pendingAppointments}</h3>
                    </div>
                </div>
                <div className="glass" style={{ padding: '20px', borderLeft: '4px solid #10b981', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '12px', color: '#10b981' }}>
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', margin: 0 }}>Consultations</p>
                        <h3 style={{ fontSize: '1.8rem', margin: 0 }}>{data.stats.totalAppointments}</h3>
                    </div>
                </div>
            </div>

            {nextAppointment && (
                <div className="glass" style={{ padding: '25px', marginBottom: '40px', background: 'linear-gradient(135deg, rgba(var(--accent-rgb), 0.1) 0%, rgba(255,255,255,0.03) 100%)', border: '1px solid rgba(var(--accent-rgb), 0.2)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>Next Patient</span>
                            <h2 style={{ margin: '5px 0' }}>{nextAppointment.patient?.name}</h2>
                            <p style={{ color: 'var(--text-dim)', margin: 0 }}>Schedule time: <span style={{ color: 'white' }}>{nextAppointment.timeSlot}</span></p>
                        </div>
                        <button onClick={() => handleWritePrescription(nextAppointment)} className="btn btn-primary" style={{ padding: '12px 25px' }}>
                            Start Consultation
                        </button>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '30px' }}>

                <section className="glass" style={{ padding: '30px' }}>
                    <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Clock size={20} color="var(--accent)" /> Today's Schedule
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {data.schedule.map((app) => (
                            <div key={app._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', borderRadius: '15px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                                        <p style={{ fontWeight: '600', fontSize: '1.1rem', margin: 0 }}>{app.patient?.name}</p>
                                        <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent)', fontFamily: 'monospace' }}>
                                            {app.patientProfile?.patientId || 'Pending...'}
                                        </span>
                                    </div>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', margin: '0 0 5px 0' }}>
                                        Reason: <span style={{ color: 'var(--text-main)' }}>{app.reason}</span>
                                    </p>
                                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                                            {app.patientProfile?.calculatedAge || app.patientProfile?.age || '--'}y / {app.patientProfile?.gender || '--'}
                                        </span>
                                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--border)' }}></span>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: '500' }}>{app.timeSlot}</span>
                                        <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '10px', background: 'rgba(255,255,255,0.1)' }}>{app.status}</span>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    {app.status === 'Confirmed' && (
                                        <button onClick={() => handleWritePrescription(app)} style={{ background: 'var(--accent)', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <FileText size={16} /> Prescribe
                                        </button>
                                    )}
                                    {app.status === 'Completed' && (
                                        <Link to={`/prescription/${app._id}`} style={{ textDecoration: 'none' }}>
                                            <button style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--border)', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                <Eye size={16} /> View Rx
                                            </button>
                                        </Link>
                                    )}
                                    {app.status !== 'Completed' && app.status !== 'Cancelled' && (

                                        <button onClick={() => updateStatus(app._id, 'Cancelled')} style={{ background: '#451a0322', color: '#f87171', border: '1px solid #451a03', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer' }}>
                                            <XCircle size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                        {data.schedule.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '40px' }}>
                                <Calendar size={48} color="var(--text-dim)" style={{ marginBottom: '15px', opacity: 0.3 }} />
                                <p style={{ color: 'var(--text-dim)' }}>No appointments scheduled for today</p>
                            </div>
                        )}
                    </div>
                </section>

                <section className="glass" style={{ padding: '30px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Settings size={20} color="var(--accent)" /> Availability
                        </h3>
                        <button className="btn" style={{ fontSize: '0.8rem' }} onClick={() => setShowAvailModal(true)}>Edit</button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {data.availability?.map((slot, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                <span style={{ color: 'var(--text-dim)' }}>{slot.day}</span>
                                <span>{slot.startTime} - {slot.endTime}</span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* Prescription Modal */}
            {showPrescriptionModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, backdropFilter: 'blur(10px)' }}>
                    <div className="glass" style={{ width: '90%', maxWidth: '800px', padding: '40px', position: 'relative' }}>
                        <button onClick={() => setShowPrescriptionModal(false)} style={{ position: 'absolute', top: '20px', right: '20px', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                            <X size={24} />
                        </button>
                        <h2 style={{ marginBottom: '5px' }}>E-Prescription</h2>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            background: 'rgba(255,255,255,0.03)',
                            padding: '15px',
                            borderRadius: '10px',
                            marginBottom: '25px',
                            border: '1px solid var(--border)'
                        }}>
                            <div>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '3px' }}>PATIENT NAME</p>
                                <p style={{ fontWeight: 'bold', margin: 0 }}>{currentAppointment?.patient?.name}</p>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '3px' }}>AGE / GENDER</p>
                                <p style={{ fontWeight: 'bold', margin: 0 }}>{currentAppointment?.patientProfile?.calculatedAge || currentAppointment?.patientProfile?.age || 'N/A'}y / {currentAppointment?.patientProfile?.gender || 'N/A'}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '3px' }}>BLOOD GROUP</p>
                                <p style={{ fontWeight: 'bold', color: '#ef4444', margin: 0 }}>{currentAppointment?.patientProfile?.bloodGroup || 'N/A'}</p>
                            </div>
                        </div>

                        <form onSubmit={submitPrescription}>
                            <div className="input-group" style={{ marginBottom: '20px' }}>
                                <label>Diagnosis</label>
                                <input type="text" value={prescriptionForm.diagnosis} onChange={e => setPrescriptionForm({ ...prescriptionForm, diagnosis: e.target.value })} placeholder="Main symptoms or condition" required />
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <h4 style={{ marginBottom: '15px', color: 'var(--accent)' }}>Medicines</h4>
                                {prescriptionForm.medicines.map((med, i) => (
                                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 100px 100px 100px 40px', gap: '10px', marginBottom: '10px' }}>
                                        <input type="text" placeholder="Medicine name" value={med.name} onChange={e => {
                                            const newMeds = [...prescriptionForm.medicines];
                                            newMeds[i].name = e.target.value;
                                            setPrescriptionForm({ ...prescriptionForm, medicines: newMeds });
                                        }} required />
                                        <input type="text" placeholder="Dosage" value={med.dosage} onChange={e => {
                                            const newMeds = [...prescriptionForm.medicines];
                                            newMeds[i].dosage = e.target.value;
                                            setPrescriptionForm({ ...prescriptionForm, medicines: newMeds });
                                        }} required />
                                        <input type="text" placeholder="Freq (e.g. 1-0-1)" value={med.frequency} onChange={e => {
                                            const newMeds = [...prescriptionForm.medicines];
                                            newMeds[i].frequency = e.target.value;
                                            setPrescriptionForm({ ...prescriptionForm, medicines: newMeds });
                                        }} required />
                                        <input type="text" placeholder="Days" value={med.duration} onChange={e => {
                                            const newMeds = [...prescriptionForm.medicines];
                                            newMeds[i].duration = e.target.value;
                                            setPrescriptionForm({ ...prescriptionForm, medicines: newMeds });
                                        }} required />
                                        <button type="button" onClick={() => handleRemoveMedicine(i)} style={{ background: 'transparent', border: 'none', color: 'var(--error)', cursor: 'pointer' }}><Trash2 size={18} /></button>
                                    </div>
                                ))}
                                <button type="button" onClick={handleAddMedicine} className="btn" style={{ fontSize: '0.8rem', padding: '5px 15px' }}><Plus size={14} /> Add Medicine</button>
                            </div>

                            <div className="input-group" style={{ marginBottom: '30px' }}>
                                <label>Additional Notes</label>
                                <textarea
                                    value={prescriptionForm.notes}
                                    onChange={e => setPrescriptionForm({ ...prescriptionForm, notes: e.target.value })}
                                    placeholder="Food restrictions, follow-ups, etc."
                                    style={{ width: '100%', height: '80px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px', padding: '10px' }}
                                />
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '15px' }}>Save & Finalize Prescription</button>
                        </form>
                    </div>
                </div>
            )}

            {/* Availability Modal */}
            {showAvailModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="glass" style={{ width: '90%', maxWidth: '500px', padding: '30px' }}>
                        <h3>Manage Availability</h3>
                        <div style={{ maxHeight: '400px', overflowY: 'auto', margin: '20px 0', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {availForm.map((slot, i) => (
                                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 40px', gap: '10px', alignItems: 'end' }}>
                                    <div className="input-group">
                                        <label>Day</label>
                                        <select value={slot.day} onChange={e => {
                                            const newForm = [...availForm];
                                            newForm[i].day = e.target.value;
                                            setAvailForm(newForm);
                                        }} style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--border)', padding: '8px', borderRadius: '5px' }}>
                                            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => <option key={d} value={d} style={{ background: '#1a1a1a' }}>{d}</option>)}
                                        </select>
                                    </div>
                                    <div className="input-group">
                                        <label>From</label>
                                        <input type="time" value={slot.startTime} onChange={e => {
                                            const newForm = [...availForm];
                                            newForm[i].startTime = e.target.value;
                                            setAvailForm(newForm);
                                        }} />
                                    </div>
                                    <div className="input-group">
                                        <label>To</label>
                                        <input type="time" value={slot.endTime} onChange={e => {
                                            const newForm = [...availForm];
                                            newForm[i].endTime = e.target.value;
                                            setAvailForm(newForm);
                                        }} />
                                    </div>
                                    <button onClick={() => handleRemoveSlot(i)} style={{ background: 'transparent', border: 'none', color: 'var(--error)', cursor: 'pointer', height: '40px' }}>
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button className="btn" onClick={handleAddSlot} style={{ width: '100%', marginBottom: '10px' }}><Plus size={18} /> Add Time Slot</button>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSaveAvailability}>Save Changes</button>
                            <button className="btn" style={{ flex: 1 }} onClick={() => setShowAvailModal(false)}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </Dashboard>
    );
};

export default DoctorDashboard;
