const express = require('express');
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/db');
const Assignment = require('../models/Assignment');
const UserProgress = require('../models/UserProgress');
const { sanitizeQuery } = require('../middleware/sanitize');

const router = express.Router();

// Helper: map JS type to PostgreSQL type
function pgType(colType) {
  const t = colType.toUpperCase();
  if (t.includes('INT')) return 'INTEGER';
  if (t.includes('FLOAT') || t.includes('DOUBLE') || t.includes('DECIMAL') || t.includes('NUMERIC')) return 'NUMERIC';
  if (t.includes('BOOL')) return 'BOOLEAN';
  if (t.includes('DATE') && !t.includes('TIME')) return 'DATE';
  if (t.includes('TIMESTAMP')) return 'TIMESTAMP';
  return 'TEXT';
}

// Helper: escape identifier safely
function ident(name) {
  return `"${name.replace(/"/g, '""')}"`;
}

// POST /api/execute
router.post('/', async (req, res, next) => {
  const { assignmentId, query, sessionId, userId } = req.body;

  if (!assignmentId || !query) {
    return res.status(400).json({ success: false, error: 'assignmentId and query are required.' });
  }

  // Sanitize the user's query
  const sanitizationError = sanitizeQuery(query);
  if (sanitizationError) {
    return res.status(400).json({ success: false, error: sanitizationError });
  }

  let assignment;
  try {
    assignment = await Assignment.findById(assignmentId).lean();
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found.' });
    }
  } catch (err) {
    return next(err);
  }

  // Create a unique schema for isolation
  const schemaName = `ws_${uuidv4().replace(/-/g, '_')}`;
  const client = await pool.connect();
  const startTime = Date.now();

  try {
    // Use a transaction for the entire sandbox lifecycle
    await client.query('BEGIN');
    await client.query(`CREATE SCHEMA ${ident(schemaName)}`);
    await client.query(`SET search_path TO ${ident(schemaName)}`);

    // Create tables and populate from assignment data
    for (const table of assignment.sampleTables || []) {
      const cols = table.columns.map((c) => `${ident(c.name)} ${pgType(c.type)}`).join(', ');
      await client.query(`CREATE TABLE ${ident(table.tableName)} (${cols})`);

      for (const row of table.rows || []) {
        const placeholders = row.map((_, i) => `$${i + 1}`).join(', ');
        await client.query(
          `INSERT INTO ${ident(table.tableName)} VALUES (${placeholders})`,
          row
        );
      }
    }

    // Execute the user's query with a statement timeout (5 seconds)
    await client.query('SET statement_timeout = 5000');
    const result = await client.query(query);

    const executionTime = Date.now() - startTime;

    // Clean up
    await client.query('ROLLBACK'); // rolls back the schema creation too

    // Save progress to MongoDB (fire and forget)
    saveProgress({ sessionId, userId, assignmentId, query, success: true }).catch(() => {});

    return res.json({
      success: true,
      data: {
        columns: result.fields?.map((f) => f.name) || [],
        rows: result.rows || [],
        rowCount: result.rowCount,
        executionTime,
      },
    });
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch (_) {}

    const executionTime = Date.now() - startTime;

    // Save failed attempt
    saveProgress({ sessionId, userId, assignmentId, query, success: false, errorMessage: err.message }).catch(() => {});

    return res.json({
      success: false,
      error: err.message,
      executionTime,
    });
  } finally {
    client.release();
  }
});

async function saveProgress({ sessionId, userId, assignmentId, query, success, errorMessage }) {
  const filter = userId
    ? { userId, assignmentId }
    : { sessionId, assignmentId };

  await UserProgress.findOneAndUpdate(
    filter,
    {
      $push: {
        attempts: {
          query,
          wasSuccessful: success,
          errorMessage: errorMessage || undefined,
        },
      },
      $set: {
        lastQuery: query,
        ...(userId ? { userId } : { sessionId }),
        assignmentId,
        ...(success ? { solved: true } : {}),
      },
    },
    { upsert: true, new: true }
  );
}

module.exports = router;
