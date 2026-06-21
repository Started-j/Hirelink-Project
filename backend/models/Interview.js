const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
    application: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application',
        required: [true, 'An interview must belong to an application']
    },
    candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'An interview must have a candidate']
    },
    interviewer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'An interview must have an interviewer']
    },
    placementDrive: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PlacementDrive'
    },
    round: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SelectionRound'
    },
    scheduledAt: {
        type: Date,
        required: [true, 'Please provide an interview schedule']
    },
    durationMinutes: {
        type: Number,
        min: 15,
        max: 240,
        default: 60
    },
    mode: {
        type: String,
        enum: ['online', 'offline', 'phone'],
        default: 'online'
    },
    location: {
        type: String,
        trim: true
    },
    feedback: {
        type: String,
        trim: true,
        maxlength: 4000
    },
    status: {
        type: String,
        enum: ['scheduled', 'completed', 'cancelled', 'rescheduled'],
        default: 'scheduled'
    },
    score: {
        type: Number,
        min: 0,
        max: 100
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

interviewSchema.index({ application: 1, scheduledAt: 1 });
interviewSchema.index({ candidate: 1, status: 1 });
interviewSchema.index({ interviewer: 1, scheduledAt: -1 });

module.exports = mongoose.model('Interview', interviewSchema);
