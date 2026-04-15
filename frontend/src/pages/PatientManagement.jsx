import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Dashboard from '../components/Dashboard';
import { Search, Eye, Plus, UserPlus, X, Edit2, Calendar, Trash2 } from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const PatientManagement = () => {
    const { user } = useAuth();
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [patientForm, setPatientForm] = useState({
        name: '', email: '', password: '', dateOfBirth: '', gender: 'Male', bloodGroup: 'Unknown', phone: '', address: ''
    });
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState(null);

    const fetchPatients = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/patients');
            setPatients(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatients();
    }, []);

    const handleAddPatient = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/patients/add', patientForm);
            setShowAddModal(false);
            setPatientForm({ name: '', email: '', password: '', dateOfBirth: '', gender: 'Male', bloodGroup: 'Unknown', phone: '', address: '' });
            fetchPatients();
        } catch (err) {
            alert(err.response?.data?.msg || 'Failed to add patient');
        }
    };

    const handleEdit = (p) => {
        setSelectedPatient(p);
        setPatientForm({
            name: p.user?.name || '',
            email: p.user?.email || '',
            password: '',
            dateOfBirth: p.dateOfBirth ? new Date(p.dateOfBirth).toISOString().split('T')[0] : '',
            gender: p.gender || 'Male',
            bloodGroup: p.bloodGroup || 'Unknown',
            phone: p.phone || '',
            address: p.address || ''
        });
        setShowEditModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this patient and their login account?')) return;
        try {
            await axios.delete(`http://localhost:5000/api/patients/${id}`);
            fetchPatients();
        } catch (err) {
            alert(err.response?.data?.msg || 'Failed to delete patient');
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`http://localhost:5000/api/patients/${selectedPatient._id}`, patientForm);
            setShowEditModal(false);
            setPatientForm({ name: '', email: '', password: '', dateOfBirth: '', gender: 'Male', bloodGroup: 'Unknown', phone: '', address: '' });
            setSelectedPatient(null);
            fetchPatients();
        } catch (err) {
            alert(err.response?.data?.msg || 'Failed to update patient');
        }
    };

    const filteredPatients = patients.filter(p =>
        (p.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.phone || '').includes(searchTerm) ||
        (p.patientId || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Dashboard>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h2>Patient Records</h2>
                    <p style={{ color: 'var(--text-dim)' }}>View and manage patient history for your hospital</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                    <UserPlus size={18} /> New Registration
                </button>
            </div>

            <div className="glass" style={{ padding: '20px', marginBottom: '30px', display: 'flex', gap: '15px' }}>
                <Search color="var(--text-dim)" />
                <input
                    type="text"
                    placeholder="Search by name, phone, or patient ID..."
                    style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="glass" style={{ padding: '30px', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-dim)', textAlign: 'left' }}>
                            <th style={{ padding: '15px' }}>Patient ID</th>
                            <th style={{ padding: '15px' }}>Patient Name</th>
                            <th style={{ padding: '15px' }}>Contact</th>
                            <th style={{ padding: '15px' }}>Date of Birth</th>
                            <th style={{ padding: '15px' }}>Age/Gender</th>
                            <th style={{ padding: '15px' }}>Blood Group</th>
                            <th style={{ padding: '15px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPatients.map((p) => (
                            <tr key={p._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '15px' }}>
                                    <span style={{ fontFamily: 'monospace', fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--accent)' }}>
                                        {p.patientId || 'N/A'}
                                    </span>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ width: '35px', height: '35px', borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                            {p.user?.name?.charAt(0) || 'P'}
                                        </div>
                                        <div>
                                            <p style={{ margin: 0, fontWeight: '500' }}>{p.user?.name}</p>
                                            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-dim)' }}>{p.user?.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td style={{ padding: '15px' }}>{p.phone || 'N/A'}</td>
                                <td style={{ padding: '15px' }}>
                                    {p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString() : 'N/A'}
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{p.calculatedAge || p.age || '--'}</span>
                                        <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>/</span>
                                        <span style={{
                                            padding: '2px 8px',
                                            borderRadius: '4px',
                                            fontSize: '0.75rem',
                                            background: p.gender === 'Female' ? 'rgba(236, 72, 153, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                                            color: p.gender === 'Female' ? '#ec4899' : '#3b82f6'
                                        }}>{p.gender || 'Other'}</span>
                                    </div>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <span style={{
                                        padding: '4px 10px',
                                        borderRadius: '6px',
                                        background: 'rgba(239, 68, 68, 0.1)',
                                        color: '#ef4444',
                                        fontSize: '0.8rem',
                                        fontWeight: 'bold',
                                        border: '1px solid rgba(239, 68, 68, 0.2)'
                                    }}>
                                        {p.bloodGroup || 'N/A'}
                                    </span>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <Link to={`/patients/${p._id}`} style={{ textDecoration: 'none' }}>
                                            <button className="btn" style={{ padding: '6px 12px', fontSize: '0.8rem', gap: '5px' }}>
                                                <Eye size={16} /> History
                                            </button>
                                        </Link>
                                        {user?.role === 'admin' && (
                                            <Link to={`/appointments?patientId=${p.user?._id}`} style={{ textDecoration: 'none' }}>
                                                <button className="btn" style={{ padding: '6px 12px', fontSize: '0.8rem', gap: '5px', background: 'rgba(124, 58, 237, 0.1)', color: '#a78bfa', border: '1px solid rgba(124, 58, 237, 0.2)' }}>
                                                    <Calendar size={16} /> Book
                                                </button>
                                            </Link>
                                        )}
                                        {user?.role === 'admin' && (
                                            <button className="btn" style={{ padding: '6px 12px', fontSize: '0.8rem', gap: '5px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }} onClick={() => handleDelete(p._id)}>
                                                <Trash2 size={16} /> Delete
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredPatients.length === 0 && !loading && (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-dim)' }}>No patients registered</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add Patient Modal */}
            {showAddModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="glass" style={{ width: '90%', maxWidth: '700px', padding: '40px', position: 'relative' }}>
                        <button onClick={() => { setShowAddModal(false); setPatientForm({ name: '', email: '', password: '', dateOfBirth: '', gender: 'Male', bloodGroup: 'Unknown', phone: '', address: '' }); }} style={{ position: 'absolute', top: '20px', right: '20px', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                            <X size={24} />
                        </button>
                        <h3 style={{ marginBottom: '30px' }}>Patient Registration</h3>

                        <form onSubmit={handleAddPatient}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                <div className="input-group">
                                    <label>Full Name</label>
                                    <input type="text" placeholder="John Doe" value={patientForm.name} onChange={e => setPatientForm({ ...patientForm, name: e.target.value })} required />
                                </div>
                                <div className="input-group">
                                    <label>Email Address</label>
                                    <input type="email" placeholder="john@example.com" value={patientForm.email} onChange={e => setPatientForm({ ...patientForm, email: e.target.value })} required />
                                </div>
                                <div className="input-group">
                                    <label>Password</label>
                                    <input type="password" placeholder="••••••••" value={patientForm.password} onChange={e => setPatientForm({ ...patientForm, password: e.target.value })} required />
                                </div>
                                <div className="input-group">
                                    <label>Phone Number</label>
                                    <input type="tel" placeholder="+1 234 567 890" value={patientForm.phone} onChange={e => setPatientForm({ ...patientForm, phone: e.target.value })} required />
                                </div>
                                <div className="input-group">
                                    <label>Date of Birth</label>
                                    <input type="date" value={patientForm.dateOfBirth} onChange={e => setPatientForm({ ...patientForm, dateOfBirth: e.target.value })} required max={new Date().toISOString().split('T')[0]} />
                                </div>
                                <div className="input-group">
                                    <label>Gender</label>
                                    <select value={patientForm.gender} onChange={e => setPatientForm({ ...patientForm, gender: e.target.value })} style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px' }}>
                                        <option value="Male" style={{ background: '#1a1a1a' }}>Male</option>
                                        <option value="Female" style={{ background: '#1a1a1a' }}>Female</option>
                                        <option value="Other" style={{ background: '#1a1a1a' }}>Other</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label>Blood Group</label>
                                    <select value={patientForm.bloodGroup} onChange={e => setPatientForm({ ...patientForm, bloodGroup: e.target.value })} required style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px' }}>
                                        <option value="Unknown" style={{ background: '#1a1a1a' }}>Unknown</option>
                                        <option value="A+" style={{ background: '#1a1a1a' }}>A+</option>
                                        <option value="A-" style={{ background: '#1a1a1a' }}>A-</option>
                                        <option value="B+" style={{ background: '#1a1a1a' }}>B+</option>
                                        <option value="B-" style={{ background: '#1a1a1a' }}>B-</option>
                                        <option value="AB+" style={{ background: '#1a1a1a' }}>AB+</option>
                                        <option value="AB-" style={{ background: '#1a1a1a' }}>AB-</option>
                                        <option value="O+" style={{ background: '#1a1a1a' }}>O+</option>
                                        <option value="O-" style={{ background: '#1a1a1a' }}>O-</option>
                                    </select>
                                </div>
                                <div className="input-group" style={{ gridColumn: 'span 2' }}>
                                    <label>Address</label>
                                    <input type="text" placeholder="City, Country" value={patientForm.address} onChange={e => setPatientForm({ ...patientForm, address: e.target.value })} />
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '15px' }}>Complete Registration</button>
                        </form>
                    </div>
                </div>
            )}
            {/* Edit Patient Modal */}
            {showEditModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="glass" style={{ width: '90%', maxWidth: '700px', padding: '40px', position: 'relative' }}>
                        <button onClick={() => { setShowEditModal(false); setSelectedPatient(null); setPatientForm({ name: '', email: '', password: '', dateOfBirth: '', gender: 'Male', bloodGroup: 'Unknown', phone: '', address: '' }); }} style={{ position: 'absolute', top: '20px', right: '20px', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                            <X size={24} />
                        </button>
                        <h3 style={{ marginBottom: '5px' }}>Update Patient Data</h3>
                        {selectedPatient?.patientId && (
                            <p style={{
                                marginBottom: '25px',
                                color: 'var(--accent)',
                                fontFamily: 'monospace',
                                fontWeight: 'bold'
                            }}>
                                ID: {selectedPatient.patientId}
                            </p>
                        )}

                        <form onSubmit={handleUpdate}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                <div className="input-group">
                                    <label>Full Name</label>
                                    <input type="text" value={patientForm.name} onChange={e => setPatientForm({ ...patientForm, name: e.target.value })} required />
                                </div>
                                <div className="input-group">
                                    <label>Email Address (Read Only)</label>
                                    <input type="email" value={patientForm.email} readOnly style={{ opacity: 0.6 }} />
                                </div>
                                <div className="input-group">
                                    <label>New Password (Leave blank to keep current)</label>
                                    <input type="password" placeholder="••••••••" value={patientForm.password} onChange={e => setPatientForm({ ...patientForm, password: e.target.value })} />
                                </div>
                                <div className="input-group">
                                    <label>Phone Number</label>
                                    <input type="tel" value={patientForm.phone} onChange={e => setPatientForm({ ...patientForm, phone: e.target.value })} required />
                                </div>
                                <div className="input-group">
                                    <label>Date of Birth</label>
                                    <input type="date" value={patientForm.dateOfBirth} onChange={e => setPatientForm({ ...patientForm, dateOfBirth: e.target.value })} required max={new Date().toISOString().split('T')[0]} />
                                </div>
                                <div className="input-group">
                                    <label>Gender</label>
                                    <select value={patientForm.gender} onChange={e => setPatientForm({ ...patientForm, gender: e.target.value })} style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px' }}>
                                        <option value="Male" style={{ background: '#1a1a1a' }}>Male</option>
                                        <option value="Female" style={{ background: '#1a1a1a' }}>Female</option>
                                        <option value="Other" style={{ background: '#1a1a1a' }}>Other</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label>Blood Group</label>
                                    <select value={patientForm.bloodGroup} onChange={e => setPatientForm({ ...patientForm, bloodGroup: e.target.value })} required style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px' }}>
                                        <option value="Unknown" style={{ background: '#1a1a1a' }}>Unknown</option>
                                        <option value="A+" style={{ background: '#1a1a1a' }}>A+</option>
                                        <option value="A-" style={{ background: '#1a1a1a' }}>A-</option>
                                        <option value="B+" style={{ background: '#1a1a1a' }}>B+</option>
                                        <option value="B-" style={{ background: '#1a1a1a' }}>B-</option>
                                        <option value="AB+" style={{ background: '#1a1a1a' }}>AB+</option>
                                        <option value="AB-" style={{ background: '#1a1a1a' }}>AB-</option>
                                        <option value="O+" style={{ background: '#1a1a1a' }}>O+</option>
                                        <option value="O-" style={{ background: '#1a1a1a' }}>O-</option>
                                    </select>
                                </div>
                                <div className="input-group" style={{ gridColumn: 'span 2' }}>
                                    <label>Address</label>
                                    <input type="text" value={patientForm.address} onChange={e => setPatientForm({ ...patientForm, address: e.target.value })} />
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '15px' }}>Save Changes</button>
                        </form>
                    </div>
                </div>
            )}
        </Dashboard>
    );
};

export default PatientManagement;
