import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, Clipboard, ShieldCheck } from 'lucide-react';

const LandingPage = () => {
    return (
        <div className="container" style={{ textAlign: 'center', padding: '100px 0' }}>
            <h1 style={{ fontSize: '4rem', marginBottom: '20px', background: 'linear-gradient(to right, #fff, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                virtual Nursing Assistant with medical History
            </h1>
            <p style={{ color: 'var(--text-dim)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 40px' }}>
                A complete solution for hospitals, clinics, and doctors to manage patients, appointments, and medical records with ease.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '30px', marginTop: '60px' }}>
                {[
                    { icon: <Calendar color="var(--accent)" />, title: 'Appointments', desc: 'Securely book and manage patient visits.' },
                    { icon: <Users color="var(--accent)" />, title: 'Patient Portal', desc: 'Centralized medical records and history.' },
                    { icon: <Clipboard color="var(--accent)" />, title: 'Analytics', desc: 'Insightful dashboards for hospital growth.' },
                    { icon: <ShieldCheck color="var(--accent)" />, title: 'Privacy', desc: 'Top-tier data security for sensitive info.' }
                ].map((feat, i) => (
                    <div key={i} className="glass" style={{ padding: '30px', textAlign: 'left' }}>
                        <div style={{ marginBottom: '15px' }}>{feat.icon}</div>
                        <h3 style={{ marginBottom: '10px' }}>{feat.title}</h3>
                        <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>{feat.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LandingPage;
