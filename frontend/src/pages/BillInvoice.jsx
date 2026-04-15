import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import Dashboard from '../components/Dashboard';
import { Printer, Download } from 'lucide-react';

const BillInvoice = () => {
    const { id } = useParams();
    const [bill, setBill] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBill();
    }, [id]);

    const fetchBill = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/bills/${id}`);
            setBill(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) return <Dashboard><p>Loading bill...</p></Dashboard>;
    if (!bill) return <Dashboard><p>Bill not found</p></Dashboard>;

    return (
        <Dashboard>
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                {/* Print Button */}
                <div className="no-print" style={{ marginBottom: '20px', display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button onClick={handlePrint} className="btn btn-primary">
                        <Printer size={20} /> Print Invoice
                    </button>
                </div>

                {/* Invoice */}
                <div className="glass" style={{ padding: '40px' }}>
                    {/* Header */}
                    <div style={{ borderBottom: '2px solid var(--accent)', paddingBottom: '20px', marginBottom: '30px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <div>
                                <h1 style={{ color: 'var(--accent)', marginBottom: '10px' }}>INVOICE</h1>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>{bill.hospitalId?.name || 'Hospital Management System'}</p>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>{bill.hospitalId?.address}</p>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>{bill.hospitalId?.contact}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--accent)' }}>{bill.billNumber || 'N/A'}</p>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Date: {bill.createdAt ? new Date(bill.createdAt).toLocaleDateString() : 'N/A'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Patient & Doctor Info */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>
                        <div>
                            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-dim)', marginBottom: '10px' }}>BILL TO:</h3>
                            <p style={{ fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '5px' }}>{bill.patient?.name}</p>

                            {bill.patientProfile && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                    <p style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--accent)', fontFamily: 'monospace' }}>
                                        ID: {bill.patientProfile.patientId || 'N/A'}
                                    </p>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>Email: {bill.patient?.email}</p>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>Phone: {bill.patientProfile.phone || 'N/A'}</p>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
                                        Age: {bill.patientProfile.calculatedAge || bill.patientProfile.age || 'N/A'}y / {bill.patientProfile.gender || 'N/A'}
                                    </p>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Blood Group: {bill.patientProfile.bloodGroup}</p>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginTop: '5px', maxWidth: '250px' }}>
                                        Addr: {bill.patientProfile.address || 'N/A'}
                                    </p>
                                </div>
                            )}
                        </div>
                        {bill.doctor && (
                            <div>
                                <h3 style={{ fontSize: '0.9rem', color: 'var(--text-dim)', marginBottom: '10px' }}>DOCTOR:</h3>
                                <p style={{ fontWeight: 'bold', marginBottom: '5px' }}>Dr. {bill.doctor.user?.name}</p>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>{bill.doctor.specialization}</p>
                            </div>
                        )}
                    </div>

                    {/* Items Table */}
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--border)', background: 'rgba(255,255,255,0.05)' }}>
                                <th style={{ padding: '12px', textAlign: 'left' }}>Description</th>
                                <th style={{ padding: '12px', textAlign: 'center' }}>Quantity</th>
                                <th style={{ padding: '12px', textAlign: 'right' }}>Unit Price</th>
                                <th style={{ padding: '12px', textAlign: 'right' }}>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bill.items.map((item, index) => (
                                <tr key={index} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '12px' }}>{item.description || 'Service'}</td>
                                    <td style={{ padding: '12px', textAlign: 'center' }}>{item.quantity || 1}</td>
                                    <td style={{ padding: '12px', textAlign: 'right' }}>₹{(item.unitPrice || 0).toFixed(2)}</td>
                                    <td style={{ padding: '12px', textAlign: 'right' }}>₹{(item.amount || 0).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Totals */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <div style={{ width: '300px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                                <span>Subtotal:</span>
                                <span>₹{bill.subtotal.toFixed(2)}</span>
                            </div>
                            {bill.tax > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                                    <span>Tax ({bill.tax}%):</span>
                                    <span>₹{((bill.subtotal * bill.tax) / 100).toFixed(2)}</span>
                                </div>
                            )}
                            {bill.discount > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', color: 'var(--error)' }}>
                                    <span>Discount:</span>
                                    <span>-₹{bill.discount.toFixed(2)}</span>
                                </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '2px solid var(--accent)', fontSize: '1.2rem', fontWeight: 'bold' }}>
                                <span>Total Amount:</span>
                                <span style={{ color: 'var(--accent)' }}>₹{bill.totalAmount.toFixed(2)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', color: 'var(--success)' }}>
                                <span>Paid Amount:</span>
                                <span>₹{bill.paidAmount.toFixed(2)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontSize: '1.1rem', fontWeight: 'bold', color: bill.balanceAmount > 0 ? 'var(--error)' : 'var(--success)' }}>
                                <span>Balance Due:</span>
                                <span>₹{(bill.balanceAmount || 0).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div style={{ marginTop: '30px', padding: '15px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Payment Status:</p>
                                <p style={{ fontWeight: 'bold', color: bill.paymentStatus === 'Paid' ? 'var(--success)' : bill.paymentStatus === 'Partial' ? 'var(--warning)' : 'var(--error)' }}>
                                    {bill.paymentStatus}
                                </p>
                            </div>
                            {bill.paymentMethod && (
                                <div>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Payment Method:</p>
                                    <p style={{ fontWeight: 'bold' }}>{bill.paymentMethod}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Notes */}
                    {bill.notes && (
                        <div style={{ marginTop: '20px' }}>
                            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-dim)', marginBottom: '10px' }}>NOTES:</h3>
                            <p style={{ fontSize: '0.85rem', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px' }}>
                                {bill.notes}
                            </p>
                        </div>
                    )}

                    {/* UPI Payment Section */}
                    {bill.createdBy?.upiId && bill.balanceAmount > 0 && (
                        <div style={{ marginTop: '20px', padding: '20px', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(168, 85, 247, 0.1))', borderRadius: '12px', border: '2px solid var(--accent)' }}>
                            <h3 style={{ fontSize: '1rem', color: 'var(--accent)', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                💳 Pay via UPI
                            </h3>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                <div>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '5px' }}>UPI ID:</p>
                                    <p style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--accent)', fontFamily: 'monospace' }}>
                                        {bill.createdBy.upiId}
                                    </p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '5px' }}>Amount to Pay:</p>
                                    <p style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--accent)' }}>
                                        ₹{bill.balanceAmount.toFixed(2)}
                                    </p>
                                </div>
                            </div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '10px', textAlign: 'center' }}>
                                Scan & Pay using any UPI app (Google Pay, PhonePe, Paytm, etc.)
                            </p>
                        </div>
                    )}

                    {/* Footer */}
                    <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid var(--border)', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                        <p>Thank you for choosing our services!</p>
                        <p>This is a computer-generated invoice and does not require a signature.</p>
                    </div>
                </div>
            </div>

            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    .glass, .glass * { visibility: visible; }
                    .no-print { display: none !important; }
                    .glass { 
                        position: absolute; 
                        left: 0; 
                        top: 0; 
                        width: 100%; 
                        padding: 20px !important;
                        background: white !important;
                        color: black !important;
                        box-shadow: none !important;
                        border: none !important;
                    }
                }
            `}</style>
        </Dashboard>
    );
};

export default BillInvoice;
