const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a company name'],
        trim: true,
        unique: true,
        minlength: 2,
        maxlength: 120
    },
    description: {
        type: String,
        trim: true,
        maxlength: 4000
    },
    industry: {
        type: String,
        trim: true,
        maxlength: 100
    },
    website: {
        type: String,
        trim: true,
        match: [/^https?:\/\//i, 'Please provide a valid website URL']
    },
    location: {
        type: String,
        required: [true, 'Please provide a company location'],
        trim: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid company email']
    },
    phone: {
        type: String,
        trim: true,
        match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
    },
    logoUrl: {
        type: String,
        trim: true
    },
    foundedYear: {
        type: Number,
        min: 1800,
        max: new Date().getFullYear() + 1
    },
    size: {
        type: String,
        enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
        default: '11-50'
    },
    recruiterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'A company must have an associated recruiter']
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'pending'],
        default: 'pending'
    },
    jobs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job'
    }],
    placementDrives: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PlacementDrive'
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
    ,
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

companySchema.index({ recruiterId: 1 });
companySchema.index({ location: 1, industry: 1 });
companySchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Company', companySchema);
