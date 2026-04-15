import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from '../components/Dashboard';
import { Calendar as CalendarIcon, Clock, CheckCircle, XCircle, Plus, Search, X, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AppointmentManagement = () => {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showBookModal, setShowBookModal] = useState(false);
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [bookingData, setBookingData] = useState({ date: '', timeSlot: '', reason: '' });
    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [doctorSearch, setDoctorSearch] = useState('');
    const [patientSearch, setPatientSearch] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchAppointments = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/appointments');
            if (Array.isArray(res.data)) {
                setAppointments(res.data);
            } else {
                setAppointments([]);
            }
        } catch (err) {
            console.error(err);
            setAppointments([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchDoctors = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/doctors');
            if (Array.isArray(res.data)) {
                setDoctors(res.data);
            } else {
                setDoctors([]);
            }
        } catch (err) {
            console.error(err);
            setDoctors([]);
        }
    };

    const fetchPatients = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/patients');
            if (Array.isArray(res.data)) {
                setPatients(res.data);
            } else {
                setPatients([]);
            }
        } catch (err) {
            console.error(err);
            setPatients([]);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this appointment?')) return;
        try {
            await axios.delete(`http://localhost:5000/api/appointments/${id}`);
            fetchAppointments();
        } catch (err) {
            alert(err.response?.data?.msg || 'Failed to delete appointment');
        }
    };

    useEffect(() => {
        fetchAppointments();
        if (user?.role !== 'doctor') fetchDoctors();
        if (user?.role === 'admin') fetchPatients();
    }, [user?.role]);

    useEffect(() => {
        const pId = new URLSearchParams(window.location.search).get('patientId');
        if (pId && user?.role === 'admin' && patients.length > 0) {
            const p = patients.find(p => p.user?._id === pId);
            if (p) {
                setSelectedPatient(p.user);
                setShowBookModal(true);
            }
        }
    }, [user, patients]);

    const handleBook = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('http://localhost:5000/api/appointments', {
                doctor: selectedDoctor._id,
                patientId: selectedPatient?._id, // Admin booking for a user
                ...bookingData
            });

            setShowBookModal(false);
            setBookingData({ date: '', timeSlot: '', reason: '' });
            setSelectedDoctor(null);
            setSelectedPatient(null);
            setDoctorSearch('');
            setPatientSearch('');
            fetchAppointments();

            // Show bill information if available
            if (response.data.bill) {
                alert(
                    `✅ Appointment booked successfully!\n\n` +
                    `📄 Bill Created: ${response.data.bill.billNumber}\n` +
                    `💰 Amount: ₹${response.data.bill.totalAmount}\n` +
                    `📌 Status: ${response.data.bill.paymentStatus}\n\n` +
                    `Please complete payment to confirm the appointment.`
                );
            } else {
                alert(response.data.message || 'Appointment booked successfully!');
            }
        } catch (err) {
            alert(err.response?.data?.msg || 'Failed to book appointment');
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await axios.put(`http://localhost:5000/api/appointments/${id}/status`, { status });
            fetchAppointments();
        } catch (err) {
            alert(err.response?.data?.msg || 'Failed to update status');
        }
    };

    const filteredDoctors = (Array.isArray(doctors) ? doctors : []).filter(doc =>
        doc.user?.name?.toLowerCase().includes(doctorSearch.toLowerCase()) ||
        doc.specialization?.toLowerCase().includes(doctorSearch.toLowerCase())
    );

    const filteredPatients = (Array.isArray(patients) ? patients : []).filter(p =>
        p.user?.name?.toLowerCase().includes(patientSearch.toLowerCase()) ||
        p.phone?.includes(patientSearch)
    );

    const filteredAppointments = (Array.isArray(appointments) ? appointments : []).filter(app => {
        const doctorName = app.doctor?.user?.name || '';
        const patientName = app.patient?.name || '';
        return doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.reason?.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const getTimeSlots = (doctor, selectedDate) => {
        if (!doctor || !selectedDate || !Array.isArray(doctor.availability)) return [];

        const dateObj = new Date(selectedDate);
        const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });

        const dayAvailability = doctor.availability.filter(a => a.day === dayName);
        if (dayAvailability.length === 0) return [];

        let slots = [];
        dayAvailability.forEach(range => {
            let start = parseInt(range.startTime.split(':')[0]) * 60 + parseInt(range.startTime.split(':')[1]);
            let end = parseInt(range.endTime.split(':')[0]) * 60 + parseInt(range.endTime.split(':')[1]);

            for (let time = start; time < end; time += 30) {
                let hour = Math.floor(time / 60);
                let min = time % 60;
                let timeStr = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
                slots.push(timeStr);
            }
        });
        return slots;
    };

    return (
        <Dashboard>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h2>Appointment Schedule</h2>
                    <p style={{ color: 'var(--text-dim)' }}>Monitor all patient visits and doctor availability</p>
                </div>
                {(user?.role === 'patient' || user?.role === 'admin') && (
                    <button className="btn btn-primary" onClick={() => setShowBookModal(true)}>
                        <Plus size={18} /> Schedule Appointment
                    </button>
                )}
            </div>

            <div className="glass" style={{ padding: '20px', marginBottom: '30px', display: 'flex', gap: '15px' }}>
                <Search color="var(--text-dim)" />
                <input
                    type="text"
                    placeholder="Search appointments by name or reason..."
                    style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="glass" style={{ padding: '30px', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-dim)', textAlign: 'left' }}>
                            <th style={{ padding: '15px' }}>{user?.role === 'patient' ? 'Doctor' : 'Patient'}</th>
                            <th style={{ padding: '15px' }}>{user?.role === 'doctor' ? 'Phone' : user?.role === 'admin' ? 'Doctor' : 'Specialist'}</th>
                            <th style={{ padding: '15px' }}>Date & Time</th>
                            <th style={{ padding: '15px' }}>Status</th>
                            <th style={{ padding: '15px' }}>Reason</th>
                            {(user?.role === 'doctor' || user?.role === 'admin') && <th style={{ padding: '15px' }}>Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAppointments.map((app) => (
                            <tr key={app._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '15px' }}>{user?.role === 'patient' ? `Dr. ${app.doctor?.user?.name}` : app.patient?.name}</td>
                                <td style={{ padding: '15px' }}>
                                    {user?.role === 'doctor' ? (app.patient?.phone || 'N/A') :
                                        user?.role === 'admin' ? `Dr. ${app.doctor?.user?.name}` :
                                            app.doctor?.specialization}
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <CalendarIcon size={14} /> {new Date(app.date).toLocaleDateString()}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                                        <Clock size={14} /> {app.timeSlot}
                                    </div>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <span style={{
                                        padding: '4px 12px',
                                        borderRadius: '20px',
                                        fontSize: '0.8rem',
                                        background: app.status === 'Confirmed' ? 'rgba(16, 185, 129, 0.1)' : app.status === 'Pending' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                        color: app.status === 'Confirmed' ? '#10b981' : app.status === 'Pending' ? '#f59e0b' : '#ef4444'
                                    }}>
                                        {app.status}
                                    </span>
                                </td>
                                <td style={{ padding: '15px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {app.reason}
                                </td>
                                {(user?.role === 'doctor' || user?.role === 'admin') && (
                                    <td style={{ padding: '15px' }}>
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            {app.status === 'Pending' && (
                                                <>
                                                    <button onClick={() => handleStatusUpdate(app._id, 'Confirmed')} className="btn" style={{ padding: '5px 10px', fontSize: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                                        <CheckCircle size={14} /> Confirm
                                                    </button>
                                                    <button onClick={() => handleStatusUpdate(app._id, 'Cancelled')} className="btn" style={{ padding: '5px 10px', fontSize: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                                                        <XCircle size={14} /> Cancel
                                                    </button>
                                                </>
                                            )}
                                            {app.status === 'Confirmed' && (
                                                <button onClick={() => handleStatusUpdate(app._id, 'Cancelled')} className="btn" style={{ padding: '5px 10px', fontSize: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                                                    <XCircle size={14} /> Cancel
                                                </button>
                                            )}
                                            {user?.role === 'admin' && (
                                                <button
                                                    onClick={() => handleDelete(app._id)}
                                                    className="btn"
                                                    style={{ padding: '5px 10px', color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                                                    title="Delete Appointment"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showBookModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="glass" style={{ width: '90%', maxWidth: '900px', maxHeight: '90vh', padding: '40px', position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '30px' }}>
                        <button onClick={() => setShowBookModal(false)} style={{ position: 'absolute', top: '20px', right: '20px', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                            <X size={24} />
                        </button>

                        {/* Doctor Selection */}
                        <div style={{ borderRight: '1px solid var(--border)', paddingRight: '20px', overflowY: 'auto' }}>
                            <h3 style={{ marginBottom: '20px' }}>Choose Specialist</h3>
                            <div className="glass" style={{ padding: '10px 15px', marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <Search size={16} color="var(--text-dim)" />
                                <input
                                    type="text"
                                    placeholder="Search specialist..."
                                    value={doctorSearch}
                                    onChange={e => setDoctorSearch(e.target.value)}
                                    style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%', fontSize: '0.85rem' }}
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '450px', overflowY: 'auto' }}>
                                {filteredDoctors.map(doc => (
                                    <div
                                        key={doc._id}
                                        onClick={() => {
                                            setSelectedDoctor(doc);
                                            setBookingData(prev => ({ ...prev, timeSlot: '' }));
                                        }}
                                        className="glass"
                                        style={{
                                            padding: '15px',
                                            cursor: 'pointer',
                                            transition: '0.3s',
                                            border: selectedDoctor?._id === doc._id ? '1px solid var(--accent)' : '1px solid transparent',
                                            background: selectedDoctor?._id === doc._id ? 'rgba(var(--accent-rgb), 0.1)' : 'rgba(255,255,255,0.03)'
                                        }}
                                    >
                                        <p style={{ margin: 0, fontWeight: 'bold' }}>Dr. {doc.user?.name}</p>
                                        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-dim)' }}>{doc.specialization}</p>
                                        <p style={{ margin: '5px 0 0 0', fontSize: '0.8rem', color: 'var(--accent)' }}>Fee: ${doc.fee}</p>
                                    </div>
                                ))}
                                {filteredDoctors.length === 0 && (
                                    <p style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '20px', fontSize: '0.9rem' }}>
                                        {doctorSearch ? 'No specialists match your search' : 'No specialists available'}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Booking Details */}
                        <div style={{ overflowY: 'auto' }}>
                            <h3 style={{ marginBottom: '25px' }}>Visit Details</h3>
                            {user?.role === 'admin' && (
                                <div className="input-group" style={{ marginBottom: '25px' }}>
                                    <label>Assign to Patient</label>
                                    <div className="glass" style={{ padding: '8px 12px', marginBottom: '8px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                                        <Search size={14} color="var(--text-dim)" />
                                        <input
                                            type="text"
                                            placeholder="Find patient..."
                                            value={patientSearch}
                                            onChange={e => setPatientSearch(e.target.value)}
                                            style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%', fontSize: '0.8rem' }}
                                        />
                                    </div>
                                    <select
                                        value={selectedPatient?._id || ''}
                                        onChange={e => {
                                            const p = patients.find(p => p.user?._id === e.target.value);
                                            setSelectedPatient(p?.user || null);
                                        }}
                                        required
                                        style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px' }}
                                    >
                                        <option value="" style={{ background: '#1a1a1a' }}>Select Patient</option>
                                        {filteredPatients.map(p => (
                                            <option key={p._id} value={p.user?._id} style={{ background: '#1a1a1a' }}>
                                                {p.user?.name} ({p.phone || 'No Phone'})
                                            </option>
                                        ))}
                                        {filteredPatients.length === 0 && (
                                            <option disabled style={{ background: '#1a1a1a' }}>No patients found</option>
                                        )}
                                    </select>
                                </div>
                            )}
                            {selectedDoctor ? (
                                <form onSubmit={handleBook} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                            <div className="input-group">
                                                <label>Appointment Date</label>
                                                <input 
                                                    type="date" 
                                                    value={bookingData.date} 
                                                    onChange={e => setBookingData({ ...bookingData, date: e.target.value, timeSlot: '' })} 
                                                    required 
                                                    min={new Date().toISOString().split('T')[0]} 
                                                />
                                            </div>
                                            <div className="input-group">
                                                <label>Select Time Slot</label>
                                                <select 
                                                    value={bookingData.timeSlot} 
                                                    onChange={e => setBookingData({ ...bookingData, timeSlot: e.target.value })} 
                                                    required 
                                                    style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px' }}
                                                >
                                                    <option value="" disabled style={{ background: '#1a1a1a' }}>Select Time</option>
                                                    {getTimeSlots(selectedDoctor, bookingData.date).map(slot => (
                                                        <option key={slot} value={slot} style={{ background: '#1a1a1a' }}>{slot}</option>
                                                    ))}
                                                    {bookingData.date && getTimeSlots(selectedDoctor, bookingData.date).length === 0 && (
                                                        <option disabled style={{ background: '#1a1a1a' }}>No slots available this day</option>
                                                    )}
                                                    {!bookingData.date && (
                                                        <option disabled style={{ background: '#1a1a1a' }}>Please pick a date first</option>
                                                    )}
                                                </select>
                                                {bookingData.date && getTimeSlots(selectedDoctor, bookingData.date).length === 0 && (
                                                    <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: '5px' }}>
                                                        Doctor is not available on this day.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="input-group" style={{ marginTop: '20px' }}>
                                            <label>Reason for Visit</label>
                                            <textarea
                                                placeholder="Briefly describe your health concern..."
                                                value={bookingData.reason}
                                                onChange={e => setBookingData({ ...bookingData, reason: e.target.value })}
                                                required
                                                style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px', minHeight: '100px' }}
                                            />
                                        </div>
                                    </div>
                                    <div style={{ marginTop: '30px', padding: '20px 0', borderTop: '1px solid var(--border)' }}>
                                        {user?.role === 'admin' && !selectedPatient && (
                                            <p style={{ color: '#f59e0b', fontSize: '0.85rem', marginBottom: '15px' }}>⚠️ Please select a patient above to proceed</p>
                                        )}
                                        <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '15px', fontSize: '1.1rem', boxShadow: '0 4px 15px rgba(var(--accent-rgb), 0.3)' }} disabled={user?.role === 'admin' && !selectedPatient}>
                                            Confirm Reservation
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)', textAlign: 'center' }}>
                                    <div>
                                        <Search size={40} style={{ marginBottom: '15px', opacity: 0.5 }} />
                                        <p>Please select a specialist from the left <br /> to see available slots</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </Dashboard>
    );
};

export default AppointmentManagement;
