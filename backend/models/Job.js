const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide a job title'],
        trim: true,
        maxlength: 150
    },
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: [true, 'A job must belong to a company']
    },
    description: {
        type: String,
        required: [true, 'Please provide a job description'],
        trim: true,
        maxlength: 8000
    },
    requirements: {
        type: [String],
        default: []
    },
    responsibilities: {
        type: [String],
        default: []
    },
    location: {
        type: String,
        required: [true, 'Please provide a job location'],
        trim: true
    },
    jobType: {
        type: String,
        enum: ['full-time', 'part-time', 'internship', 'contract'],
        default: 'full-time'
    },
    experienceLevel: {
        type: String,
        enum: ['entry', 'mid', 'senior', 'intern'],
        default: 'entry'
    },
    salaryRange: {
        min: { type: Number, min: 0 },
        max: { type: Number, min: 0 }
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'A job must have a posting recruiter']
    },
    status: {
        type: String,
        enum: ['draft', 'active', 'closed', 'filled'],
        default: 'draft'
    },
    applicationDeadline: {
        type: Date
    },
    skills: {
        type: [String],
        default: []
    },
    applications: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application'
    }],
    placementDrives: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PlacementDrive'
    }]
    ,
    approvalStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    approvedAt: {
        type: Date
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

jobSchema.index({ company: 1, status: 1 });
jobSchema.index({ postedBy: 1, createdAt: -1 });
jobSchema.index({ location: 1, jobType: 1 });
jobSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Job', jobSchema);
