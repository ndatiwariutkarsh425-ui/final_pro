const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const { protect } = require('../middleware/authMiddleware');

// GET all students — protected (must be logged in)
router.get('/', protect, async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST add a new student — protected
router.post('/', protect, async (req, res) => {
  try {
    const { name, rollNumber, class: className } = req.body;
    const student = await Student.create({ name, rollNumber, class: className });
    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;