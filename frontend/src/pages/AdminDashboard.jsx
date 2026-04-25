import React, { useState, useEffect, useMemo } from 'react';
import api from '../services/api';

const STATUS_OPTIONS = ['Pending', 'Approved', 'In Progress', 'Resolved', 'Rejected'];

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

const AdminDashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [remark, setRemark] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [error, setError] = useState('');
    const [updatingStatusId, setUpdatingStatusId] = useState('');
    const [savingRemark, setSavingRemark] = useState(false);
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
            const response = await api.get('/admin/complaints');
            setComplaints(response.data);
        } catch (error) {
            console.error('Error fetching complaints', error);
            setError('Unable to load complaints. Please try again.');
        } finally {
            if (showLoader) {
                setLoading(false);
            }
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        setUpdatingStatusId(id);
        try {
            setError('');
            await api.put(`/admin/complaints/${id}/status`, { status: newStatus });

            setComplaints((prevComplaints) =>
                prevComplaints.map((complaint) =>
                    complaint._id === id ? { ...complaint, status: newStatus } : complaint
                )
            );

            setSelectedComplaint((prevComplaint) => {
                if (!prevComplaint || prevComplaint._id !== id) return prevComplaint;
                return { ...prevComplaint, status: newStatus };
            });

            fetchComplaints(false);
        } catch (error) {
            console.error('Error updating status', error);
            setError('Unable to update complaint status.');
        } finally {
            setUpdatingStatusId('');
        }
    };

    const handleAddRemark = async (e) => {
        e.preventDefault();
        if (!selectedComplaint) return;
        
        try {
            setSavingRemark(true);
            setError('');

            const response = await api.put(`/admin/complaints/${selectedComplaint._id}/remark`, { remark });
            const updatedRemark = response.data.admin_remark || '';

            setComplaints((prevComplaints) =>
                prevComplaints.map((complaint) =>
                    complaint._id === selectedComplaint._id
                        ? { ...complaint, admin_remark: updatedRemark }
                        : complaint
                )
            );

            setSelectedComplaint((prevComplaint) => {
                if (!prevComplaint) return prevComplaint;
                return { ...prevComplaint, admin_remark: updatedRemark };
            });
        } catch (error) {
            console.error('Error adding remark', error);
            setError('Unable to save admin remark.');
        } finally {
            setSavingRemark(false);
        }
    };

    const openComplaintModal = (complaint) => {
        setSelectedComplaint(complaint);
        setRemark(complaint.admin_remark || '');

        const firstImage = (complaint.evidence_files || []).find((filePath) => isImageFile(filePath));
        setActiveEvidence(firstImage ? buildEvidenceUrl(firstImage) : '');
    };

    const closeComplaintModal = () => {
        setSelectedComplaint(null);
        setRemark('');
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
                complaint.user_id?.name,
                complaint.user_id?.email
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return searchableText.includes(normalizedSearchTerm);
        });
    }, [complaints, searchTerm, statusFilter]);

    const selectedEvidenceFiles = selectedComplaint?.evidence_files || [];

    if (loading) return <div className="page-wrapper container" style={{textAlign: 'center'}}>Loading...</div>;

    return (
        <div className="page-wrapper container admin-dashboard">
            <div className="page-header admin-header">
                <h1 className="page-title" style={{ fontSize: '2rem' }}>Admin Dashboard</h1>
                <p className="page-subtitle">Manage and verify reported cyber crimes.</p>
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
                        placeholder="Search by complaint ID, crime type, reporter name or email"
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
                        <option value="All">All Statuses</option>
                        {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                                {status}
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

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Complaint</th>
                            <th>Reporter</th>
                            <th>Submitted</th>
                            <th>Status</th>
                            <th>Evidence</th>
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
                                            <div>{complaint.user_id?.name || 'Unknown'}</div>
                                            <div className="table-muted">{complaint.user_id?.email || 'No email'}</div>
                                        </td>
                                        <td>
                                            <div>{formatDate(complaint.createdAt)}</div>
                                            <div className="table-muted">Incident: {formatDate(complaint.incident_date)}</div>
                                        </td>
                                        <td>
                                            <select
                                                className="status-select"
                                                value={complaint.status}
                                                onChange={(e) => handleStatusChange(complaint._id, e.target.value)}
                                                disabled={updatingStatusId === complaint._id}
                                            >
                                                {STATUS_OPTIONS.map((status) => (
                                                    <option key={status} value={status}>
                                                        {status}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td>
                                            <span className={`evidence-pill ${evidenceCount > 0 ? 'evidence-available' : ''}`}>
                                                {evidenceCount} file{evidenceCount === 1 ? '' : 's'}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="btn btn-outline btn-sm"
                                                type="button"
                                                onClick={() => openComplaintModal(complaint)}
                                            >
                                                Open Report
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

            {selectedComplaint && (
                <div className="modal-backdrop" onClick={closeComplaintModal}>
                    <div className="card admin-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="admin-modal-header">
                            <h3 style={{ fontSize: '1.25rem' }}>Report {selectedComplaint.complaint_id}</h3>
                            <button type="button" className="icon-close-btn" onClick={closeComplaintModal}>
                                &times;
                            </button>
                        </div>

                        <div className="admin-modal-body">
                            <div className="detail-grid">
                                <div className="detail-panel">
                                    <h4 className="detail-title">Case Details</h4>

                                    <div className="detail-line">
                                        <span>Reporter</span>
                                        <strong>
                                            {selectedComplaint.user_id?.name || 'Unknown'}
                                            {selectedComplaint.user_id?.email ? ` (${selectedComplaint.user_id.email})` : ''}
                                        </strong>
                                    </div>

                                    <div className="detail-line">
                                        <span>Crime Type</span>
                                        <strong>{selectedComplaint.crime_type}</strong>
                                    </div>

                                    <div className="detail-line">
                                        <span>Incident Date</span>
                                        <strong>{formatDate(selectedComplaint.incident_date)}</strong>
                                    </div>

                                    <div className="detail-line detail-status-line">
                                        <span>Status</span>
                                        <select
                                            className="status-select"
                                            value={selectedComplaint.status}
                                            onChange={(e) => handleStatusChange(selectedComplaint._id, e.target.value)}
                                            disabled={updatingStatusId === selectedComplaint._id}
                                        >
                                            {STATUS_OPTIONS.map((status) => (
                                                <option key={status} value={status}>
                                                    {status}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="detail-line">
                                        <span>Routing</span>
                                        <strong>
                                            {selectedComplaint.forwarded_to_cyber_dept
                                                ? 'Forwarded to Cyber Department'
                                                : 'Awaiting Review'}
                                        </strong>
                                    </div>

                                    <div className="detail-line">
                                        <span>Assigned To</span>
                                        <strong>{selectedComplaint.assigned_to || 'Not Assigned'}</strong>
                                    </div>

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
                                </div>

                                <div className="detail-panel">
                                    <h4 className="detail-title">Evidence</h4>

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
                                        <p className="table-muted">No evidence uploaded by the user.</p>
                                    )}
                                </div>
                            </div>

                            <form onSubmit={handleAddRemark} className="remark-form">
                                <div className="form-group">
                                    <label className="form-label">Admin Remark</label>
                                    <textarea
                                        className="form-control"
                                        rows="3"
                                        value={remark}
                                        onChange={(e) => setRemark(e.target.value)}
                                        placeholder="Add notes for the user..."
                                    ></textarea>
                                </div>

                                <div className="modal-actions">
                                    <button type="button" className="btn btn-outline" onClick={closeComplaintModal}>
                                        Close
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={savingRemark}
                                    >
                                        {savingRemark ? 'Saving...' : 'Save Remark'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
