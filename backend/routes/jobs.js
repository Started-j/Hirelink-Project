const express = require('express');
const Job = require('../models/Job');
const Company = require('../models/Company');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    let query = {};

    if (req.userType === 'student') {
      const approvedCompanies = await Company.find({ status: 'active' }).select('_id');
      query = { status: 'active', company: { $in: approvedCompanies.map(company => company._id) }, approvalStatus: 'approved' };
    } else if (req.userType === 'recruiter') {
      query = { postedBy: req.userId };
    } else if (req.userType === 'institute') {
      // allow admin to filter by approvalStatus if provided
      if (req.query.approvalStatus) query.approvalStatus = req.query.approvalStatus;
      // otherwise admins see all jobs
    }

    const jobs = await Job.find(query)
      .populate('company', 'name location status')
      .populate('postedBy', 'fullname email')
      .sort({ createdAt: -1 });

    res.json({ success: true, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch jobs', error: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('company', 'name location').populate('postedBy', 'fullname email');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch job', error: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const company = await Company.findOne({ recruiterId: req.userId });
    if (!company) return res.status(403).json({ success: false, message: 'No company associated with this recruiter' });

    // Allow recruiters to create job drafts even if company is pending approval.
    const job = await Job.create({
      ...req.body,
      status: req.body.status || 'draft',
      approvalStatus: 'pending',
      company: company._id,
      postedBy: req.userId
    });

    company.jobs.push(job._id);
    await company.save();

    res.status(201).json({ success: true, job });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to create job', error: error.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, postedBy: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!job) return res.status(404).json({ success: false, message: 'Job not found or unauthorized' });
    res.json({ success: true, job });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to update job', error: error.message });
  }
});

// Admin can approve/reject jobs
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const actor = req.userId && req.userType ? await require('../models/User').findById(req.userId) : null;
    if (!actor || actor.userType !== 'institute') {
      return res.status(403).json({ success: false, message: 'Only admins can approve or reject jobs' });
    }

    const { approvalStatus } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(approvalStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid approval status' });
    }

    const update = { approvalStatus };
    if (approvalStatus === 'approved') {
      // Ensure company is active before approving a job
      const jobDoc = await Job.findById(req.params.id).populate('company');
      if (!jobDoc) return res.status(404).json({ success: false, message: 'Job not found' });
      if (!jobDoc.company || jobDoc.company.status !== 'active') {
        return res.status(400).json({ success: false, message: 'Company must be approved before approving jobs. Approve the company first.' });
      }
      update.approvedAt = new Date();
      update.approvedBy = req.userId;
      update.status = 'active';
    } else if (approvalStatus === 'rejected') {
      // clear approval metadata for rejected jobs and mark closed
      update.approvedAt = null;
      update.approvedBy = null;
      update.status = 'closed';
    } else {
      update.approvedAt = null;
      update.approvedBy = null;
      update.status = 'draft';
    }

    const job = await Job.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    res.json({ success: true, job });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to update job approval status', error: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, postedBy: req.userId });
    if (!job) return res.status(500).json({ success: false, message: 'Job not found or unauthorized' });
    res.json({ success: true, message: 'Job deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete job', error: error.message });
  }
});

module.exports = router;
