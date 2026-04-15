import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from '../components/Dashboard';
import { UserPlus, Trash2, Search, X, Edit2 } from 'lucide-react';

const DoctorManagement = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentDoctorId, setCurrentDoctorId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        specialization: '',
        experience: '',
        qualifications: '',
        fee: ''
    });
    const [error, setError] = useState('');

    const fetchDoctors = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/doctors');
            setDoctors(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    const handleOpenAdd = () => {
        setEditMode(false);
        setCurrentDoctorId(null);
        setFormData({ name: '', email: '', password: '', specialization: '', experience: '', qualifications: '', fee: '' });
        setError('');
        setShowModal(true);
    };

    const handleOpenEdit = (doc) => {
        setEditMode(true);
        setCurrentDoctorId(doc._id);
        setFormData({
            name: doc.user?.name || '',
            email: doc.user?.email || '',
            password: '', // Password not editable for security
            specialization: doc.specialization,
            experience: doc.experience,
            qualifications: doc.qualifications,
            fee: doc.fee
        });
        setError('');
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editMode) {
                await axios.put(`http://localhost:5000/api/doctors/${currentDoctorId}`, formData);
            } else {
                await axios.post('http://localhost:5000/api/doctors/add', formData);
            }
            setShowModal(false);
            fetchDoctors();
        } catch (err) {
            setError(err.response?.data?.msg || 'Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this doctor?')) {
            try {
                await axios.delete(`http://localhost:5000/api/doctors/${id}`);
                fetchDoctors();
            } catch (err) {
                console.error(err);
                alert(err.response?.data?.msg || 'Failed to delete doctor');
            }
        }
    };

    const filteredDoctors = doctors.filter(doc =>
        doc.user?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.specialization.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Dashboard>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h2>Doctor Management</h2>
                    <p style={{ color: 'var(--text-dim)' }}>Add and manage doctors for your hospital</p>
                </div>
                <button className="btn btn-primary" onClick={handleOpenAdd}>
                    <UserPlus size={18} /> Add New Doctor
                </button>
            </div>

            <div className="glass" style={{ padding: '20px', marginBottom: '30px', display: 'flex', gap: '15px' }}>
                <Search color="var(--text-dim)" />
                <input
                    type="text"
                    placeholder="Search by name or specialization..."
                    style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="glass" style={{ padding: '30px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-dim)', textAlign: 'left' }}>
                            <th style={{ padding: '15px' }}>Doctor Name</th>
                            <th style={{ padding: '15px' }}>Specialization</th>
                            <th style={{ padding: '15px' }}>Experience</th>
                            <th style={{ padding: '15px' }}>Status</th>
                            <th style={{ padding: '15px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDoctors.map((doc) => (
                            <tr key={doc._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '15px' }}>{doc.user?.name}</td>
                                <td style={{ padding: '15px' }}>{doc.specialization}</td>
                                <td style={{ padding: '15px' }}>{doc.experience} Years</td>
                                <td style={{ padding: '15px' }}>
                                    <span style={{ padding: '4px 12px', borderRadius: '20px', background: '#064e3b', color: '#34d399', fontSize: '0.8rem' }}>Active</span>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button onClick={() => handleOpenEdit(doc)} style={{ background: 'transparent', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}>
                                            <Edit2 size={18} />
                                        </button>
                                        <button onClick={() => handleDelete(doc._id)} style={{ background: 'transparent', border: 'none', color: 'var(--error)', cursor: 'pointer' }}>
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredDoctors.length === 0 && !loading && (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-dim)' }}>No doctors found</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(5px)' }}>
                    <div className="glass" style={{ width: '90%', maxWidth: '600px', padding: '40px', position: 'relative' }}>
                        <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: '20px', right: '20px', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                            <X size={24} />
                        </button>
                        <h2 style={{ marginBottom: '10px' }}>{editMode ? 'Edit Doctor' : 'Add Doctor'}</h2>
                        <p style={{ color: 'var(--text-dim)', marginBottom: '30px' }}>{editMode ? 'Update doctor profile details' : 'Enter professional and account details'}</p>

                        {error && <p style={{ color: 'var(--error)', marginBottom: '15px' }}>{error}</p>}

                        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div className="input-group">
                                <label>Full Name</label>
                                <input type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div className="input-group">
                                <label>Email</label>
                                <input type="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                            </div>
                            <div className="input-group">
                                <label>Login Password {editMode && '(Leave blank to keep current)'}</label>
                                <input
                                    type="password"
                                    placeholder={editMode ? "••••••••" : ""}
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>
                            <div className="input-group">
                                <label>Specialization</label>
                                <select
                                    required
                                    style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px' }}
                                    value={formData.specialization}
                                    onChange={e => setFormData({ ...formData, specialization: e.target.value })}
                                >
                                    <option value="" disabled style={{ background: '#1a1a1a' }}>Select Specialty</option>
                                    <option value="Cardiology" style={{ background: '#1a1a1a' }}>Cardiology</option>
                                    <option value="Dermatology" style={{ background: '#1a1a1a' }}>Dermatology</option>
                                    <option value="ENT" style={{ background: '#1a1a1a' }}>ENT</option>
                                    <option value="Gastroenterology" style={{ background: '#1a1a1a' }}>Gastroenterology</option>
                                    <option value="General Medicine" style={{ background: '#1a1a1a' }}>General Medicine</option>
                                    <option value="Gynecology" style={{ background: '#1a1a1a' }}>Gynecology</option>
                                    <option value="Neurology" style={{ background: '#1a1a1a' }}>Neurology</option>
                                    <option value="Oncology" style={{ background: '#1a1a1a' }}>Oncology</option>
                                    <option value="Ophthalmology" style={{ background: '#1a1a1a' }}>Ophthalmology</option>
                                    <option value="Orthopedics" style={{ background: '#1a1a1a' }}>Orthopedics</option>
                                    <option value="Pediatrics" style={{ background: '#1a1a1a' }}>Pediatrics</option>
                                    <option value="Psychiatry" style={{ background: '#1a1a1a' }}>Psychiatry</option>
                                    <option value="Radiology" style={{ background: '#1a1a1a' }}>Radiology</option>
                                    <option value="Urology" style={{ background: '#1a1a1a' }}>Urology</option>
                                </select>
                            </div>
                            <div className="input-group">
                                <label>Experience (Years)</label>
                                <input type="number" required value={formData.experience} onChange={e => setFormData({ ...formData, experience: e.target.value })} />
                            </div>
                            <div className="input-group">
                                <label>Qualifications</label>
                                <select
                                    required
                                    style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px' }}
                                    value={formData.qualifications}
                                    onChange={e => setFormData({ ...formData, qualifications: e.target.value })}
                                >
                                    <option value="" disabled style={{ background: '#1a1a1a' }}>Select Qualification</option>
                                    <option value="MBBS" style={{ background: '#1a1a1a' }}>MBBS</option>
                                    <option value="MD" style={{ background: '#1a1a1a' }}>MD</option>
                                    <option value="MS" style={{ background: '#1a1a1a' }}>MS</option>
                                    <option value="DM" style={{ background: '#1a1a1a' }}>DM (Superspecialty)</option>
                                    <option value="MCh" style={{ background: '#1a1a1a' }}>MCh (Superspecialty)</option>
                                    <option value="DNB" style={{ background: '#1a1a1a' }}>DNB</option>
                                    <option value="BDS" style={{ background: '#1a1a1a' }}>BDS</option>
                                    <option value="MDS" style={{ background: '#1a1a1a' }}>MDS</option>
                                    <option value="BAMS" style={{ background: '#1a1a1a' }}>BAMS</option>
                                    <option value="BHMS" style={{ background: '#1a1a1a' }}>BHMS</option>
                                    <option value="PhD" style={{ background: '#1a1a1a' }}>PhD (Medical)</option>
                                    <option value="Fellowship" style={{ background: '#1a1a1a' }}>Fellowship</option>
                                </select>
                            </div>
                            <div className="input-group" style={{ gridColumn: editMode ? 'span 2' : 'auto' }}>
                                <label>Consultation Fee</label>
                                <input type="number" required value={formData.fee} onChange={e => setFormData({ ...formData, fee: e.target.value })} />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ gridColumn: 'span 2', padding: '12px', marginTop: '10px' }}>
                                {editMode ? 'Save Changes' : 'Register Doctor'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </Dashboard>
    );
};

export default DoctorManagement;
