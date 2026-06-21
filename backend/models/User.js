// backend/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    // Common fields for all users
    fullname: {
        type: String,
        required: [true, 'Please provide a full name'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    phone: {
        type: String,
        required: [true, 'Please provide a phone number'],
        match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: 8,
        select: false  // Don't return password by default
    },
    userType: {
        type: String,
        enum: ['student', 'recruiter', 'institute'],
        required: [true, 'Please specify user type']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },

    // Student-specific fields
    studentProfile: {
        rollNumber: String,
        college: String,
        major: String,
        batch: Number,
        cgpa: Number,
        resumeUrl: String,
        skills: [String],
        appliedJobs: [mongoose.Schema.Types.ObjectId],
        placedStatus: {
            type: Boolean,
            default: false
        },
        placedCompany: String
    },

    // Recruiter-specific fields
    recruiterProfile: {
        company: String,
        position: String,
        companyEmail: String,
        companyWebsite: String,
        companyPhone: String,
        department: String,
        hiringFor: [String],  // Job titles they're hiring for
        approvedStatus: {
            type: Boolean,
            default: false
        },
        postedJobs: [mongoose.Schema.Types.ObjectId],
        applicants: [mongoose.Schema.Types.ObjectId]
    },

    // Institute Admin-specific fields
    instituteProfile: {
        instituteName: String,
        designation: String,
        department: String,
        studentsCount: Number,
        placedStudents: Number,
        registeredRecruiters: Number,
        ongoingDrives: [mongoose.Schema.Types.ObjectId]
    }
}, {
    timestamps: true,
    toJSON: {
        transform(doc, ret) {
            delete ret.password;
            delete ret.__v;
            return ret;
        }
    },
    toObject: {
        transform(doc, ret) {
            delete ret.password;
            delete ret.__v;
            return ret;
        }
    }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    // Only hash the password if it has been modified (or is new)
    if (!this.isModified('password')) {
        return next();
    }

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Method to get user data without sensitive info
userSchema.methods.getPublicProfile = function() {
    const userObject = this.toObject();
    delete userObject.password;
    return userObject;
};

module.exports = mongoose.model('User', userSchema);
