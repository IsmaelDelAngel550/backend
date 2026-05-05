/**
 * Modelo de Communities.
 */

const { query } = require('../config/database');

const CommunityModel = {
  /**
   * Crea una nueva comunidad.
   */
  async create({ name, creatorId, category, description, coverImage, isCourse, courseModules }) {
    const isCourseVal = !!isCourse;
    const modulesVal = courseModules ? JSON.stringify(courseModules) : '[]';

    const sql = `
      INSERT INTO communities (name, creator_id, category, description, cover_image, members_count, is_course, course_modules)
      VALUES ($1, $2, $3, $4, $5, 0, $6, $7::jsonb)
      RETURNING *;
    `;
    const result = await query(sql, [name, creatorId, category || 'General', description, coverImage, isCourseVal, modulesVal]);
    return result.rows[0];
  },

  /**
   * Lista comunidades con filtro opcional por categoría.
   */
  async findAll(category = null, search = null, limit = 50, offset = 0) {
    let sql = `
      SELECT c.*, s.first_name || ' ' || s.last_name AS creator_name
      FROM communities c
      JOIN students s ON s.id = c.creator_id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (category && category !== 'Todas') {
      sql += ` AND c.category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }
    
    if (search && search.trim().length > 0) {
      sql += ` AND c.name ILIKE $${paramIndex}`;
      params.push(`%${search.trim()}%`);
      paramIndex++;
    }

    sql += ` ORDER BY c.members_count DESC, c.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1};`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return result.rows;
  },

  /**
   * Obtiene una comunidad por ID.
   */
  async findById(id) {
    const sql = `
      SELECT c.*, s.first_name || ' ' || s.last_name AS creator_name
      FROM communities c
      JOIN students s ON s.id = c.creator_id
      WHERE c.id = $1;
    `;
    const result = await query(sql, [id]);
    return result.rows[0] || null;
  },

  /**
   * Elimina una comunidad.
   */
  
  async advanceTopic(id) {
    const sql = `
      UPDATE communities
      SET current_topic_index = current_topic_index + 1
      WHERE id = $1
      RETURNING *;
    `;
    const result = await query(sql, [id]);
    return result.rows[0];
  },

  async delete(id) {
    await query(`DELETE FROM communities WHERE id = $1;`, [id]);
  },

  /**
   * Agrega un miembro a la comunidad.
   */
  async addMember(communityId, studentId) {
    const sql = `
      INSERT INTO community_members (community_id, student_id)
      VALUES ($1, $2)
      ON CONFLICT (community_id, student_id) DO NOTHING
      RETURNING *;
    `;
    const result = await query(sql, [communityId, studentId]);
    // Increment members_count
    if (result.rows.length > 0) {
      await query(
        `UPDATE communities SET members_count = members_count + 1 WHERE id = $1;`,
        [communityId]
      );
    }
    return result.rows[0] || null;
  },

  /**
   * Remueve un miembro.
   */
  async removeMember(communityId, studentId) {
    const result = await query(
      `DELETE FROM community_members WHERE community_id = $1 AND student_id = $2 RETURNING *;`,
      [communityId, studentId]
    );
    if (result.rows.length > 0) {
      await query(
        `UPDATE communities SET members_count = GREATEST(members_count - 1, 0) WHERE id = $1;`,
        [communityId]
      );
    }
    return result.rows[0] || null;
  },

  /**
   * Verifica si un estudiante es miembro.
   */
  async isMember(communityId, studentId) {
    const result = await query(
      `SELECT 1 FROM community_members WHERE community_id = $1 AND student_id = $2;`,
      [communityId, studentId]
    );
    return result.rows.length > 0;
  },

  /**
   * Crea un post en una comunidad.
   */
  async createPost({ communityId, studentId, content, imageUrl }) {
    const sql = `
      INSERT INTO community_posts (community_id, student_id, content, image_url)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    const result = await query(sql, [communityId, studentId, content, imageUrl]);
    return result.rows[0];
  },

  /**
   * Lista posts de una comunidad.
   */
  async findPosts(communityId, limit = 50, offset = 0) {
    const sql = `
      SELECT cp.*, s.first_name, s.last_name, s.profile_photo_path
      FROM community_posts cp
      JOIN students s ON s.id = cp.student_id
      WHERE cp.community_id = $1
      ORDER BY cp.created_at DESC
      LIMIT $2 OFFSET $3;
    `;
    const result = await query(sql, [communityId, limit, offset]);
    return result.rows;
  },

  /**
   * Obtiene comunidades donde un estudiante es miembro.
   */
  async findByMember(studentId) {
    const sql = `
      SELECT c.* FROM communities c
      JOIN community_members cm ON cm.community_id = c.id
      WHERE cm.student_id = $1
      ORDER BY c.name;
    `;
    const result = await query(sql, [studentId]);
    return result.rows;
  },
  /**
   * Obtiene los miembros de la comunidad.
   */
  async findMembers(communityId) {
    const sql = `
      SELECT s.id, s.first_name, s.last_name, s.profile_photo_path
      FROM community_members cm
      JOIN students s ON s.id = cm.student_id
      WHERE cm.community_id = $1
      ORDER BY cm.joined_at ASC;
    `;
    const result = await query(sql, [communityId]);
    return result.rows;
  },
};

module.exports = CommunityModel;
