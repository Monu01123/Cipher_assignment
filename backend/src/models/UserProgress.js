const mongoose = require('mongoose');

const attemptSchema = new mongoose.Schema({
  query: { type: String, required: true },
  executedAt: { type: Date, default: Date.now },
  wasSuccessful: { type: Boolean, default: false },
  errorMessage: { type: String },
}, { _id: false });

const userProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  sessionId: { type: String, required: false }, // for non-authenticated users
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  attempts: [attemptSchema],
  lastQuery: { type: String, default: '' },
  solved: { type: Boolean, default: false },
}, { timestamps: true });

// Index for fast lookups
userProgressSchema.index({ userId: 1, assignmentId: 1 });
userProgressSchema.index({ sessionId: 1, assignmentId: 1 });

module.exports = mongoose.model('UserProgress', userProgressSchema);
