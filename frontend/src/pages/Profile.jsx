import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from '../components/Dashboard';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Award, Briefcase, DollarSign, Save, Phone, MapPin, Activity, Upload, Image as ImageIcon } from 'lucide-react';

const Profile = () => {
    const { user: loggedUser } = useAuth();
    const [formData, setFormData] = useState({
        name: '', email: '', specialization: '', experience: '', qualifications: '', fee: '',
        age: '', gender: 'Male', bloodGroup: '', phone: '', address: '', upiId: '', patientId: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState({ type: '', text: '' });
    const [signature, setSignature] = useState(null);
    const [signaturePreview, setSignaturePreview] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const endpoint = loggedUser?.role === 'doctor' ? '/api/doctors/profile' : '/api/patients/profile';
                const res = await axios.get(`http://localhost:5000${endpoint}`);
                const data = res.data;

                setFormData({
                    name: data.user?.name || '',
                    email: data.user?.email || '',
                    specialization: data.specialization || '',
                    experience: data.experience || '',
                    qualifications: data.qualifications || '',
                    fee: data.fee || '',
                    dateOfBirth: data.dateOfBirth || '',
                    age: data.calculatedAge || data.age || '',
                    gender: data.gender || 'Male',
                    bloodGroup: data.bloodGroup || '',
                    phone: data.phone || '',
                    address: data.address || '',
                    upiId: data.user?.upiId || '',
                    patientId: data.patientId || ''
                });
                // Set existing signature if available
                if (data.signature) {
                    setSignaturePreview(data.signature);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [loggedUser?.role]);

    const handleSignatureUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Clear previous messages
            setMsg({ type: '', text: '' });

            // Validate file type
            if (!file.type.startsWith('image/')) {
                setMsg({ type: 'error', text: 'Please upload an image file' });
                return;
            }
            // Validate file size (max 2MB)
            if (file.size > 2 * 1024 * 1024) {
                setMsg({ type: 'error', text: 'Image size should be less than 2MB' });
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setSignature(reader.result);
                setSignaturePreview(reader.result);
                setMsg({ type: 'success', text: 'Signature loaded! Click "Save Profile" to upload.' });
            };
            reader.onerror = () => {
                setMsg({ type: 'error', text: 'Failed to read image file' });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMsg({ type: '', text: '' });
        try {
            const payload = { ...formData };

            // Add signature to payload if doctor and signature exists
            if (loggedUser?.role === 'doctor' && signature) {
                payload.signature = signature;
            }

            if (loggedUser?.role === 'patient') {
                await axios.post('http://localhost:5000/api/patients', payload);
            } else if (loggedUser?.role === 'doctor') {
                await axios.put('http://localhost:5000/api/doctors/profile', payload);
            } else if (loggedUser?.role === 'admin') {
                // Update admin profile (name, email, upiId)
                await axios.put('http://localhost:5000/api/auth/profile', {
                    name: payload.name,
                    email: payload.email,
                    upiId: payload.upiId
                });
            }

            setMsg({ type: 'success', text: 'Profile updated successfully!' });
            setSignature(null); // Clear signature state after successful upload
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.msg || 'Update failed' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <Dashboard><p>Loading profile...</p></Dashboard>;

    return (
        <Dashboard>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div style={{ marginBottom: '30px' }}>
                    <h2>My Profile</h2>
                    <p style={{ color: 'var(--text-dim)' }}>
                        {loggedUser?.role === 'doctor' ? 'Manage your professional information' : 'Update your personal and medical details'}
                    </p>
                </div>

                {msg.text && (
                    <div className="glass" style={{
                        padding: '15px 20px',
                        marginBottom: '25px',
                        borderLeft: `5px solid ${msg.type === 'success' ? '#10b981' : '#ef4444'}`,
                        background: msg.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'
                    }}>
                        {msg.text}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="glass" style={{ padding: '40px' }}>
                    {loggedUser?.role === 'patient' && formData.patientId && (
                        <div style={{
                            marginBottom: '30px',
                            padding: '15px',
                            background: 'rgba(99, 102, 241, 0.1)',
                            borderRadius: '12px',
                            border: '1px solid var(--accent)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '4px' }}>OFFICIAL PATIENT ID</p>
                                <p style={{ fontSize: '1.4rem', fontWeight: 'bold', fontFamily: 'monospace', color: 'var(--accent)', margin: 0 }}>
                                    {formData.patientId}
                                </p>
                            </div>
                            <Activity size={32} color="var(--accent)" style={{ opacity: 0.5 }} />
                        </div>
                    )}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
                        <div className="input-group">
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <User size={16} /> Full Name
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                readOnly
                                style={{ opacity: 0.7, cursor: 'not-allowed' }}
                            />
                        </div>
                        <div className="input-group">
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Mail size={16} /> Email Address
                            </label>
                            <input
                                type="email"
                                value={formData.email}
                                readOnly
                                style={{ opacity: 0.7, cursor: 'not-allowed' }}
                            />
                        </div>

                        {/* UPI ID for Admin */}
                        {loggedUser?.role === 'admin' && (
                            <div className="input-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <DollarSign size={16} /> UPI ID for Payments
                                </label>
                                <input
                                    type="text"
                                    value={formData.upiId}
                                    onChange={e => setFormData({ ...formData, upiId: e.target.value })}
                                    placeholder="yourname@paytm"
                                />
                                <small style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginTop: '5px', display: 'block' }}>
                                    This UPI ID will be displayed on patient bills for easy payments
                                </small>
                            </div>
                        )}

                        {loggedUser?.role === 'doctor' ? (
                            <>
                                <div className="input-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Briefcase size={16} /> Specialization
                                    </label>
                                    <select
                                        value={formData.specialization}
                                        onChange={e => setFormData({ ...formData, specialization: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', borderRadius: '8px' }}
                                    >
                                        <option value="" disabled style={{ background: '#1a1a1a' }}>Select Specialty</option>
                                        <option value="Cardiology" style={{ background: '#1a1a1a' }}>Cardiology</option>
                                        <option value="Dermatology" style={{ background: '#1a1a1a' }}>Dermatology</option>
                                        <option value="ENT" style={{ background: '#1a1a1a' }}>ENT</option>
                                        <option value="General Medicine" style={{ background: '#1a1a1a' }}>General Medicine</option>
                                        <option value="Pediatrics" style={{ background: '#1a1a1a' }}>Pediatrics</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Award size={16} /> Experience (Years)
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.experience}
                                        onChange={e => setFormData({ ...formData, experience: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="input-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Award size={16} /> Qualifications
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.qualifications}
                                        onChange={e => setFormData({ ...formData, qualifications: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="input-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <DollarSign size={16} /> Consultation Fee
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.fee}
                                        onChange={e => setFormData({ ...formData, fee: e.target.value })}
                                        required
                                    />
                                </div>

                                {/* Digital Signature Upload */}
                                <div className="input-group" style={{ gridColumn: 'span 2' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                        <ImageIcon size={16} /> Digital Signature
                                    </label>
                                    <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                        <div style={{ flex: 1, minWidth: '250px' }}>
                                            <label htmlFor="signature-upload" className="btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '10px 20px' }}>
                                                <Upload size={16} /> Upload Signature
                                            </label>
                                            <input
                                                id="signature-upload"
                                                type="file"
                                                accept="image/*"
                                                onChange={handleSignatureUpload}
                                                style={{ display: 'none' }}
                                            />
                                            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '8px' }}>
                                                Upload a clear image of your signature (PNG, JPG - Max 2MB)
                                            </p>
                                        </div>
                                        {signaturePreview && (
                                            <div style={{ padding: '15px', background: 'white', borderRadius: '8px', border: '1px solid var(--border)' }}>
                                                <p style={{ fontSize: '0.75rem', color: '#666', marginBottom: '8px' }}>Preview:</p>
                                                <img
                                                    src={signaturePreview}
                                                    alt="Signature"
                                                    style={{ maxWidth: '200px', maxHeight: '80px', display: 'block' }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="input-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Activity size={16} /> Date of Birth
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.dateOfBirth ? new Date(formData.dateOfBirth).toLocaleDateString() : 'Not set'}
                                        readOnly
                                        style={{ opacity: 0.6, cursor: 'not-allowed' }}
                                    />
                                </div>
                                <div className="input-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Activity size={16} /> Age
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.age ? `${formData.age} years` : 'Not set'}
                                        readOnly
                                        style={{ opacity: 0.6, cursor: 'not-allowed' }}
                                    />
                                </div>
                                <div className="input-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <User size={16} /> Gender
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.gender || 'Not set'}
                                        readOnly
                                        style={{ opacity: 0.6, cursor: 'not-allowed' }}
                                    />
                                </div>
                                <div className="input-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Activity size={16} /> Blood Group
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.bloodGroup || 'Not set'}
                                        readOnly
                                        style={{ opacity: 0.6, cursor: 'not-allowed' }}
                                    />
                                </div>
                                <div className="input-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Phone size={16} /> Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="input-group" style={{ gridColumn: '1 / span 2' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <MapPin size={16} /> Address
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.address}
                                        onChange={e => setFormData({ ...formData, address: e.target.value })}
                                        required
                                    />
                                </div>
                            </>
                        )}
                    </div>
                    <button
                        type="submit"
                        disabled={saving}
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '30px', padding: '15px' }}
                    >
                        <Save size={18} /> {saving ? 'Saving Changes...' : 'Save Profile'}
                    </button>
                </form>
            </div>
        </Dashboard>
    );
};

export default Profile;
