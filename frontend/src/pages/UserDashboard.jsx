import React, { useState, useEffect } from 'react';
import api from '../services/api';

const UserDashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const response = await api.get('/complaints/my-complaints');
            setComplaints(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching complaints', error);
            setLoading(false);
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
                <h1 className="page-title" style={{ fontSize: '2rem' }}>My Complaints</h1>
                <p className="page-subtitle">Track the status of your reported incidents.</p>
            </div>

            {complaints.length === 0 ? (
                <div className="card empty-state">
                    <h3>No complaints found</h3>
                    <p>You haven't reported any incidents yet.</p>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Complaint ID</th>
                                <th>Date</th>
                                <th>Crime Type</th>
                                <th>Status</th>
                                <th>Admin Remarks</th>
                            </tr>
                        </thead>
                        <tbody>
                            {complaints.map(complaint => (
                                <tr key={complaint._id}>
                                    <td style={{ fontWeight: '500', color: 'var(--primary-color)' }}>{complaint.complaint_id}</td>
                                    <td>{new Date(complaint.createdAt).toLocaleDateString()}</td>
                                    <td>{complaint.crime_type}</td>
                                    <td>
                                        <span className={getStatusBadgeClass(complaint.status)}>
                                            {complaint.status}
                                        </span>
                                    </td>
                                    <td style={{ color: complaint.admin_remark ? 'inherit' : 'var(--text-muted)' }}>
                                        {complaint.admin_remark || 'No remarks yet'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default UserDashboard;
