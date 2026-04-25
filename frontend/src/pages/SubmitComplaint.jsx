import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const MAX_FILES = 5;
const MIN_DESCRIPTION_LENGTH = 20;

const mergeFiles = (existingFiles, newFiles) => {
    const dedupedFilesMap = new Map();

    [...existingFiles, ...newFiles].forEach((file) => {
        const signature = `${file.name}-${file.size}-${file.lastModified}`;
        dedupedFilesMap.set(signature, file);
    });

    return Array.from(dedupedFilesMap.values());
};

const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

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
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const today = useMemo(() => new Date().toISOString().split('T')[0], []);

    const completionScore = useMemo(() => {
        let score = 0;

        if (formData.crime_type) score += 20;
        if (formData.incident_date) score += 20;
        if (formData.description.trim().length >= MIN_DESCRIPTION_LENGTH) score += 35;
        if (formData.suspect_details.trim().length > 0) score += 10;
        if (files.length > 0) score += 15;

        return score;
    }, [formData, files]);

    const filePreviews = useMemo(
        () =>
            files.map((file) => {
                const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)$/i.test(file.name);
                return {
                    file,
                    isImage,
                    previewUrl: isImage ? URL.createObjectURL(file) : ''
                };
            }),
        [files]
    );

    useEffect(() => {
        return () => {
            filePreviews.forEach((preview) => {
                if (preview.previewUrl) {
                    URL.revokeObjectURL(preview.previewUrl);
                }
            });
        };
    }, [filePreviews]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'incident_date' && value > today) {
            setError('Incident date cannot be in the future.');
        } else {
            setError('');
        }

        setFormData({ ...formData, [name]: value });
    };

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files || []);
        const mergedFiles = mergeFiles(files, selectedFiles);

        if (mergedFiles.length > MAX_FILES) {
            setError(`You can upload up to ${MAX_FILES} files only.`);
        } else {
            setError('');
        }

        setFiles(mergedFiles.slice(0, MAX_FILES));
        e.target.value = '';
    };

    const removeFile = (targetIndex) => {
        setFiles((prevFiles) => prevFiles.filter((_, index) => index !== targetIndex));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.incident_date > today) {
            return setError('Incident date cannot be in the future.');
        }

        if (formData.description.trim().length < MIN_DESCRIPTION_LENGTH) {
            return setError(`Please provide at least ${MIN_DESCRIPTION_LENGTH} characters in the description.`);
        }

        setLoading(true);
        setError('');
        setSuccess('');

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            data.append(key, formData[key]);
        });

        files.forEach((file) => {
            data.append('evidence', file);
        });

        try {
            await api.post('/complaints', data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            setSuccess('Complaint submitted successfully. Redirecting to your dashboard...');
            setTimeout(() => navigate('/dashboard'), 900);
        } catch (err) {
            setError(err.response?.data?.message || 'Error submitting complaint');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-wrapper container">
            <div className="submit-layout">
                <div className="card submit-main">
                    <h2 style={{ marginBottom: '0.5rem', fontSize: '1.75rem' }}>Report a Cyber Crime</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                        Share complete and accurate details so the investigation team can act quickly.
                    </p>

                    {error && <div className="form-alert form-alert-danger">{error}</div>}
                    {success && <div className="form-alert form-alert-success">{success}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-section">
                            <h3 className="section-title">Incident Information</h3>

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
                                    <input
                                        type="date"
                                        name="incident_date"
                                        className="form-control"
                                        onChange={handleChange}
                                        value={formData.incident_date}
                                        max={today}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <h3 className="section-title">Narrative</h3>

                            <div className="form-group">
                                <label className="form-label">Description of Incident</label>
                                <textarea
                                    name="description"
                                    className="form-control"
                                    rows="5"
                                    onChange={handleChange}
                                    value={formData.description}
                                    required
                                    placeholder="Please describe exactly what happened..."
                                ></textarea>
                                <div className="field-meta">
                                    <span>Minimum {MIN_DESCRIPTION_LENGTH} characters recommended.</span>
                                    <span>{formData.description.length} chars</span>
                                </div>
                            </div>

                            <div className="form-group" style={{ marginBottom: 0 }}>
                                <label className="form-label">Suspect Details (Phone, Email, URLs, etc.) - Optional</label>
                                <textarea
                                    name="suspect_details"
                                    className="form-control"
                                    rows="2"
                                    value={formData.suspect_details}
                                    onChange={handleChange}
                                ></textarea>
                            </div>
                        </div>

                        <div className="form-section" style={{ marginBottom: 0 }}>
                            <h3 className="section-title">Evidence Upload</h3>
                            <div className="upload-panel">
                                <input
                                    id="evidence-input"
                                    type="file"
                                    className="form-control"
                                    multiple
                                    onChange={handleFileChange}
                                    accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                                />
                                <small className="upload-help-text">
                                    Max {MAX_FILES} files. Allowed: JPG, PNG, PDF, DOC, DOCX.
                                </small>
                            </div>

                            {filePreviews.length > 0 && (
                                <div className="selected-files-grid">
                                    {filePreviews.map((preview, index) => (
                                        <div key={`${preview.file.name}-${preview.file.lastModified}`} className="selected-file-card">
                                            {preview.isImage ? (
                                                <img src={preview.previewUrl} alt={preview.file.name} className="selected-file-image" />
                                            ) : (
                                                <div className="selected-file-doc">DOC</div>
                                            )}

                                            <div className="selected-file-meta">
                                                <p className="selected-file-name">{preview.file.name}</p>
                                                <p className="selected-file-size">{formatFileSize(preview.file.size)}</p>
                                            </div>

                                            <button
                                                type="button"
                                                className="remove-file-btn"
                                                onClick={() => removeFile(index)}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="submit-actions">
                            <button type="button" className="btn btn-outline" onClick={() => navigate('/dashboard')}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Submitting...' : 'Submit Complaint'}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="submit-side">
                    <div className="card submit-progress-card">
                        <h3 style={{ marginBottom: '0.8rem' }}>Report Completion</h3>
                        <div className="progress-shell">
                            <div className="progress-fill" style={{ width: `${completionScore}%` }} />
                        </div>
                        <p className="progress-text">{completionScore}% complete</p>
                        <p className="table-muted">Add strong description and evidence for faster verification.</p>
                    </div>

                    <div className="card submit-tips-card">
                        <h3 style={{ marginBottom: '0.8rem' }}>Quick Tips</h3>
                        <ul className="tips-list">
                            <li>Include exact date and time of the incident if known.</li>
                            <li>Attach screenshots or documents that prove the activity.</li>
                            <li>Mention scam numbers, emails, payment IDs, or URLs.</li>
                            <li>Avoid sharing bank PIN/OTP in your report.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SubmitComplaint;
