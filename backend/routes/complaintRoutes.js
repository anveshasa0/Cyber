const express = require('express');
const router = express.Router();
const { submitComplaint, getMyComplaints } = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/', protect, upload.array('evidence', 5), submitComplaint);
router.get('/my-complaints', protect, getMyComplaints);

module.exports = router;
