const express = require('express');
const Assignment = require('../models/Assignment');

const router = express.Router();

// GET /api/assignments — list all published assignments
router.get('/', async (req, res, next) => {
  try {
    const assignments = await Assignment.find({ isPublished: true })
      .select('title description difficulty tags createdAt')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: assignments });
  } catch (err) {
    next(err);
  }
});

// GET /api/assignments/:id — get one assignment with full data
router.get('/:id', async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id).lean();
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }
    res.json({ success: true, data: assignment });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
