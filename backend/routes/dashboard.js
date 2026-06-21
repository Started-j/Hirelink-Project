const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const PlacementDrive = require('../models/PlacementDrive');
const Interview = require('../models/Interview');
const SelectionRound = require('../models/SelectionRound');

const router = express.Router();

router.get('/student', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user || user.userType !== 'student') {
      return res.status(403).json({ success: false, message: 'Student access required' });
    }

    const approvedCompanies = await Company.find({ status: 'active' }).select('_id');
    const [jobs, applications, interviews, placementDrives, alumni] = await Promise.all([
      Job.find({ status: 'active', approvalStatus: 'approved', company: { $in: approvedCompanies.map(company => company._id) } }).populate('company', 'name location').sort({ createdAt: -1 }),
      Application.find({ applicant: req.userId }).populate('job', 'title company').populate('company', 'name').sort({ createdAt: -1 }),
      Interview.find({ candidate: req.userId }).populate('interviewer', 'fullname').sort({ scheduledAt: 1 }),
      PlacementDrive.find({ status: { $in: ['scheduled', 'ongoing'] } }).populate('company', 'name location').sort({ driveDate: 1 }),
      User.find({ userType: 'student', _id: { $ne: req.userId } }).select('fullname studentProfile').sort({ fullname: 1 })
    ]);

    res.json({
      success: true,
      user,
      stats: {
        appliedJobs: applications.length,
        upcomingInterviews: interviews.filter(item => item.status === 'scheduled').length,
        placedStatus: Boolean(user.studentProfile?.placedStatus),
        activeDrives: placementDrives.length
      },
      jobs,
      applications,
      interviews,
      placementDrives,
      alumni
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load student dashboard', error: error.message });
  }
});

router.get('/recruiter', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user || user.userType !== 'recruiter') {
      return res.status(403).json({ success: false, message: 'Recruiter access required' });
    }

    const company = await Company.findOne({ recruiterId: req.userId });
    const [jobs, applications, interviews, placementDrives] = await Promise.all([
      Job.find({ postedBy: req.userId }).populate('company', 'name').sort({ createdAt: -1 }),
      company
        ? Application.find({ company: company._id }).populate('applicant', 'fullname email phone studentProfile').populate('job', 'title').sort({ createdAt: -1 })
        : [],
      Interview.find({ interviewer: req.userId }).populate('candidate', 'fullname email').populate('application').sort({ scheduledAt: 1 }),
      PlacementDrive.find({ organizer: req.userId }).populate('company', 'name location').sort({ driveDate: 1 })
    ]);

    res.json({
      success: true,
      user,
      company,
      stats: {
        totalJobs: jobs.length,
        activeJobs: jobs.filter(job => job.status === 'active').length,
        totalApplicants: applications.length,
        scheduledInterviews: interviews.filter(item => item.status === 'scheduled').length,
        activeDrives: placementDrives.filter(item => ['scheduled', 'ongoing'].includes(item.status)).length
      },
      jobs,
      applications,
      interviews,
      placementDrives
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load recruiter dashboard', error: error.message });
  }
});

router.get('/institute', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user || user.userType !== 'institute') {
      return res.status(403).json({ success: false, message: 'Institute access required' });
    }

    const [students, recruiters, placementDrives] = await Promise.all([
      User.find({ userType: 'student' }).select('fullname email studentProfile').sort({ fullname: 1 }),
      User.find({ userType: 'recruiter' }).select('fullname email recruiterProfile').sort({ fullname: 1 }),
      PlacementDrive.find({ status: { $in: ['scheduled', 'ongoing', 'completed'] } }).populate('company', 'name location').sort({ driveDate: 1 })
    ]);

    const totalStudents = students.length;
    const placedStudents = students.filter(student => student.studentProfile?.placedStatus).length;
    const placementRate = totalStudents ? Math.round((placedStudents / totalStudents) * 100) : 0;
    const pendingVerifications = recruiters.filter(recruiter => !recruiter.recruiterProfile?.approvedStatus).length;
    const ongoingDrives = placementDrives.filter(drive => ['scheduled', 'ongoing'].includes(drive.status)).length;
    const completedDrives = placementDrives.filter(drive => drive.status === 'completed').length;

    res.json({
      success: true,
      user,
      stats: {
        totalStudents,
        placedStudents,
        placementRate,
        registeredRecruiters: recruiters.length,
        pendingVerifications,
        ongoingDrives,
        completedDrives
      },
      students,
      recruiters,
      placementDrives
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load institute dashboard', error: error.message });
  }
});

router.get('/analytics', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user || user.userType !== 'recruiter') {
      return res.status(403).json({ success: false, message: 'Recruiter access required' });
    }

    const company = await Company.findOne({ recruiterId: req.userId });
    const companyFilter = company ? { company: company._id } : {};

    const [departmentStats, companySelections, companyApplications, funnelStats, selectionTrend] = await Promise.all([
      Application.aggregate([
        { $match: companyFilter },
        { $lookup: { from: 'users', localField: 'applicant', foreignField: '_id', as: 'applicantDetails' } },
        { $unwind: '$applicantDetails' },
        {
          $group: {
            _id: '$applicantDetails.studentProfile.major',
            total: { $sum: 1 },
            placed: {
              $sum: {
                $cond: [{ $eq: ['$stage', 'Selected'] }, 1, 0]
              }
            }
          }
        },
        { $project: { department: '$_id', total: 1, placed: 1, placementRate: { $multiply: [{ $divide: ['$placed', '$total'] }, 100] } } },
        { $sort: { department: 1 } }
      ]),
      Application.aggregate([
        { $match: { ...companyFilter, stage: 'Selected' } },
        { $lookup: { from: 'companies', localField: 'company', foreignField: '_id', as: 'companyDetails' } },
        { $unwind: '$companyDetails' },
        { $group: { _id: '$companyDetails.name', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Application.aggregate([
        { $match: companyFilter },
        { $lookup: { from: 'companies', localField: 'company', foreignField: '_id', as: 'companyDetails' } },
        { $unwind: '$companyDetails' },
        { $group: { _id: '$companyDetails.name', applications: { $sum: 1 } } },
        { $sort: { applications: -1 } }
      ]),
      Application.aggregate([
        { $match: companyFilter },
        {
          $group: {
            _id: null,
            applied: { $sum: 1 },
            aptitudeCleared: { $sum: { $cond: [{ $in: ['$stage', ['Aptitude Cleared', 'GD Cleared', 'Technical Interview', 'HR Interview', 'Selected']] }, 1, 0] } },
            gdCleared: { $sum: { $cond: [{ $in: ['$stage', ['GD Cleared', 'Technical Interview', 'HR Interview', 'Selected']] }, 1, 0] } },
            interviewCleared: { $sum: { $cond: [{ $in: ['$stage', ['Technical Interview', 'HR Interview', 'Selected']] }, 1, 0] } },
            finalSelections: { $sum: { $cond: [{ $eq: ['$stage', 'Selected'] }, 1, 0] } }
          }
        }
      ]),
      Application.aggregate([
        { $match: companyFilter },
        {
          $group: {
            _id: { $substr: ['$createdAt', 0, 7] },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    const analytics = {
      company: company ? company.name : 'All Companies',
      departmentStats: departmentStats.map(item => ({
        department: item.department || 'Unknown',
        total: item.total,
        placed: item.placed,
        placementRate: Number(item.placementRate || 0).toFixed(1)
      })),
      companySelections: companySelections.map(item => ({ name: item._id, count: item.count })),
      companyApplications: companyApplications.map(item => ({ name: item._id, applications: item.applications })),
      funnelStats: funnelStats[0] || {
        applied: 0,
        aptitudeCleared: 0,
        gdCleared: 0,
        interviewCleared: 0,
        finalSelections: 0
      },
      selectionTrend: selectionTrend.map(item => ({ month: item._id, count: item.count }))
    };

    res.json({ success: true, analytics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load analytics', error: error.message });
  }
});

router.get('/admin', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user || user.userType !== 'institute') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const [students, recruiters, companies, applications, placementDrives, selectionRounds, pendingJobs] = await Promise.all([
      User.find({ userType: 'student' }).select('fullname studentProfile').sort({ fullname: 1 }),
      User.find({ userType: 'recruiter' }).select('fullname recruiterProfile').sort({ fullname: 1 }),
      Company.find({}).select('name status').sort({ createdAt: -1 }),
      Application.find({}).populate('job', 'title').populate('applicant', 'fullname').sort({ createdAt: -1 }),
      PlacementDrive.find({}).populate('company', 'name').sort({ driveDate: 1 }),
      SelectionRound.find({}).populate('application').sort({ createdAt: -1 }),
      Job.find({ approvalStatus: 'pending' }).populate('company', 'name location status').sort({ createdAt: -1 })
    ]);

    const deptStats = students.reduce((acc, student) => {
      const dept = student.studentProfile?.major || 'Unknown';
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {});

    const selectionData = students.slice(0, 20).map(student => {
      const app = applications.find(application => application.applicant?._id?.toString() === student._id.toString());
      const roundStatus = app?.status === 'accepted' || app?.status === 'shortlisted' ? 'Cleared' : app?.status === 'interviewing' ? 'Interview' : 'Pending';
      return {
        roll: student.studentProfile?.rollNumber || 'N/A',
        name: student.fullname,
        dept: student.studentProfile?.major || 'Unknown',
        rounds: {
          Aptitude: roundStatus,
          Technical: roundStatus === 'Cleared' ? 'Cleared' : 'Pending',
          HR: roundStatus === 'Cleared' ? 'Hired' : 'NA'
        }
      };
    });

    const totalStudents = students.length;
    const placedStudents = students.filter(item => item.studentProfile?.placedStatus).length;
    const unplacedStudents = totalStudents - placedStudents;
    const totalRecruiters = recruiters.length;
    const totalCompanies = companies.length;
    const pendingCompanies = companies.filter(company => company.status === 'pending').length;
    const approvedCompanies = companies.filter(company => company.status === 'active').length;
    const totalApplications = applications.length;

    res.json({
      success: true,
      user,
      stats: {
        totalStudents,
        totalRecruiters,
        totalCompanies,
        pendingCompanies,
        approvedCompanies,
        totalApplications,
        placedStudents,
        unplacedStudents,
        placementDrives: placementDrives.length,
        roundsPassed: selectionRounds.length,
        departmentStats: deptStats
      },
      students,
      selectionData,
      pendingJobs
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load admin analytics', error: error.message });
  }
});

module.exports = router;
