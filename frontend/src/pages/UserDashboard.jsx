import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const STATUS_OPTIONS = ['All', 'Pending', 'Approved', 'In Progress', 'Resolved', 'Rejected'];
const STATUS_STEPS = ['Pending', 'Approved', 'In Progress', 'Resolved'];

const getBackendOrigin = () => {
    const baseURL = api.defaults.baseURL || 'http://localhost:5001/api';
    return baseURL.replace(/\/api\/?$/, '');
};

const buildEvidenceUrl = (filePath) => {
    if (!filePath) return '';

    const normalizedPath = filePath.replace(/\\/g, '/');
    if (/^https?:\/\//i.test(normalizedPath)) {
        return normalizedPath;
    }

    const pathWithSlash = normalizedPath.startsWith('/') ? normalizedPath : `/${normalizedPath}`;
    return `${getBackendOrigin()}${pathWithSlash}`;
};

const isImageFile = (filePath = '') => /\.(jpg|jpeg|png|gif|webp)$/i.test(filePath);

const getFileName = (filePath = '') => {
    const normalizedPath = filePath.replace(/\\/g, '/');
    return normalizedPath.split('/').pop() || 'attachment';
};

const formatDate = (value) => {
    if (!value) return '-';
    const dateValue = new Date(value);
    if (Number.isNaN(dateValue.getTime())) return '-';
    return dateValue.toLocaleDateString();
};

const UserDashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [activeEvidence, setActiveEvidence] = useState('');

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async (showLoader = true) => {
        if (showLoader) {
            setLoading(true);
        }

        try {
            setError('');
            const response = await api.get('/complaints/my-complaints');
            setComplaints(response.data);
        } catch (error) {
            console.error('Error fetching complaints', error);
            setError('Unable to load your complaints right now.');
        } finally {
            if (showLoader) {
                setLoading(false);
            }
        }
    };

    const openComplaintModal = (complaint) => {
        setSelectedComplaint(complaint);
        const firstImage = (complaint.evidence_files || []).find((filePath) => isImageFile(filePath));
        setActiveEvidence(firstImage ? buildEvidenceUrl(firstImage) : '');
    };

    const closeComplaintModal = () => {
        setSelectedComplaint(null);
        setActiveEvidence('');
    };

    const getStatusBadgeClass = (status) => {
        switch(status) {
            case 'Pending': return 'badge badge-pending';
            case 'Approved': return 'badge badge-approved';
            case 'In Progress': return 'badge badge-progress';
            case 'Resolved': return 'badge badge-resolved';
            case 'Rejected': return 'badge badge-rejected';
            default: return 'badge';
        }
    };

    const statusCounts = useMemo(() => {
        const counts = {
            Pending: 0,
            Approved: 0,
            'In Progress': 0,
            Resolved: 0,
            Rejected: 0
        };

        complaints.forEach((complaint) => {
            if (counts[complaint.status] !== undefined) {
                counts[complaint.status] += 1;
            }
        });

        return counts;
    }, [complaints]);

    const summaryCards = useMemo(
        () => [
            { label: 'Total Reports', value: complaints.length, toneClass: 'summary-total' },
            { label: 'Pending', value: statusCounts.Pending, toneClass: 'summary-pending' },
            { label: 'In Progress', value: statusCounts['In Progress'], toneClass: 'summary-progress' },
            { label: 'Resolved', value: statusCounts.Resolved, toneClass: 'summary-resolved' },
            { label: 'Rejected', value: statusCounts.Rejected, toneClass: 'summary-rejected' }
        ],
        [complaints.length, statusCounts]
    );

    const filteredComplaints = useMemo(() => {
        const normalizedSearchTerm = searchTerm.trim().toLowerCase();

        return complaints.filter((complaint) => {
            const statusMatches = statusFilter === 'All' || complaint.status === statusFilter;
            if (!statusMatches) return false;

            if (!normalizedSearchTerm) return true;

            const searchableText = [
                complaint.complaint_id,
                complaint.crime_type,
                complaint.description,
                complaint.admin_remark
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return searchableText.includes(normalizedSearchTerm);
        });
    }, [complaints, searchTerm, statusFilter]);

    const selectedEvidenceFiles = selectedComplaint?.evidence_files || [];

    const getStepStateClass = (currentStatus, step) => {
        if (currentStatus === 'Rejected') {
            return step === 'Pending' ? 'step-complete' : 'step-upcoming';
        }

        const currentIndex = STATUS_STEPS.indexOf(currentStatus);
        const stepIndex = STATUS_STEPS.indexOf(step);

        if (currentIndex === -1 || stepIndex === -1) return 'step-upcoming';
        if (stepIndex < currentIndex) return 'step-complete';
        if (stepIndex === currentIndex) return 'step-active';
        return 'step-upcoming';
    };

    if (loading) return <div className="page-wrapper container" style={{textAlign: 'center'}}>Loading...</div>;

    return (
        <div className="page-wrapper container user-dashboard">
            <div className="page-header admin-header">
                <h1 className="page-title" style={{ fontSize: '2rem' }}>My Complaints</h1>
                <p className="page-subtitle">Track the status of your reported incidents.</p>
            </div>

            <div className="summary-grid" style={{ marginBottom: '1.25rem' }}>
                {summaryCards.map((card) => (
                    <div key={card.label} className={`card summary-card ${card.toneClass}`}>
                        <p className="summary-label">{card.label}</p>
                        <p className="summary-value">{card.value}</p>
                    </div>
                ))}
            </div>

            <div className="card admin-toolbar" style={{ marginBottom: '1.25rem' }}>
                <div className="admin-search-wrap">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search by complaint ID, crime type or remark"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="admin-filters">
                    <select
                        className="form-control"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                                {status === 'All' ? 'All Statuses' : status}
                            </option>
                        ))}
                    </select>
                    <button type="button" className="btn btn-outline" onClick={() => fetchComplaints(false)}>
                        Refresh
                    </button>
                </div>
            </div>

            {error && (
                <div className="card" style={{ marginBottom: '1.25rem', color: 'var(--danger)' }}>
                    {error}
                </div>
            )}

            {complaints.length === 0 ? (
                <div className="card empty-state">
                    <h3>No complaints found</h3>
                    <p>You haven't reported any incidents yet.</p>
                    <div style={{ marginTop: '1rem' }}>
                        <Link to="/submit-complaint" className="btn btn-primary">
                            Report an Incident
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Complaint</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Evidence</th>
                                <th>Admin Remarks</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredComplaints.length > 0 ? (
                                filteredComplaints.map((complaint) => {
                                    const evidenceCount = complaint.evidence_files?.length || 0;

                                    return (
                                        <tr key={complaint._id}>
                                            <td>
                                                <div className="complaint-primary">{complaint.complaint_id}</div>
                                                <div className="complaint-secondary">{complaint.crime_type}</div>
                                            </td>
                                            <td>
                                                <div>{formatDate(complaint.createdAt)}</div>
                                                <div className="table-muted">Incident: {formatDate(complaint.incident_date)}</div>
                                            </td>
                                            <td>
                                                <span className={getStatusBadgeClass(complaint.status)}>
                                                    {complaint.status}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`evidence-pill ${evidenceCount > 0 ? 'evidence-available' : ''}`}>
                                                    {evidenceCount} file{evidenceCount === 1 ? '' : 's'}
                                                </span>
                                            </td>
                                            <td className="remark-preview">
                                                {complaint.admin_remark || 'No remarks yet'}
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline btn-sm"
                                                    onClick={() => openComplaintModal(complaint)}
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="6" className="empty-table-cell">
                                        No complaints matched your filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {selectedComplaint && (
                <div className="modal-backdrop" onClick={closeComplaintModal}>
                    <div className="card admin-modal user-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="admin-modal-header">
                            <h3 style={{ fontSize: '1.25rem' }}>Complaint {selectedComplaint.complaint_id}</h3>
                            <button type="button" className="icon-close-btn" onClick={closeComplaintModal}>
                                &times;
                            </button>
                        </div>

                        <div className="admin-modal-body">
                            <div className="detail-grid">
                                <div className="detail-panel">
                                    <h4 className="detail-title">Case Overview</h4>
                                    <div className="detail-line">
                                        <span>Crime Type</span>
                                        <strong>{selectedComplaint.crime_type}</strong>
                                    </div>
                                    <div className="detail-line">
                                        <span>Filed On</span>
                                        <strong>{formatDate(selectedComplaint.createdAt)}</strong>
                                    </div>
                                    <div className="detail-line">
                                        <span>Incident Date</span>
                                        <strong>{formatDate(selectedComplaint.incident_date)}</strong>
                                    </div>
                                    <div className="detail-line">
                                        <span>Current Status</span>
                                        <span className={getStatusBadgeClass(selectedComplaint.status)}>
                                            {selectedComplaint.status}
                                        </span>
                                    </div>

                                    <div className="status-track">
                                        {STATUS_STEPS.map((step) => (
                                            <div key={step} className={`status-step ${getStepStateClass(selectedComplaint.status, step)}`}>
                                                <span className="step-dot" />
                                                <span className="step-label">{step}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {selectedComplaint.status === 'Rejected' && (
                                        <p className="rejected-note">This complaint has been rejected by the review team.</p>
                                    )}

                                    <div className="detail-block">
                                        <h5>Description</h5>
                                        <p>{selectedComplaint.description}</p>
                                    </div>

                                    {selectedComplaint.suspect_details && (
                                        <div className="detail-block">
                                            <h5>Suspect Details</h5>
                                            <p>{selectedComplaint.suspect_details}</p>
                                        </div>
                                    )}

                                    <div className="detail-block admin-remark-block">
                                        <h5>Admin Remark</h5>
                                        <p>{selectedComplaint.admin_remark || 'No admin remark has been added yet.'}</p>
                                    </div>
                                </div>

                                <div className="detail-panel">
                                    <h4 className="detail-title">Your Uploaded Evidence</h4>

                                    {selectedEvidenceFiles.length > 0 ? (
                                        <>
                                            <div className="evidence-grid">
                                                {selectedEvidenceFiles.map((filePath) => {
                                                    const fileUrl = buildEvidenceUrl(filePath);
                                                    const fileName = getFileName(filePath);

                                                    if (isImageFile(filePath)) {
                                                        return (
                                                            <button
                                                                key={filePath}
                                                                type="button"
                                                                className={`evidence-thumb ${
                                                                    activeEvidence === fileUrl ? 'active' : ''
                                                                }`}
                                                                onClick={() => setActiveEvidence(fileUrl)}
                                                            >
                                                                <img src={fileUrl} alt={fileName} loading="lazy" />
                                                                <span>{fileName}</span>
                                                            </button>
                                                        );
                                                    }

                                                    return (
                                                        <a
                                                            key={filePath}
                                                            href={fileUrl}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="evidence-doc"
                                                        >
                                                            <strong>Document</strong>
                                                            <span>{fileName}</span>
                                                        </a>
                                                    );
                                                })}
                                            </div>

                                            {activeEvidence && (
                                                <div className="active-preview">
                                                    <img src={activeEvidence} alt="Selected evidence" />
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <p className="table-muted">No evidence was uploaded for this complaint.</p>
                                    )}
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn btn-outline" onClick={closeComplaintModal}>
                                    Close
                                </button>
                                <Link to="/submit-complaint" className="btn btn-primary">
                                    Submit New Complaint
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserDashboard;
