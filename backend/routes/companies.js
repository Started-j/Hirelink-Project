const express = require('express');
const Company = require('../models/Company');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/me', auth, async (req, res) => {
  try {
    const company = await Company.findOne({ recruiterId: req.userId }).populate('recruiterId', 'fullname email');
    res.json({ success: true, company });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch recruiter company', error: error.message });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const companies = await Company.find(filter).populate('recruiterId', 'fullname email').sort({ createdAt: -1 });
    res.json({ success: true, companies });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch companies', error: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id).populate('recruiterId', 'fullname email');
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    res.json({ success: true, company });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch company', error: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const recruiter = await User.findById(req.userId);
    if (!recruiter || recruiter.userType !== 'recruiter') {
      return res.status(403).json({ success: false, message: 'Only recruiters can create companies' });
    }

    const existingCompany = await Company.findOne({ recruiterId: req.userId });
    if (existingCompany) {
      return res.status(409).json({ success: false, message: 'A company profile already exists for this recruiter' });
    }

    const company = await Company.create({
      ...req.body,
      status: req.body.status || 'pending',
      recruiterId: req.userId,
      createdBy: req.userId
    });

    res.status(201).json({ success: true, company });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to create company', error: error.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const company = await Company.findOneAndUpdate(
      { _id: req.params.id, recruiterId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!company) return res.status(404).json({ success: false, message: 'Company not found or unauthorized' });
    res.json({ success: true, company });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to update company', error: error.message });
  }
});

router.patch('/:id/status', auth, async (req, res) => {
  try {
    const actor = await User.findById(req.userId);
    if (!actor || actor.userType !== 'institute') {
      return res.status(403).json({ success: false, message: 'Only admins can approve or reject companies' });
    }

    const { status } = req.body;
    if (!['active', 'inactive', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid company status' });
    }

    const update = { status };
    if (status === 'active' || status === 'inactive') {
      update.approvedAt = new Date();
      update.approvedBy = req.userId;
    } else {
      update.approvedAt = undefined;
      update.approvedBy = undefined;
    }

    const company = await Company.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });

    res.json({ success: true, company });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to update company status', error: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const company = await Company.findOneAndDelete({ _id: req.params.id, recruiterId: req.userId });
    if (!company) return res.status(404).json({ success: false, message: 'Company not found or unauthorized' });
    res.json({ success: true, message: 'Company deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete company', error: error.message });
  }
});

module.exports = router;
