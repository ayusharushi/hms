import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from '../components/Dashboard';
import { DollarSign, Eye, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';

const MyBills = () => {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        fetchBills();
    }, [statusFilter]);

    const fetchBills = async () => {
        setLoading(true); // ✅ FIXED
        setError(null);

        try {
            const url = statusFilter
                ? `http://localhost:5000/api/bills?status=${statusFilter}`
                : 'http://localhost:5000/api/bills';

            const res = await axios.get(url);

            // ✅ Safe fallback
            setBills(res.data || []);
        } catch (err) {
            console.error(err);
            setError('Failed to load bills');
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Paid': return '#10b981';
            case 'Partial': return '#f59e0b';
            case 'Pending': return '#ef4444';
            default: return '#6b7280';
        }
    };

    return (
        <Dashboard>
            <div style={{ marginBottom: '30px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <DollarSign color="var(--accent)" /> My Bills
                </h2>
                <p style={{ color: 'var(--text-dim)' }}>
                    View and download your medical bills and invoices
                </p>
            </div>

            {/* Filter */}
            <div
                className="glass"
                style={{
                    padding: '20px',
                    marginBottom: '30px',
                    display: 'flex',
                    gap: '20px',
                    alignItems: 'center'
                }}
            >
                <Filter size={18} color="var(--text-dim)" />
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    disabled={loading} // ✅ UX improvement
                    style={{
                        padding: '10px',
                        background: 'var(--primary-light)',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        color: 'white'
                    }}
                >
                    <option value="">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Partial">Partial</option>
                    <option value="Paid">Paid</option>
                </select>
            </div>

            {/* Loading */}
            {loading && (
                <div className="glass" style={{ padding: '40px', textAlign: 'center' }}>
                    <p>Loading bills...</p>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="glass" style={{ padding: '40px', textAlign: 'center', color: 'var(--error)' }}>
                    <p>{error}</p>
                </div>
            )}

            {/* Bills Grid */}
            {!loading && !error && (
                <>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                            gap: '20px'
                        }}
                    >
                        {bills.map((bill) => (
                            <div key={bill._id} className="glass" style={{ padding: '25px' }}>
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'start',
                                        marginBottom: '15px'
                                    }}
                                >
                                    <div>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '5px' }}>
                                            Bill Number
                                        </p>
                                        <p style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--accent)' }}>
                                            {bill.billNumber}
                                        </p>
                                    </div>

                                    <span
                                        style={{
                                            padding: '4px 12px',
                                            borderRadius: '12px',
                                            background: `${getStatusColor(bill.paymentStatus)}22`,
                                            color: getStatusColor(bill.paymentStatus),
                                            fontSize: '0.75rem',
                                            fontWeight: 'bold'
                                        }}
                                    >
                                        {bill.paymentStatus}
                                    </span>
                                </div>

                                <div style={{ marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid var(--border)' }}>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '5px' }}>
                                        Date
                                    </p>
                                    <p>
                                        {new Date(bill.createdAt).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>

                                {bill.doctor ? (
                                    <div style={{ marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid var(--border)' }}>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '5px' }}>
                                            Doctor
                                        </p>
                                        <p>Dr. {(bill.doctor.user?.name?.replace(/^Dr\.?\s*/i, '')) || 'Medical Staff'}</p>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                                            {bill.doctor.specialization || 'Hospital'}
                                        </p>
                                    </div>
                                ) : (
                                    <div style={{ marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid var(--border)' }}>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '5px' }}>
                                            Provider
                                        </p>
                                        <p>Hospital Services</p>
                                    </div>
                                )}

                                <div style={{ marginBottom: '15px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Total Amount:</span>
                                        <span style={{ fontWeight: 'bold' }}>₹{(bill.totalAmount || 0).toFixed(2)}</span>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Paid:</span>
                                        <span style={{ fontWeight: 'bold', color: 'var(--success)' }}>
                                            ₹{(bill.paidAmount || 0).toFixed(2)}
                                        </span>
                                    </div>

                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            paddingTop: '8px',
                                            borderTop: '1px solid var(--border)'
                                        }}
                                    >
                                        <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Balance:</span>
                                        <span
                                            style={{
                                                fontSize: '1.1rem',
                                                fontWeight: 'bold',
                                                color:
                                                    (bill.balanceAmount || 0) > 0
                                                        ? 'var(--error)'
                                                        : 'var(--success)'
                                            }}
                                        >
                                            ₹{(bill.balanceAmount || 0).toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                {bill.paymentMethod && (
                                    <div
                                        style={{
                                            marginBottom: '15px',
                                            padding: '10px',
                                            background: 'rgba(255,255,255,0.05)',
                                            borderRadius: '6px'
                                        }}
                                    >
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                                            Payment Method
                                        </p>
                                        <p style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>
                                            {bill.paymentMethod}
                                        </p>
                                    </div>
                                )}

                                <Link
                                    to={`/bill/${bill._id}`}
                                    className="btn btn-primary"
                                    style={{ width: '100%', justifyContent: 'center' }}
                                >
                                    <Eye size={16} /> View Invoice
                                </Link>
                            </div>
                        ))}
                    </div>

                    {bills.length === 0 && (
                        <div className="glass" style={{ padding: '60px', textAlign: 'center' }}>
                            <DollarSign size={64} style={{ opacity: 0.3, margin: '0 auto 20px' }} />
                            <p style={{ fontSize: '1.1rem', marginBottom: '10px' }}>No bills found</p>
                            <p style={{ color: 'var(--text-dim)' }}>
                                Your medical bills will appear here
                            </p>
                        </div>
                    )}
                </>
            )}
        </Dashboard>
    );
};

export default MyBills;