const express = require('express');
const Interview = require('../models/Interview');
const Application = require('../models/Application');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const interviews = await Interview.find().populate('application').populate('candidate', 'fullname email').populate('interviewer', 'fullname').sort({ scheduledAt: 1 });
    res.json({ success: true, interviews });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch interviews', error: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id).populate('application').populate('candidate', 'fullname email').populate('interviewer', 'fullname');
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    res.json({ success: true, interview });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch interview', error: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.body.application);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

    const interview = await Interview.create({
      ...req.body,
      candidate: application.applicant,
      createdBy: req.userId
    });

    application.interviews.push(interview._id);
    await application.save();

    res.status(201).json({ success: true, interview });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to create interview', error: error.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const interview = await Interview.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    res.json({ success: true, interview });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to update interview', error: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const interview = await Interview.findByIdAndDelete(req.params.id);
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    res.json({ success: true, message: 'Interview deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete interview', error: error.message });
  }
});

module.exports = router;
