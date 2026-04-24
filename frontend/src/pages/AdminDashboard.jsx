import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AdminDashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [remark, setRemark] = useState('');

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const response = await api.get('/admin/complaints');
            setComplaints(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching complaints', error);
            setLoading(false);
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            await api.put(`/admin/complaints/${id}/status`, { status: newStatus });
            fetchComplaints();
        } catch (error) {
            console.error('Error updating status', error);
        }
    };

    const handleAddRemark = async (e) => {
        e.preventDefault();
        if (!selectedComplaint) return;
        
        try {
            await api.put(`/admin/complaints/${selectedComplaint._id}/remark`, { remark });
            setSelectedComplaint(null);
            setRemark('');
            fetchComplaints();
        } catch (error) {
            console.error('Error adding remark', error);
        }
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

    if (loading) return <div className="page-wrapper container" style={{textAlign: 'center'}}>Loading...</div>;

    return (
        <div className="page-wrapper container">
            <div className="page-header" style={{ textAlign: 'left', marginBottom: '2rem' }}>
                <h1 className="page-title" style={{ fontSize: '2rem' }}>Admin Dashboard</h1>
                <p className="page-subtitle">Manage and verify reported cyber crimes.</p>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Complaint ID</th>
                            <th>User Name</th>
                            <th>Crime Type</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {complaints.map(complaint => (
                            <tr key={complaint._id}>
                                <td style={{ fontWeight: '500', color: 'var(--primary-color)' }}>{complaint.complaint_id}</td>
                                <td>{complaint.user_id?.name || 'Unknown'}</td>
                                <td>{complaint.crime_type}</td>
                                <td>{new Date(complaint.createdAt).toLocaleDateString()}</td>
                                <td>
                                    <select 
                                        value={complaint.status} 
                                        onChange={(e) => handleStatusChange(complaint._id, e.target.value)}
                                        style={{ padding: '0.25rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="Approved">Approved</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Resolved">Resolved</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                </td>
                                <td>
                                    <button 
                                        className="btn btn-outline" 
                                        style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                                        onClick={() => {
                                            setSelectedComplaint(complaint);
                                            setRemark(complaint.admin_remark);
                                        }}
                                    >
                                        Manage
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {selectedComplaint && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                    <div className="card" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.25rem' }}>Manage Complaint {selectedComplaint.complaint_id}</h3>
                            <button onClick={() => setSelectedComplaint(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                        </div>
                        
                        <div style={{ marginBottom: '1.5rem', background: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius)' }}>
                            <p><strong>Reporter:</strong> {selectedComplaint.user_id?.name} ({selectedComplaint.user_id?.email})</p>
                            <p><strong>Crime Type:</strong> {selectedComplaint.crime_type}</p>
                            <p><strong>Incident Date:</strong> {new Date(selectedComplaint.incident_date).toLocaleDateString()}</p>
                            <p><strong>Description:</strong></p>
                            <p style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap' }}>{selectedComplaint.description}</p>
                            {selectedComplaint.suspect_details && (
                                <>
                                    <p style={{ marginTop: '1rem' }}><strong>Suspect Details:</strong></p>
                                    <p style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap' }}>{selectedComplaint.suspect_details}</p>
                                </>
                            )}
                            <p style={{ marginTop: '1rem' }}><strong>System Status:</strong> {selectedComplaint.forwarded_to_cyber_dept ? 'Forwarded to Cyber Dept' : 'Awaiting Review'} | Assigned: {selectedComplaint.assigned_to}</p>
                        </div>

                        <form onSubmit={handleAddRemark}>
                            <div className="form-group">
                                <label className="form-label">Add Admin Remark</label>
                                <textarea 
                                    className="form-control" 
                                    rows="3" 
                                    value={remark} 
                                    onChange={(e) => setRemark(e.target.value)}
                                    placeholder="Add notes for the user..."
                                ></textarea>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                <button type="button" className="btn btn-outline" onClick={() => setSelectedComplaint(null)}>Close</button>
                                <button type="submit" className="btn btn-primary">Save Remark</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
