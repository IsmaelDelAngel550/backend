const { query } = require('../config/database');

const ReportModel = {
  async createReport({ reporterId, reportedUserId, targetType, targetId, communityId, subject, description, evidenceImage }) {
    const sql = `
      INSERT INTO system_reports (reporter_id, reported_student_id, target_type, target_id, community_id, subject, description, evidence_image)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *;
    `;
    const result = await query(sql, [reporterId, reportedUserId, targetType, targetId, communityId, subject, description, evidenceImage]);
    return result.rows[0];
  },

  async getReports() {
    const sql = `
      SELECT r.*, 
        s1.first_name || ' ' || s1.last_name AS reporter_name,
        s2.first_name || ' ' || s2.last_name AS reported_name,
        c.name AS community_name
      FROM system_reports r
      LEFT JOIN students s1 ON s1.id = r.reporter_id
      LEFT JOIN students s2 ON s2.id = r.reported_student_id
      LEFT JOIN communities c ON c.id = r.community_id
      ORDER BY r.created_at DESC;
    `;
    const result = await query(sql);
    return result.rows;
  },

  async updateReportStatus(reportId, status) {
    const sql = `UPDATE system_reports SET status = $1 WHERE id = $2 RETURNING *;`;
    const result = await query(sql, [status, reportId]);
    return result.rows[0];
  },

  async applyPenalty(userId, durationDays) {
    const sql = `
      UPDATE students 
      SET penalty_until = CURRENT_TIMESTAMP + INTERVAL '${durationDays} days'
      WHERE id = $1 RETURNING penalty_until;
    `;
    const result = await query(sql, [userId]);
    return result.rows[0]?.penalty_until;
  }
};

module.exports = ReportModel;
