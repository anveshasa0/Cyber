const Complaint = require('../models/Complaint');

exports.submitComplaint = async (req, res) => {
    try {
        const { crime_type, description, incident_date, suspect_details } = req.body;
        
        let evidence_files = [];
        if (req.files) {
            evidence_files = req.files.map(file => file.path);
        }

        const complaint_id = `CMP-${Date.now()}`;

        const complaint = await Complaint.create({
            complaint_id,
            user_id: req.user._id,
            crime_type,
            description,
            incident_date,
            suspect_details,
            evidence_files
        });

        res.status(201).json(complaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({ user_id: req.user._id }).sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
