/**
 * SQL Query Sanitization Middleware
 * Blocks dangerous DDL/DML that could harm the sandbox or the actual database.
 * User queries are always run inside a rolled-back transaction, but this
 * provides an additional layer of defense-in-depth.
 */

const BLOCKED_PATTERNS = [
  /\bDROP\b/i,
  /\bTRUNCATE\b/i,
  /\bALTER\b/i,
  /\bCREATE\b/i,
  /\bGRANT\b/i,
  /\bREVOKE\b/i,
  /\bCOPY\b/i,
  /\bEXECUTE\b/i,
  /\bDO\b\s+\$\$/i,        // PL/pgSQL blocks
  /pg_sleep/i,               // Prevent sleep-based attacks
  /pg_read_file/i,
  /pg_ls_dir/i,
  /lo_import|lo_export/i,   // Large object I/O
];

/**
 * Returns an error message string if the query is dangerous, null otherwise.
 * @param {string} query
 * @returns {string|null}
 */
function sanitizeQuery(query) {
  if (!query || typeof query !== 'string') {
    return 'Query must be a non-empty string.';
  }

  if (query.trim().length === 0) {
    return 'Query cannot be empty.';
  }

  if (query.length > 10000) {
    return 'Query is too long (max 10,000 characters).';
  }

  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(query)) {
      return `Query contains a forbidden keyword or operation. Only SELECT statements are allowed.`;
    }
  }

  // Must start with SELECT (after stripping comments/whitespace)
  const stripped = query.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
  if (!/^SELECT\b/i.test(stripped)) {
    return 'Only SELECT queries are allowed.';
  }

  return null; // OK
}

module.exports = { sanitizeQuery };
