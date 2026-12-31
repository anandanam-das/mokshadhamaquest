'use strict';
const exam = require('./durga-engine');

// Award IDs are assigned inside the progress transaction. Never accept an ID
// or a completion date from the browser.
function certificate(user) {
  const progress = user?.signs_progress;
  const award = progress?.durga?.award;
  if (!award?.certificateId || !exam.ready(progress) ||
      !exam.normalize(progress.durga)?.award || !Number.isFinite(Date.parse(award.date))) return null;
  return {
    id: award.certificateId, block: 'signs', issued_at: award.date, completed_at: award.date,
    first_name: user.first_name, last_name: user.last_name,
  };
}

async function publicCertificate(pool, id) {
  if (id.startsWith('signs-')) {
    const { rows } = await pool.query(
      "SELECT first_name, last_name, signs_progress FROM users WHERE signs_progress #>> '{durga,award,certificateId}' = $1", [id]);
    return certificate(rows[0]);
  }
  const { rows } = await pool.query(
    `SELECT c.id, c.issued_at, COALESCE(u.course_completed_at, c.issued_at) AS completed_at, u.first_name, u.last_name
     FROM certificates c JOIN users u ON u.telegram_id = c.telegram_id
     WHERE c.id = $1`, [id]);
  return rows[0];
}

module.exports = { certificate, publicCertificate };
