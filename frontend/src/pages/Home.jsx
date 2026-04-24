import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div className="page-wrapper" style={{ display: 'flex', alignItems: 'center', minHeight: 'calc(100vh - 70px)' }}>
            <div className="container" style={{ textAlign: 'center' }}>
                <h1 style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '1rem', color: '#0f172a' }}>
                    Report Cyber Crimes <span style={{ color: '#2563eb' }}>Safely</span>
                </h1>
                <p style={{ fontSize: '1.25rem', color: '#64748b', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
                    Cyber Defender is a secure platform to report digital fraud, harassment, hacking, and phishing incidents directly to authorities.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                    <Link to="/submit-complaint" className="btn btn-primary" style={{ fontSize: '1.125rem', padding: '1rem 2rem' }}>
                        Report an Incident
                    </Link>
                    <Link to="/register" className="btn btn-outline" style={{ fontSize: '1.125rem', padding: '1rem 2rem' }}>
                        Create Account
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Home;
