const { query } = require('../shared/providers/database.provider');

const CommunityExtrasModel = {
  // --- Moderators ---
  async addModerator(communityId, studentId) {
    const sql = `
      INSERT INTO community_moderators (community_id, student_id)
      VALUES ($1, $2)
      ON CONFLICT DO NOTHING
      RETURNING *;
    `;
    const result = await query(sql, [communityId, studentId]);
    return result.rows[0];
  },

  async removeModerator(communityId, studentId) {
    const sql = `DELETE FROM community_moderators WHERE community_id = $1 AND student_id = $2 RETURNING *;`;
    const result = await query(sql, [communityId, studentId]);
    return result.rows[0];
  },

  async getModerators(communityId) {
    const sql = `
      SELECT s.id, s.first_name, s.last_name, s.profile_photo_path
      FROM community_moderators cm
      JOIN students s ON s.id = cm.student_id
      WHERE cm.community_id = $1;
    `;
    const result = await query(sql, [communityId]);
    return result.rows;
  },

  async isModerator(communityId, studentId) {
    const sql = `SELECT 1 FROM community_moderators WHERE community_id = $1 AND student_id = $2;`;
    const result = await query(sql, [communityId, studentId]);
    return result.rows.length > 0;
  },

  // --- Folders ---
  async createFolder(communityId, name, creatorId) {
    const sql = `INSERT INTO community_folders (community_id, name, creator_id) VALUES ($1, $2, $3) RETURNING *;`;
    const result = await query(sql, [communityId, name, creatorId]);
    return result.rows[0];
  },

  async getFolders(communityId) {
    const sql = `SELECT * FROM community_folders WHERE community_id = $1 ORDER BY created_at DESC;`;
    const result = await query(sql, [communityId]);
    return result.rows;
  },

  async deleteFolder(folderId) {
    const sql = `DELETE FROM community_folders WHERE id = $1 RETURNING *;`;
    const result = await query(sql, [folderId]);
    return result.rows[0];
  },

  async getFolderById(folderId) {
    const sql = `SELECT * FROM community_folders WHERE id = $1;`;
    const result = await query(sql, [folderId]);
    return result.rows[0];
  },

  // --- Files ---
  async createFile(communityId, folderId, name, url, creatorId) {
    const sql = `INSERT INTO community_files (community_id, folder_id, name, url, creator_id) VALUES ($1, $2, $3, $4, $5) RETURNING *;`;
    const result = await query(sql, [communityId, folderId, name, url, creatorId]);
    return result.rows[0];
  },

  async getFiles(communityId, folderId) {
    let sql = `SELECT * FROM community_files WHERE community_id = $1`;
    const params = [communityId];
    if (folderId) {
      sql += ` AND folder_id = $2`;
      params.push(folderId);
    } else {
      sql += ` AND folder_id IS NULL`;
    }
    sql += ` ORDER BY created_at DESC;`;
    const result = await query(sql, params);
    return result.rows;
  },

  async deleteFile(fileId) {
    const sql = `DELETE FROM community_files WHERE id = $1 RETURNING *;`;
    const result = await query(sql, [fileId]);
    return result.rows[0];
  },

  async getFileById(fileId) {
    const sql = `SELECT * FROM community_files WHERE id = $1;`;
    const result = await query(sql, [fileId]);
    return result.rows[0];
  },


  // --- Requests & Privacy ---
  async updatePrivacy(communityId, privacyMode) {
    const sql = `UPDATE communities SET privacy_mode = $1 WHERE id = $2 RETURNING *;`;
    const res = await query(sql, [privacyMode, communityId]);
    return res.rows[0];
  },
  
  async saveQuestions(communityId, questions) {
    await query(`DELETE FROM community_questions WHERE community_id = $1;`, [communityId]);
    if (!questions || questions.length === 0) return [];
    
    let vals = [];
    let args = [];
    questions.forEach((q, i) => {
      vals.push(`($1, $${i+2})`);
      args.push(q);
    });
    
    const sql = `INSERT INTO community_questions (community_id, question) VALUES ${vals.join(', ')} RETURNING *;`;
    const res = await query(sql, [communityId, ...args]);
    return res.rows;
  },
  
  async getQuestions(communityId) {
    const sql = `SELECT * FROM community_questions WHERE community_id = $1 ORDER BY id;`;
    const res = await query(sql, [communityId]);
    return res.rows;
  },

  async createRequest(communityId, studentId, answers) {
    const sql = `
      INSERT INTO community_join_requests (community_id, student_id, answers)
      VALUES ($1, $2, $3)
      ON CONFLICT (community_id, student_id) DO UPDATE SET status = 'pending', answers = $3
      RETURNING *;
    `;
    const res = await query(sql, [communityId, studentId, JSON.stringify(answers)]);
    return res.rows[0];
  },
  
  async getPendingRequests(communityId) {
    const sql = `
      SELECT r.*, s.first_name, s.last_name, s.profile_photo_path
      FROM community_join_requests r
      JOIN students s ON s.id = r.student_id
      WHERE r.community_id = $1 AND r.status = 'pending'
      ORDER BY r.created_at;
    `;
    const res = await query(sql, [communityId]);
    return res.rows;
  },
  
  async updateRequestStatus(requestId, status) {
    const sql = `UPDATE community_join_requests SET status = $1 WHERE id = $2 RETURNING *;`;
    const res = await query(sql, [status, requestId]);
    return res.rows[0];
  }
};


module.exports = CommunityExtrasModel;
