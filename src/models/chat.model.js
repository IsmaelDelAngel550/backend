/**
 * Modelo de Chat Rooms y Messages.
 */

const { query } = require('../config/database');

const ChatModel = {
  /**
   * Busca una sala existente entre dos estudiantes. Ignorando el producto ya que el chat es per-user.
   */
  async findRoom(studentAId, studentBId) {
    const sql = `
      SELECT * FROM chat_rooms
      WHERE LEAST(student_a_id, student_b_id) = LEAST($1::int, $2::int)
        AND GREATEST(student_a_id, student_b_id) = GREATEST($1::int, $2::int)
      LIMIT 1;
    `;
    const result = await query(sql, [studentAId, studentBId]);
    return result.rows[0] || null;
  },

  /**
   * Crea una nueva sala de chat.
   */
  async createRoom({ studentAId, studentBId, productId }) {
    const sql = `
      INSERT INTO chat_rooms (student_a_id, student_b_id, product_id)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const result = await query(sql, [studentAId, studentBId, productId]);
    return result.rows[0];
  },

  /**
   * Lista salas de chat de un estudiante.
   */
  async findRoomsByStudent(studentId) {
    const sql = `
      SELECT cr.*,
        CASE WHEN cr.student_a_id = $1 THEN sb.first_name || ' ' || sb.last_name
             ELSE sa.first_name || ' ' || sa.last_name END AS other_name,
        CASE WHEN cr.student_a_id = $1 THEN sb.profile_photo_path
             ELSE sa.profile_photo_path END AS other_photo,
        mp.title AS product_title,
        (SELECT cm.message FROM chat_messages cm
         WHERE cm.chat_room_id = cr.id ORDER BY cm.created_at DESC LIMIT 1) AS last_message,
        (SELECT cm.created_at FROM chat_messages cm
         WHERE cm.chat_room_id = cr.id ORDER BY cm.created_at DESC LIMIT 1) AS last_message_at
      FROM chat_rooms cr
      JOIN students sa ON sa.id = cr.student_a_id
      JOIN students sb ON sb.id = cr.student_b_id
      LEFT JOIN market_products mp ON mp.id = cr.product_id
      WHERE cr.student_a_id = $1 OR cr.student_b_id = $1
      ORDER BY COALESCE(
        (SELECT cm.created_at FROM chat_messages cm
         WHERE cm.chat_room_id = cr.id ORDER BY cm.created_at DESC LIMIT 1),
        cr.created_at
      ) DESC;
    `;
    const result = await query(sql, [studentId]);
    return result.rows;
  },

  /**
   * Obtiene una sala por ID.
   */
  async findRoomById(roomId) {
    const sql = `SELECT * FROM chat_rooms WHERE id = $1;`;
    const result = await query(sql, [roomId]);
    return result.rows[0] || null;
  },

  /**
   * Envía un mensaje.
   */
  async createMessage({ chatRoomId, senderId, message, referencedProductId }) {
    const sql = `
      WITH inserted AS (
        INSERT INTO chat_messages (chat_room_id, sender_id, message, referenced_product_id)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      )
      SELECT inserted.*, mp.title AS referenced_product_title, mp.description AS referenced_product_description, mp.image_url AS referenced_product_image_url, mp.price AS referenced_product_price
      FROM inserted 
      LEFT JOIN market_products mp ON mp.id = inserted.referenced_product_id;
    `;
    const result = await query(sql, [chatRoomId, senderId, message, referencedProductId || null]);
    // Also update chat_room updated_at
    await query(`UPDATE chat_rooms SET updated_at = NOW() WHERE id = $1;`, [chatRoomId]);
    return result.rows[0];
  },

  /**
   * Obtiene mensajes de una sala.
   */
  async findMessages(chatRoomId, limit = 50, offset = 0) {
    const sql = `
      SELECT cm.*, s.first_name, s.last_name, s.profile_photo_path,
             mp.title as referenced_product_title,
             mp.description as referenced_product_description,
             mp.image_url as referenced_product_image_url,
             mp.price as referenced_product_price
      FROM chat_messages cm
      JOIN students s ON s.id = cm.sender_id
      LEFT JOIN market_products mp ON mp.id = cm.referenced_product_id
      WHERE cm.chat_room_id = $1
      ORDER BY cm.created_at ASC
      LIMIT $2 OFFSET $3;
    `;
    const result = await query(sql, [chatRoomId, limit, offset]);
    return result.rows;
  },
};

module.exports = ChatModel;
