import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from '../components/Dashboard';
import { DollarSign, Plus, Eye, X, Search, Filter, Download, Trash2, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

const BillManagement = () => {
    // Common billing item options
    const billingItemOptions = [
        'Consultation Fee',
        'Follow-up Consultation',
        'Emergency Consultation',
        'Lab Test - Blood Test',
        'Lab Test - Urine Test',
        'Lab Test - X-Ray',
        'Lab Test - CT Scan',
        'Lab Test - MRI Scan',
        'Lab Test - Ultrasound',
        'Lab Test - ECG',
        'Medicine',
        'Injection',
        'IV Fluids',
        'Dressing/Bandage',
        'Surgery Fee',
        'Anesthesia',
        'Room Charges',
        'ICU Charges',
        'Ambulance Service',
        'Physiotherapy Session',
        'Other'
    ];

    const [bills, setBills] = useState([]);

    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedBill, setSelectedBill] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const [billForm, setBillForm] = useState({
        patient: '',
        doctor: '',
        items: [{ description: '', quantity: 1, unitPrice: 0, amount: 0 }],
        tax: 0,
        discount: 0,
        notes: '',
        paymentMethod: '',
        paidAmount: 0
    });

    const [paymentForm, setPaymentForm] = useState({
        amount: 0,
        paymentMethod: 'Cash'
    });

    useEffect(() => {
        fetchBills();
        fetchPatients();
        fetchDoctors();
    }, [statusFilter]);

    const fetchBills = async () => {
        try {
            const url = statusFilter
                ? `http://localhost:5000/api/bills?status=${statusFilter}`
                : 'http://localhost:5000/api/bills';
            const res = await axios.get(url);
            setBills(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchPatients = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/patients');
            setPatients(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchDoctors = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/doctors');
            setDoctors(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleAddItem = () => {
        setBillForm({
            ...billForm,
            items: [...billForm.items, { description: '', quantity: 1, unitPrice: 0, amount: 0 }]
        });
    };

    const handleRemoveItem = (index) => {
        const newItems = billForm.items.filter((_, i) => i !== index);
        setBillForm({ ...billForm, items: newItems });
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...billForm.items];
        newItems[index][field] = value;

        // Calculate amount
        if (field === 'quantity' || field === 'unitPrice') {
            newItems[index].amount = newItems[index].quantity * newItems[index].unitPrice;
        }

        setBillForm({ ...billForm, items: newItems });
    };

    const calculateTotals = () => {
        const subtotal = billForm.items.reduce((sum, item) => sum + item.amount, 0);
        const taxAmount = (subtotal * billForm.tax) / 100;
        const total = subtotal + taxAmount - billForm.discount;
        return { subtotal, taxAmount, total };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/bills', billForm);
            alert('Bill created successfully!');
            setShowModal(false);
            setBillForm({
                patient: '',
                doctor: '',
                items: [{ description: '', quantity: 1, unitPrice: 0, amount: 0 }],
                tax: 0,
                discount: 0,
                notes: '',
                paymentMethod: '',
                paidAmount: 0
            });
            fetchBills();
        } catch (err) {
            alert('Error creating bill: ' + err.response?.data?.error);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this bill?')) return;
        try {
            await axios.delete(`http://localhost:5000/api/bills/${id}`);
            fetchBills();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to delete bill');
        }
    };

    const handleRecordPayment = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`http://localhost:5000/api/bills/${selectedBill._id}/payment`, paymentForm);
            alert('Payment recorded successfully!');
            setShowPaymentModal(false);
            setPaymentForm({ amount: 0, paymentMethod: 'Cash' });
            fetchBills();
        } catch (err) {
            alert('Error recording payment: ' + err.response?.data?.error);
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

    const filteredBills = (Array.isArray(bills) ? bills : []).filter(bill => {
        const patientMatch = (bill.patient?.name || 'System Patient').toLowerCase().includes(searchTerm.toLowerCase());
        const billNoMatch = (bill.billNumber || '').toLowerCase().includes(searchTerm.toLowerCase());
        return patientMatch || billNoMatch;
    });

    const { subtotal, taxAmount, total } = calculateTotals();

    if (loading) return <Dashboard><p>Loading bills...</p></Dashboard>;

    return (
        <Dashboard>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <DollarSign color="var(--accent)" /> Bill Management
                </h2>
                <button onClick={() => setShowModal(true)} className="btn btn-primary">
                    <Plus size={20} /> Create Bill
                </button>
            </div>

            {/* Filters */}
            <div className="glass" style={{ padding: '20px', marginBottom: '30px', display: 'flex', gap: '20px', alignItems: 'center' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                    <input
                        type="text"
                        placeholder="Search by patient name or bill number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ width: '100%', padding: '10px 10px 10px 40px', background: 'var(--primary-light)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Filter size={18} color="var(--text-dim)" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={{ padding: '10px', background: 'var(--primary-light)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                    >
                        <option value="">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Partial">Partial</option>
                        <option value="Paid">Paid</option>
                    </select>
                </div>
            </div>

            {/* Bills Table */}
            <div className="glass" style={{ padding: '30px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-dim)', textAlign: 'left' }}>
                            <th style={{ padding: '15px' }}>Bill Number</th>
                            <th style={{ padding: '15px' }}>Patient</th>
                            <th style={{ padding: '15px' }}>Doctor</th>
                            <th style={{ padding: '15px' }}>Total Amount</th>
                            <th style={{ padding: '15px' }}>Paid</th>
                            <th style={{ padding: '15px' }}>Balance</th>
                            <th style={{ padding: '15px' }}>Status</th>
                            <th style={{ padding: '15px' }}>Date</th>
                            <th style={{ padding: '15px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredBills.map((bill) => (
                            <tr key={bill._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '15px', fontWeight: 'bold', color: 'var(--accent)' }}>{bill.billNumber || 'N/A'}</td>
                                <td style={{ padding: '15px' }}>{bill.patient?.name || 'System Patient'}</td>
                                <td style={{ padding: '15px' }}>{bill.doctor?.user?.name || 'Staff'}</td>
                                <td style={{ padding: '15px' }}>₹{(bill.totalAmount || 0).toFixed(2)}</td>
                                <td style={{ padding: '15px' }}>₹{(bill.paidAmount || 0).toFixed(2)}</td>
                                <td style={{ padding: '15px' }}>₹{(bill.balanceAmount || 0).toFixed(2)}</td>
                                <td style={{ padding: '15px' }}>
                                    <span style={{
                                        padding: '4px 12px',
                                        borderRadius: '20px',
                                        fontSize: '0.8rem',
                                        background: `${getStatusColor(bill.paymentStatus)}22`,
                                        color: getStatusColor(bill.paymentStatus)
                                    }}>
                                        {bill.paymentStatus || 'Pending'}
                                    </span>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <Calendar size={14} /> {bill.createdAt ? new Date(bill.createdAt).toLocaleDateString() : 'N/A'}
                                    </div>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <Link to={`/bill/${bill._id}`} className="btn" style={{ padding: '6px 12px', fontSize: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)' }}>
                                            <Eye size={16} /> View
                                        </Link>
                                        {bill.paymentStatus !== 'Paid' && (
                                            <button
                                                onClick={() => {
                                                    setSelectedBill(bill);
                                                    setPaymentForm({ amount: bill.balanceAmount, paymentMethod: 'Cash' });
                                                    setShowPaymentModal(true);
                                                }}
                                                className="btn btn-primary"
                                                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                                            >
                                                <DollarSign size={16} /> Pay
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleDelete(bill._id)}
                                            className="btn"
                                            style={{ padding: '6px 12px', fontSize: '0.8rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                                        >
                                            <Trash2 size={16} title="Delete Bill" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredBills.length === 0 && (
                    <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-dim)' }}>No bills found</p>
                )}
            </div>

            {/* Create Bill Modal */}
            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="glass" style={{ width: '90%', maxWidth: '800px', maxHeight: '90vh', overflow: 'auto', padding: '30px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>Create New Bill</h3>
                            <button onClick={() => setShowModal(false)} className="btn" style={{ padding: '8px' }}>
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                <div className="input-group">
                                    <label>Patient *</label>
                                    <select
                                        value={billForm.patient}
                                        onChange={(e) => setBillForm({ ...billForm, patient: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', background: 'var(--primary-light)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                                    >
                                        <option value="">Select Patient</option>
                                        {patients.map(p => (
                                            <option key={p._id} value={p.user?._id || p.user}>{p.user?.name || 'Unknown Patient'}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="input-group">
                                    <label>Doctor (Optional)</label>
                                    <select
                                        value={billForm.doctor}
                                        onChange={(e) => setBillForm({ ...billForm, doctor: e.target.value })}
                                        style={{ width: '100%', padding: '10px', background: 'var(--primary-light)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                                    >
                                        <option value="">Select Doctor</option>
                                        {doctors.map(d => (
                                            <option key={d._id} value={d._id}>{d.user?.name || 'Unknown Doctor'}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Bill Items */}
                            <div style={{ marginBottom: '20px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                    <h4>Bill Items</h4>
                                    <button type="button" onClick={handleAddItem} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                                        <Plus size={16} /> Add Item
                                    </button>
                                </div>

                                {billForm.items.map((item, index) => (
                                    <div key={index} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: '10px', marginBottom: '10px', alignItems: 'end' }}>
                                        <div className="input-group" style={{ marginBottom: 0 }}>
                                            <label>Description</label>
                                            <select
                                                value={item.description}
                                                onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                                                required
                                                style={{ width: '100%', padding: '10px', background: 'var(--primary-light)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                                            >
                                                <option value="">Select Item</option>
                                                {billingItemOptions.map((option, i) => (
                                                    <option key={i} value={option}>{option}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="input-group" style={{ marginBottom: 0 }}>
                                            <label>Quantity</label>
                                            <input
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value))}
                                                min="1"
                                                required
                                            />
                                        </div>
                                        <div className="input-group" style={{ marginBottom: 0 }}>
                                            <label>Unit Price (₹)</label>
                                            <input
                                                type="number"
                                                value={item.unitPrice}
                                                onChange={(e) => handleItemChange(index, 'unitPrice', parseFloat(e.target.value))}
                                                min="0"
                                                step="0.01"
                                                required
                                            />
                                        </div>
                                        <div className="input-group" style={{ marginBottom: 0 }}>
                                            <label>Amount (₹)</label>
                                            <input
                                                type="number"
                                                value={item.amount}
                                                readOnly
                                                style={{ opacity: 0.6 }}
                                            />
                                        </div>
                                        {billForm.items.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveItem(index)}
                                                className="btn"
                                                style={{ padding: '10px', background: 'var(--error)' }}
                                            >
                                                <X size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Totals */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                <div className="input-group">
                                    <label>Tax (%)</label>
                                    <input
                                        type="number"
                                        value={billForm.tax}
                                        onChange={(e) => setBillForm({ ...billForm, tax: parseFloat(e.target.value) || 0 })}
                                        min="0"
                                        max="100"
                                        step="0.01"
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Discount (₹)</label>
                                    <input
                                        type="number"
                                        value={billForm.discount}
                                        onChange={(e) => setBillForm({ ...billForm, discount: parseFloat(e.target.value) || 0 })}
                                        min="0"
                                        step="0.01"
                                    />
                                </div>
                            </div>

                            {/* Summary */}
                            <div className="glass" style={{ padding: '20px', marginBottom: '20px', background: 'rgba(255,255,255,0.05)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                    <span>Subtotal:</span>
                                    <span style={{ fontWeight: 'bold' }}>₹{subtotal.toFixed(2)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                    <span>Tax ({billForm.tax}%):</span>
                                    <span style={{ fontWeight: 'bold' }}>₹{taxAmount.toFixed(2)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                    <span>Discount:</span>
                                    <span style={{ fontWeight: 'bold', color: 'var(--error)' }}>-₹{billForm.discount.toFixed(2)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid var(--border)' }}>
                                    <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Total:</span>
                                    <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--accent)' }}>₹{total.toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Payment */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                <div className="input-group">
                                    <label>Payment Method</label>
                                    <select
                                        value={billForm.paymentMethod}
                                        onChange={(e) => setBillForm({ ...billForm, paymentMethod: e.target.value })}
                                        style={{ width: '100%', padding: '10px', background: 'var(--primary-light)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                                    >
                                        <option value="">Not Paid</option>
                                        <option value="Cash">Cash</option>
                                        <option value="Card">Card</option>
                                        <option value="UPI">UPI</option>
                                        <option value="Insurance">Insurance</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label>Paid Amount (₹)</label>
                                    <input
                                        type="number"
                                        value={billForm.paidAmount}
                                        onChange={(e) => setBillForm({ ...billForm, paidAmount: parseFloat(e.target.value) || 0 })}
                                        min="0"
                                        max={total}
                                        step="0.01"
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label>Notes</label>
                                <textarea
                                    value={billForm.notes}
                                    onChange={(e) => setBillForm({ ...billForm, notes: e.target.value })}
                                    rows="3"
                                    style={{ width: '100%', padding: '10px', background: 'var(--primary-light)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white', resize: 'vertical' }}
                                />
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '15px' }}>
                                Create Bill
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Payment Modal */}
            {showPaymentModal && selectedBill && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="glass" style={{ width: '90%', maxWidth: '500px', padding: '30px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3>Record Payment</h3>
                            <button onClick={() => setShowPaymentModal(false)} className="btn" style={{ padding: '8px' }}>
                                <X size={20} />
                            </button>
                        </div>

                        <div style={{ marginBottom: '20px', padding: '15px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                            <p><strong>Bill Number:</strong> {selectedBill.billNumber}</p>
                            <p><strong>Patient:</strong> {selectedBill.patient?.name}</p>
                            <p><strong>Total Amount:</strong> ₹{selectedBill.totalAmount.toFixed(2)}</p>
                            <p><strong>Paid Amount:</strong> ₹{selectedBill.paidAmount.toFixed(2)}</p>
                            <p style={{ color: 'var(--error)', fontWeight: 'bold' }}><strong>Balance:</strong> ₹{selectedBill.balanceAmount.toFixed(2)}</p>
                        </div>

                        <form onSubmit={handleRecordPayment}>
                            <div className="input-group">
                                <label>Payment Amount (₹) *</label>
                                <input
                                    type="number"
                                    value={paymentForm.amount}
                                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: parseFloat(e.target.value) })}
                                    min="0"
                                    max={selectedBill.balanceAmount}
                                    step="0.01"
                                    required
                                />
                            </div>

                            <div className="input-group">
                                <label>Payment Method *</label>
                                <select
                                    value={paymentForm.paymentMethod}
                                    onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                                    required
                                    style={{ width: '100%', padding: '10px', background: 'var(--primary-light)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                                >
                                    <option value="Cash">Cash</option>
                                    <option value="Card">Card</option>
                                    <option value="UPI">UPI</option>
                                    <option value="Insurance">Insurance</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '15px' }}>
                                Record Payment
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </Dashboard>
    );
};

export default BillManagement;
