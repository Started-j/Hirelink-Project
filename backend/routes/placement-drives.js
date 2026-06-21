const express = require('express');
const PlacementDrive = require('../models/PlacementDrive');
const Company = require('../models/Company');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const drives = await PlacementDrive.find().populate('company', 'name location').populate('organizer', 'fullname').sort({ driveDate: 1 });
    res.json({ success: true, placementDrives: drives });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch placement drives', error: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const drive = await PlacementDrive.findById(req.params.id).populate('company', 'name location').populate('organizer', 'fullname');
    if (!drive) return res.status(404).json({ success: false, message: 'Placement drive not found' });
    res.json({ success: true, placementDrive: drive });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch placement drive', error: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const company = await Company.findOne({ recruiterId: req.userId });
    if (!company) return res.status(403).json({ success: false, message: 'No company associated with this recruiter' });

    const drive = await PlacementDrive.create({
      ...req.body,
      company: company._id,
      organizer: req.userId,
      createdBy: req.userId
    });

    company.placementDrives.push(drive._id);
    await company.save();

    res.status(201).json({ success: true, placementDrive: drive });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to create placement drive', error: error.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const drive = await PlacementDrive.findOneAndUpdate(
      { _id: req.params.id, organizer: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!drive) return res.status(404).json({ success: false, message: 'Placement drive not found or unauthorized' });
    res.json({ success: true, placementDrive: drive });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to update placement drive', error: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const drive = await PlacementDrive.findOneAndDelete({ _id: req.params.id, organizer: req.userId });
    if (!drive) return res.status(404).json({ success: false, message: 'Placement drive not found or unauthorized' });
    res.json({ success: true, message: 'Placement drive deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete placement drive', error: error.message });
  }
});

module.exports = router;
