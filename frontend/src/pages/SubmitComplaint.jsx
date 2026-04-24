import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const SubmitComplaint = () => {
    const [formData, setFormData] = useState({
        crime_type: 'Fraud/Scam',
        description: '',
        incident_date: '',
        suspect_details: ''
    });
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setFiles(e.target.files);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            data.append(key, formData[key]);
        });
        
        for (let i = 0; i < files.length; i++) {
            data.append('evidence', files[i]);
        }

        try {
            await api.post('/complaints', data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Error submitting complaint');
            setLoading(false);
        }
    };

    return (
        <div className="page-wrapper container">
            <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h2 style={{ marginBottom: '0.5rem', fontSize: '1.75rem' }}>Report a Cyber Crime</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Please provide accurate details about the incident. This information will be used for official investigation.</p>
                
                {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{error}</div>}
                
                <form onSubmit={handleSubmit}>
                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">Crime Type</label>
                            <select name="crime_type" className="form-control" onChange={handleChange} value={formData.crime_type}>
                                <option value="Fraud/Scam">Fraud/Scam</option>
                                <option value="Phishing">Phishing</option>
                                <option value="Hacking">Hacking</option>
                                <option value="Identity Theft">Identity Theft</option>
                                <option value="Harassment">Harassment</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Date of Incident</label>
                            <input type="date" name="incident_date" className="form-control" onChange={handleChange} required />
                        </div>
                    </div>
                    
                    <div className="form-group">
                        <label className="form-label">Description of Incident</label>
                        <textarea 
                            name="description" 
                            className="form-control" 
                            rows="5" 
                            onChange={handleChange} 
                            required 
                            placeholder="Please describe exactly what happened..."
                        ></textarea>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Suspect Details (Phone, Email, URLs, etc.) - Optional</label>
                        <textarea 
                            name="suspect_details" 
                            className="form-control" 
                            rows="2" 
                            onChange={handleChange}
                        ></textarea>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Upload Evidence (Screenshots, Documents)</label>
                        <input 
                            type="file" 
                            className="form-control" 
                            multiple 
                            onChange={handleFileChange} 
                            accept=".jpg,.jpeg,.png,.pdf,.doc,.docx" 
                        />
                        <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '0.5rem' }}>Max 5 files. Allowed types: JPG, PNG, PDF, DOC.</small>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                        <button type="button" className="btn btn-outline" onClick={() => navigate('/dashboard')}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Submitting...' : 'Submit Complaint'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SubmitComplaint;
