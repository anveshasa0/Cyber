const Complaint = require('../models/Complaint');

exports.getAllComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find().populate('user_id', 'name email phone').sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateComplaintStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const complaint = await Complaint.findById(req.params.id);

        if (complaint) {
            complaint.status = status;
            
            // Simulate routing
            if (status === 'In Progress' || status === 'Approved') {
                complaint.forwarded_to_cyber_dept = true;
                complaint.assigned_to = "Cyber Agent X";
            }
            
            const updatedComplaint = await complaint.save();
            res.json(updatedComplaint);
        } else {
            res.status(404).json({ message: 'Complaint not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.addAdminRemark = async (req, res) => {
    try {
        const { remark } = req.body;
        const complaint = await Complaint.findById(req.params.id);

        if (complaint) {
            complaint.admin_remark = remark;
            const updatedComplaint = await complaint.save();
            res.json(updatedComplaint);
        } else {
            res.status(404).json({ message: 'Complaint not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
