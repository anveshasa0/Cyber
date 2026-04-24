const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
    complaint_id: { type: String, required: true, unique: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    crime_type: { type: String, required: true },
    description: { type: String, required: true },
    incident_date: { type: Date, required: true },
    suspect_details: { type: String },
    evidence_files: [{ type: String }],
    status: { 
        type: String, 
        enum: ['Pending', 'Approved', 'In Progress', 'Resolved', 'Rejected'],
        default: 'Pending'
    },
    admin_remark: { type: String, default: '' },
    assigned_to: { type: String, default: 'Not Assigned' },
    forwarded_to_cyber_dept: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Complaint', complaintSchema);
