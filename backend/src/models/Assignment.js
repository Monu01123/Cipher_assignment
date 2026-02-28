const mongoose = require('mongoose');

const columnSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true }, // e.g. 'VARCHAR(100)', 'INTEGER'
}, { _id: false });

const sampleTableSchema = new mongoose.Schema({
  tableName: { type: String, required: true },
  columns: [columnSchema],
  rows: { type: [[mongoose.Schema.Types.Mixed]], default: [] }, // array of value arrays
}, { _id: false });

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner',
  },
  question: { type: String, required: true },
  sampleTables: [sampleTableSchema],
  hints: [{ type: String }], // static hint pool (optional)
  tags: [{ type: String }],
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Assignment', assignmentSchema);
