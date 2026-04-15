import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Building2, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        hospitalName: '',
        hospitalAddress: ''
    });
    const [error, setError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(formData);
            navigate('/dashboard');
        } catch (err) {
            const errorMsg = err.response?.data?.msg || err.response?.data?.error || err.message || 'Registration failed';
            setError(errorMsg);
        }
    };

    return (
        <div className="glass auth-card" style={{ maxWidth: '450px' }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <UserPlus size={40} color="var(--accent)" />
                <h2 style={{ marginTop: '10px' }}>Admin Registration</h2>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Create your hospital management account</p>
            </div>

            {error && <p style={{ color: 'var(--error)', textAlign: 'center', marginBottom: '15px' }}>{error}</p>}

            <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="input-group">
                        <label>Full Name</label>
                        <input
                            type="text"
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                    </div>
                    <div className="input-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                    </div>
                </div>

                <div className="input-group">
                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required
                    />
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />
                <h3 style={{ fontSize: '1rem', marginBottom: '15px', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Building2 size={18} /> Hospital Details
                </h3>

                <div className="input-group">
                    <label>Hospital Name</label>
                    <input
                        type="text"
                        placeholder="City General Hospital"
                        value={formData.hospitalName}
                        onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                        required
                    />
                </div>

                <div className="input-group">
                    <label>Hospital Address</label>
                    <input
                        type="text"
                        placeholder="123 Health St, Medical District"
                        value={formData.hospitalAddress}
                        onChange={(e) => setFormData({ ...formData, hospitalAddress: e.target.value })}
                        required
                    />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '10px' }}>
                    Create Hospital & Admin Account
                </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: 'var(--text-dim)' }}>
                Already have an account? <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Login</Link>
            </p>
        </div>
    );
};

export default Register;
