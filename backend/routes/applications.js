const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const Company = require('../models/Company');
const auth = require('../middleware/auth');

const router = express.Router();

const STAGE_STATUS_MAP = {
  Applied: 'pending',
  'Aptitude Cleared': 'shortlisted',
  'GD Cleared': 'shortlisted',
  'Technical Interview': 'interviewing',
  'HR Interview': 'interviewing',
  Selected: 'accepted',
  Rejected: 'rejected'
};

function getStageUpdatePayload(stage) {
  if (!stage) return null;
  return {
    stage,
    status: STAGE_STATUS_MAP[stage] || 'pending'
  };
}

router.get('/', auth, async (req, res) => {
  try {
    let query = {};
    if (req.userType === 'student') {
      query.applicant = req.userId;
    } else if (req.userType === 'recruiter') {
      const company = await Company.findOne({ recruiterId: req.userId });
      if (company) {
        query.company = company._id;
      }
    }

    const applications = await Application.find(query)
      .populate('job', 'title')
      .populate('applicant', 'fullname email phone studentProfile')
      .populate('company', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch applications', error: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id).populate('job', 'title').populate('applicant', 'fullname email').populate('company', 'name');
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, application });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch application', error: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    if (req.userType !== 'student') {
      return res.status(403).json({ success: false, message: 'Only students can apply for jobs' });
    }

    const job = await Job.findById(req.body.job);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    const existing = await Application.findOne({ applicant: req.userId, job: job._id });
    if (existing) {
      return res.status(409).json({ success: false, message: 'You have already applied for this job' });
    }

    const company = await Company.findById(job.company);
    if (!company || company.status !== 'active') {
      return res.status(403).json({ success: false, message: 'This job is not available for applications' });
    }

    const application = await Application.create({
      ...req.body,
      applicant: req.userId,
      company: job.company,
      status: 'pending',
      stage: 'Applied'
    });

    job.applications.push(application._id);
    await job.save();

    res.status(201).json({ success: true, application });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to create application', error: error.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

    const company = await Company.findOne({ recruiterId: req.userId });
    const isApplicant = application.applicant.toString() === req.userId.toString();
    const isRecruiterForCompany = Boolean(company && application.company.toString() === company._id.toString());
    const isAdmin = req.userType === 'admin';
    const canManageStage = isAdmin || isRecruiterForCompany;

    const stageUpdate = getStageUpdatePayload(req.body.stage);
    const hasStageChange = Boolean(stageUpdate);
    const hasStatusChange = Object.prototype.hasOwnProperty.call(req.body, 'status');

    if ((hasStageChange || hasStatusChange) && !canManageStage) {
      return res.status(403).json({ success: false, message: 'Only recruiters and admins can update application stages' });
    }

    const updatePayload = { ...req.body };
    if (hasStageChange) {
      Object.assign(updatePayload, stageUpdate);
    }

    if (hasStatusChange && !hasStageChange && !canManageStage) {
      return res.status(403).json({ success: false, message: 'Only recruiters and admins can update application status' });
    }

    if (!isApplicant && !canManageStage && Object.keys(updatePayload).some(key => !['job', 'coverLetter', 'resumeUrl'].includes(key))) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const updatedApplication = await Application.findByIdAndUpdate(
      req.params.id,
      updatePayload,
      { new: true, runValidators: true }
    );

    res.json({ success: true, application: updatedApplication });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to update application', error: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

    const company = await Company.findOne({ recruiterId: req.userId });
    const isApplicant = application.applicant.toString() === req.userId.toString();
    const isRecruiterForCompany = Boolean(company && application.company.toString() === company._id.toString());

    if (!isApplicant && !isRecruiterForCompany) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await Application.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Application deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete application', error: error.message });
  }
});

module.exports = router;
