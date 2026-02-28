const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Assignment = require('../models/Assignment');

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// POST /api/hint
router.post('/', async (req, res, next) => {
  const { assignmentId, currentQuery } = req.body;

  if (!assignmentId) {
    return res.status(400).json({ success: false, error: 'assignmentId is required.' });
  }

  let assignment;
  try {
    assignment = await Assignment.findById(assignmentId).select('title question sampleTables difficulty').lean();
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found.' });
    }
  } catch (err) {
    return next(err);
  }

  // Describe table schemas for context
  const schemaContext = (assignment.sampleTables || [])
    .map((t) => {
      const cols = t.columns.map((c) => `${c.name} (${c.type})`).join(', ');
      return `Table "${t.tableName}": ${cols}`;
    })
    .join('\n');

  const prompt = `You are a SQL tutor helping a student learn SQL. Your job is to give HINTS — never the full solution.

Assignment: "${assignment.title}" (${assignment.difficulty})
Question: ${assignment.question}

Available tables:
${schemaContext}

Student's current query:
${currentQuery ? `\`\`\`sql\n${currentQuery}\n\`\`\`` : '(The student has not written any query yet.)'}

Rules you MUST follow:
1. Do NOT write the complete SQL query for the student.
2. Do NOT show the expected output or final answer.
3. Point out what concept or clause they should think about next.
4. If the query has a specific error, explain WHY it's wrong conceptually, not how to fix it exactly.
5. Keep your hint to 2-4 sentences. Be encouraging and educational.
6. Use plain English. You may reference SQL keywords but not write full queries.

Provide a helpful, guiding hint:`;

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent(prompt);
    const hint = result.response.text();

    res.json({ success: true, hint: hint.trim() });
  } catch (err) {
    console.error('Gemini error:', err.message);
    res.status(502).json({
      success: false,
      error: 'Could not generate hint. Please check your LLM API key or try again.',
    });
  }
});

module.exports = router;
