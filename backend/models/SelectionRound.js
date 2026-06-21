const mongoose = require('mongoose');

const selectionRoundSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a selection round name'],
        trim: true,
        maxlength: 100
    },
    description: {
        type: String,
        trim: true,
        maxlength: 2000
    },
    application: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application',
        required: [true, 'A selection round must belong to an application']
    },
    placementDrive: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PlacementDrive'
    },
    interviewer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    order: {
        type: Number,
        min: 1,
        default: 1
    },
    status: {
        type: String,
        enum: ['pending', 'active', 'completed', 'cancelled'],
        default: 'pending'
    },
    result: {
        type: String,
        enum: ['pass', 'fail', 'pending', 'hold'],
        default: 'pending'
    },
    feedback: {
        type: String,
        trim: true,
        maxlength: 4000
    },
    score: {
        type: Number,
        min: 0,
        max: 100
    },
    scheduledAt: {
        type: Date
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

selectionRoundSchema.index({ application: 1, order: 1 }, { unique: true });
selectionRoundSchema.index({ placementDrive: 1, status: 1 });
selectionRoundSchema.index({ interviewer: 1, scheduledAt: -1 });

module.exports = mongoose.model('SelectionRound', selectionRoundSchema);
