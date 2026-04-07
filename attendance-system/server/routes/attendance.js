const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const { protect } = require('../middleware/authMiddleware');

// POST mark attendance for a student
router.post('/', protect, async (req, res) => {
  try {
    const { studentId, date, status, method } = req.body;
    const record = await Attendance.create({
      student: studentId,
      date,
      status,
      method,
      markedBy: req.user._id    // from the auth middleware
    });
    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET attendance for a specific date
router.get('/:date', protect, async (req, res) => {
  try {
    const records = await Attendance.find({ date: req.params.date })
      .populate('student', 'name rollNumber class');  // fills in student details
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;