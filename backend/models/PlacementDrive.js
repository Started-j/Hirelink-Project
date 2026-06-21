const mongoose = require('mongoose');

const placementDriveSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide a placement drive title'],
        trim: true,
        maxlength: 150
    },
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: [true, 'A placement drive must belong to a company']
    },
    organizer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'A placement drive must have an organizer']
    },
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job'
    },
    description: {
        type: String,
        trim: true,
        maxlength: 4000
    },
    location: {
        type: String,
        required: [true, 'Please provide a placement drive location'],
        trim: true
    },
    driveDate: {
        type: Date,
        required: [true, 'Please provide a placement drive date']
    },
    status: {
        type: String,
        enum: ['scheduled', 'ongoing', 'completed', 'cancelled'],
        default: 'scheduled'
    },
    rounds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SelectionRound'
    }],
    participants: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

placementDriveSchema.index({ company: 1, driveDate: -1 });
placementDriveSchema.index({ organizer: 1, status: 1 });
placementDriveSchema.index({ status: 1, driveDate: 1 });

module.exports = mongoose.model('PlacementDrive', placementDriveSchema);
