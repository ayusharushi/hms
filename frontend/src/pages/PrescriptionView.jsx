import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Dashboard from '../components/Dashboard';
import { Printer, Download, MapPin, Phone, Hospital } from 'lucide-react';

const PrescriptionView = () => {
    const { appointmentId } = useParams();
    const [prescription, setPrescription] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPrescription = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/prescriptions/appointment/${appointmentId}`);
                setPrescription(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchPrescription();
    }, [appointmentId]);

    const handlePrint = () => {
        window.print();
    };

    if (loading) return <Dashboard><p>Loading prescription...</p></Dashboard>;
    if (!prescription) return <Dashboard><p>Prescription not found.</p></Dashboard>;

    return (
        <Dashboard>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px', marginBottom: '30px' }}>
                <button className="btn" onClick={handlePrint}>
                    <Printer size={18} /> Print Prescription
                </button>
            </div>

            <div className="glass prescription-print" style={{
                background: 'white',
                color: '#1a1a1a',
                padding: '50px',
                maxWidth: '900px',
                margin: '0 auto',
                borderRadius: '8px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
            }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '3px solid #1a1a1a', paddingBottom: '20px', marginBottom: '30px' }}>
                    <div>
                        <h1 style={{ color: 'var(--accent)', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Hospital size={32} /> {prescription.hospitalId?.name}
                        </h1>
                        <p style={{ margin: '5px 0', opacity: 0.8 }}><MapPin size={14} inline /> {prescription.hospitalId?.address}</p>
                        <p style={{ margin: '5px 0', opacity: 0.8 }}><Phone size={14} inline /> {prescription.hospitalId?.contact}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <h2 style={{ margin: 0 }}>Dr. {prescription.doctor?.user?.name}</h2>
                        <p style={{ margin: '5px 0', fontWeight: 'bold' }}>{prescription.doctor?.specialization}</p>
                        <p style={{ margin: '5px 0' }}>{prescription.doctor?.qualifications}</p>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '15px', background: '#f8fafc', padding: '15px', borderRadius: '5px', marginBottom: '30px' }}>
                    <div>
                        <label style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', marginBottom: '4px' }}>PATIENT NAME</label>
                        <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{prescription.patient?.name}</span>
                    </div>
                    <div>
                        <label style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', marginBottom: '4px' }}>PATIENT ID</label>
                        <span style={{ fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--accent)', fontFamily: 'monospace' }}>
                            {prescription.patientProfile?.patientId || 'N/A'}
                        </span>
                    </div>
                    <div>
                        <label style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', marginBottom: '4px' }}>AGE / GENDER</label>
                        <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>
                            {prescription.patientProfile?.calculatedAge || prescription.patientProfile?.age || 'N/A'}y / {prescription.patientProfile?.gender || 'N/A'}
                        </span>
                    </div>
                    <div>
                        <label style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', marginBottom: '4px' }}>CONTACT</label>
                        <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{prescription.patientProfile?.phone || 'N/A'}</span>
                    </div>
                    <div>
                        <label style={{ fontSize: '0.7rem', color: '#64748b', display: 'block', marginBottom: '4px' }}>DATE</label>
                        <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{new Date(prescription.date).toLocaleDateString()}</span>
                    </div>
                </div>

                {/* Diagnosis */}
                <div style={{ marginBottom: '30px' }}>
                    <h3 style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '15px' }}>Diagnosis</h3>
                    <p style={{ fontSize: '1.1rem' }}>{prescription.diagnosis}</p>
                </div>

                {/* Rx Icon */}
                <div style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '10px', color: 'var(--accent)' }}>Rx</div>

                {/* Medicines Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '40px' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', background: '#f8fafc' }}>
                            <th style={{ padding: '15px', borderBottom: '2px solid #e2e8f0' }}>Medicine Name</th>
                            <th style={{ padding: '15px', borderBottom: '2px solid #e2e8f0' }}>Dosage</th>
                            <th style={{ padding: '15px', borderBottom: '2px solid #e2e8f0' }}>Frequency</th>
                            <th style={{ padding: '15px', borderBottom: '2px solid #e2e8f0' }}>Duration</th>
                        </tr>
                    </thead>
                    <tbody>
                        {prescription.medicines.map((med, i) => (
                            <tr key={i}>
                                <td style={{ padding: '15px', borderBottom: '1px solid #f1f5f9', fontWeight: 'bold' }}>{med.name}</td>
                                <td style={{ padding: '15px', borderBottom: '1px solid #f1f5f9' }}>{med.dosage}</td>
                                <td style={{ padding: '15px', borderBottom: '1px solid #f1f5f9' }}>{med.frequency}</td>
                                <td style={{ padding: '15px', borderBottom: '1px solid #f1f5f9' }}>{med.duration}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Notes */}
                {prescription.notes && (
                    <div style={{ marginBottom: '50px', background: '#fffbeb', padding: '20px', borderRadius: '5px', borderLeft: '4px solid #f59e0b' }}>
                        <h4 style={{ margin: '0 0 10px 0', color: '#92400e' }}>Notes & Advice</h4>
                        <p style={{ margin: 0, fontStyle: 'italic' }}>{prescription.notes}</p>
                    </div>
                )}

                {/* Footer */}
                <div style={{ marginTop: '100px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                        <p>This is a computer-generated e-prescription.</p>
                        <p>Hospital Management System - Multi-Tenant Portal</p>
                    </div>
                    <div style={{ textAlign: 'center', width: '200px' }}>
                        {prescription.doctor?.signature ? (
                            <>
                                <img
                                    src={prescription.doctor.signature}
                                    alt="Doctor Signature"
                                    style={{ maxWidth: '180px', maxHeight: '60px', marginBottom: '10px' }}
                                />
                                <div style={{ borderBottom: '1px solid #1a1a1a', marginBottom: '10px' }}></div>
                            </>
                        ) : (
                            <div style={{ borderBottom: '1px solid #1a1a1a', paddingBottom: '10px', marginBottom: '10px' }}></div>
                        )}
                        <p style={{ fontWeight: 'bold', margin: 0 }}>Dr. {prescription.doctor?.user?.name}</p>
                        <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>Digital Signature</p>
                    </div>
                </div>
            </div>

            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    .prescription-print, .prescription-print * { visibility: visible; }
                    .no-print { display: none !important; }
                    .prescription-print { 
                        position: absolute; 
                        left: 0; 
                        top: 0; 
                        width: 100%; 
                        box-shadow: none !important;
                    }
                }
            `}</style>
        </Dashboard>
    );
};

export default PrescriptionView;
