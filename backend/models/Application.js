const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: [true, 'An application must belong to a job']
    },
    applicant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'An application must belong to a student applicant']
    },
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: [true, 'An application must belong to a company']
    },
    resumeUrl: {
        type: String,
        trim: true
    },
    coverLetter: {
        type: String,
        trim: true,
        maxlength: 4000
    },
    status: {
        type: String,
        enum: ['pending', 'shortlisted', 'interviewing', 'rejected', 'accepted', 'withdrawn'],
        default: 'pending'
    },
    stage: {
        type: String,
        enum: ['Applied', 'Aptitude Cleared', 'GD Cleared', 'Technical Interview', 'HR Interview', 'Selected', 'Rejected'],
        default: 'Applied'
    },
    appliedAt: {
        type: Date,
        default: Date.now
    },
    notes: {
        type: String,
        trim: true,
        maxlength: 2000
    },
    interviewScore: {
        type: Number,
        min: 0,
        max: 100
    },
    interviews: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Interview'
    }],
    selectionRounds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SelectionRound'
    }]
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

applicationSchema.index({ applicant: 1, status: 1 });
applicationSchema.index({ job: 1, createdAt: -1 });
applicationSchema.index({ company: 1, status: 1 });
applicationSchema.index({ stage: 1 });
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
