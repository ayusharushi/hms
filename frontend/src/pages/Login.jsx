import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await login(formData.email, formData.password);
            if (data.user.role === 'admin') {
                navigate('/dashboard');
            } else if (data.user.role === 'doctor') {
                navigate('/doctor-dashboard');
            } else {
                navigate('/dashboard');
            }

        } catch (err) {
            const errorMsg = err.response?.data?.msg || err.response?.data?.error || err.message || 'Login failed';
            setError(errorMsg);
        }
    };

    return (
        <div className="glass auth-card">
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <LogIn size={40} color="var(--accent)" />
                <h2 style={{ marginTop: '10px' }}>Welcome Back</h2>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Enter your credentials to access your dashboard</p>
            </div>

            {error && <p style={{ color: 'var(--error)', textAlign: 'center', marginBottom: '15px' }}>{error}</p>}

            <form onSubmit={handleSubmit}>
                <div className="input-group">
                    <label>Email Address</label>
                    <input
                        type="email"
                        placeholder="doctor@medicare.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                    />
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

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '10px' }}>
                    Sign In
                </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: 'var(--text-dim)' }}>
                Don't have an account? <Link to="/register" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Create one</Link>
            </p>
        </div>
    );
};

export default Login;
