const express = require('express');
const SelectionRound = require('../models/SelectionRound');
const Application = require('../models/Application');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const rounds = await SelectionRound.find().populate('application').populate('interviewer', 'fullname').sort({ order: 1 });
    res.json({ success: true, selectionRounds: rounds });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch selection rounds', error: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const round = await SelectionRound.findById(req.params.id).populate('application').populate('interviewer', 'fullname');
    if (!round) return res.status(404).json({ success: false, message: 'Selection round not found' });
    res.json({ success: true, selectionRound: round });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch selection round', error: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.body.application);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

    const round = await SelectionRound.create({
      ...req.body,
      createdBy: req.userId
    });

    application.selectionRounds.push(round._id);
    await application.save();

    res.status(201).json({ success: true, selectionRound: round });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to create selection round', error: error.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const round = await SelectionRound.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!round) return res.status(404).json({ success: false, message: 'Selection round not found' });
    res.json({ success: true, selectionRound: round });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to update selection round', error: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const round = await SelectionRound.findByIdAndDelete(req.params.id);
    if (!round) return res.status(404).json({ success: false, message: 'Selection round not found' });
    res.json({ success: true, message: 'Selection round deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete selection round', error: error.message });
  }
});

module.exports = router;
