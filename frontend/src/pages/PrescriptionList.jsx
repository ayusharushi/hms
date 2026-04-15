import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Dashboard from '../components/Dashboard';
import { FileText, Search, Calendar, User, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PrescriptionList = () => {
    const { user } = useAuth();
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchPrescriptions = async () => {
            try {
                const endpoint = user.role === 'doctor' ? '/api/prescriptions/doctor' : '/api/prescriptions/patient';
                const res = await axios.get(`http://localhost:5000${endpoint}`);
                setPrescriptions(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchPrescriptions();
    }, [user.role]);

    const filtered = prescriptions.filter(p => {
        const name = user.role === 'doctor' ? p.patient?.name : p.doctor?.user?.name;
        return name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase());
    });

    if (loading) return <Dashboard><p>Loading prescriptions...</p></Dashboard>;

    return (
        <Dashboard>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h2>My Prescriptions</h2>
                    <p style={{ color: 'var(--text-dim)' }}>
                        {user.role === 'doctor' ? 'History of prescriptions issued by you' : 'Access your digital medical prescriptions'}
                    </p>
                </div>
            </div>

            <div className="glass" style={{ padding: '20px', marginBottom: '30px', display: 'flex', gap: '15px' }}>
                <Search color="var(--text-dim)" />
                <input
                    type="text"
                    placeholder={`Search by ${user.role === 'doctor' ? 'patient' : 'doctor'} name or diagnosis...`}
                    style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
                {filtered.map((p) => (
                    <div key={p._id} className="glass" style={{ padding: '25px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.05 }}>
                            <FileText size={100} />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                            <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(var(--accent-rgb), 0.1)', color: 'var(--accent)' }}>
                                <FileText size={20} />
                            </div>
                            <div>
                                <h4 style={{ margin: 0 }}>{user.role === 'doctor' ? p.patient?.name : `Dr. ${p.doctor?.user?.name}`}</h4>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                                    {user.role === 'doctor' ? 'Patient' : p.doctor?.specialization}
                                </p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                                <Calendar size={14} color="var(--accent)" />
                                <span>{new Date(p.date).toLocaleDateString()}</span>
                            </div>
                            <div style={{ fontSize: '0.9rem' }}>
                                <span style={{ color: 'var(--text-dim)' }}>Diagnosis: </span>
                                <span style={{ fontWeight: '500' }}>{p.diagnosis}</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                                {p.medicines?.length} Medicines prescribed
                            </span>
                            <Link to={`/prescription/${p.appointment}`} className="btn btn-primary" style={{ padding: '8px 15px', fontSize: '0.85rem', gap: '5px' }}>
                                <Eye size={16} /> View/Print
                            </Link>
                        </div>
                    </div>
                ))}

                {filtered.length === 0 && (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '50px' }}>
                        <p style={{ color: 'var(--text-dim)' }}>No prescriptions found matching your search.</p>
                    </div>
                )}
            </div>
        </Dashboard>
    );
};

export default PrescriptionList;
