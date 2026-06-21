// scripts/seedJobs.js
require('dotenv').config();
const connectDB = require('../backend/config/database');
const User = require('../backend/models/User');
const Company = require('../backend/models/Company');
const Job = require('../backend/models/Job');

async function seed() {
  await connectDB();

  try {
    // Find or create a recruiter user
    let recruiter = await User.findOne({ email: 'recruiter@example.com' });
    if (!recruiter) {
      recruiter = await User.create({
        fullname: 'Acme Recruiter',
        email: 'recruiter@example.com',
        phone: '9998887776',
        password: 'Password123',
        userType: 'recruiter',
        recruiterProfile: { company: 'Acme Corp', position: 'Hiring Manager' }
      });
      console.log('Created recruiter:', recruiter.email);
    } else {
      console.log('Found recruiter:', recruiter.email);
    }

    // Find or create an institute admin
    let institute = await User.findOne({ email: 'admin@example.com' });
    if (!institute) {
      institute = await User.create({
        fullname: 'Institute Admin',
        email: 'admin@example.com',
        phone: '9112233445',
        password: 'AdminPass123',
        userType: 'institute',
        instituteProfile: { instituteName: 'Demo Institute', designation: 'TPO' }
      });
      console.log('Created institute admin:', institute.email);
    } else {
      console.log('Found institute admin:', institute.email);
    }

    // Find or create a sample student
    let student = await User.findOne({ email: 'student@example.com' });
    if (!student) {
      student = await User.create({
        fullname: 'Demo Student',
        email: 'student@example.com',
        phone: '9001122334',
        password: 'StudentPass123',
        userType: 'student',
        studentProfile: { rollNumber: 'ST100', college: 'Demo College', major: 'CSE', cgpa: 8.5 }
      });
      console.log('Created student:', student.email);
    } else {
      console.log('Found student:', student.email);
    }

    // Find or create a company
    let company = await Company.findOne({ name: 'Acme Corp' });
    if (!company) {
      company = await Company.create({
        name: 'Acme Corp',
        description: 'A sample company for seeding jobs',
        industry: 'Software',
        website: 'https://acme.example.com',
        location: 'Bengaluru, India',
        email: 'jobs@acme.example.com',
        phone: '9876543210',
        recruiterId: recruiter._id,
        status: 'active',
        createdBy: recruiter._id
      });
      console.log('Created company:', company.name);
    } else {
      console.log('Found company:', company.name);
    }

    // Create sample jobs
    const sampleJobs = [
      {
        title: 'Junior Software Engineer',
        description: 'Work on web applications using Node.js and React.',
        location: 'Bengaluru',
        jobType: 'full-time',
        salaryRange: { min: 4, max: 8 },
        requirements: ['JavaScript', 'Node.js', 'React'],
        postedBy: recruiter._id,
        company: company._id,
        status: 'active',
        approvalStatus: 'approved',
        approvedAt: new Date(),
        approvedBy: null
      },
      {
        title: 'Frontend Intern',
        description: '3 month internship for frontend development.',
        location: 'Remote',
        jobType: 'internship',
        salaryRange: { min: 0, max: 0 },
        requirements: ['HTML', 'CSS', 'JavaScript'],
        postedBy: recruiter._id,
        company: company._id,
        status: 'draft',
        approvalStatus: 'pending'
      },
      {
        title: 'Data Analyst',
        description: 'Analyze datasets and build dashboards.',
        location: 'Bengaluru',
        jobType: 'full-time',
        salaryRange: { min: 5, max: 10 },
        requirements: ['SQL', 'Tableau', 'Python'],
        postedBy: recruiter._id,
        company: company._id,
        status: 'closed',
        approvalStatus: 'rejected'
      }
    ];

    for (const jobData of sampleJobs) {
      const exists = await Job.findOne({ title: jobData.title, company: company._id });
      if (exists) {
        console.log('Job already exists:', jobData.title);
        continue;
      }
      const job = await Job.create(jobData);
      company.jobs.push(job._id);
      await company.save();
      console.log('Created job:', job.title);
    }

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seed();
