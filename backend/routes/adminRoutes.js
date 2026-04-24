const express = require('express');
const router = express.Router();
const { getAllComplaints, updateComplaintStatus, addAdminRemark } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/complaints', protect, admin, getAllComplaints);
router.put('/complaints/:id/status', protect, admin, updateComplaintStatus);
router.put('/complaints/:id/remark', protect, admin, addAdminRemark);

module.exports = router;
