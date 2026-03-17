/**
 * Servicio de Respuestas (Replies).
 * Lógica de negocio para crear, listar, editar y eliminar respuestas a publicaciones.
 */

const ReplyModel = require('../models/reply.model');
const PostModel = require('../models/post.model');

const ReplyService = {
  /**
   * Crea una respuesta a un post.
   * @param {number} postId - ID del post padre.
   * @param {number} studentId - ID del estudiante autenticado.
   * @param {string} content - Contenido de texto.
   * @returns {Promise<Object>}
   */
  async createReply(postId, studentId, content) {
    if (!content || !content.trim()) {
      const error = new Error('El contenido de la respuesta es obligatorio.');
      error.statusCode = 400;
      throw error;
    }

    // Verificar que el post existe
    const post = await PostModel.findById(postId);
    if (!post) {
      const error = new Error('Publicación no encontrada.');
      error.statusCode = 404;
      throw error;
    }

    const reply = await ReplyModel.create({
      postId,
      studentId,
      content: content.trim(),
    });

    // Retornar con datos del autor
    return ReplyModel.findById(reply.id);
  },

  /**
   * Lista las respuestas de un post.
   * @param {number} postId
   * @param {number} limit
   * @param {number} offset
   * @returns {Promise<Array>}
   */
  async getRepliesByPost(postId, limit = 100, offset = 0) {
    return ReplyModel.findByPostId(postId, limit, offset);
  },

  /**
   * Actualiza una respuesta (solo el autor puede hacerlo).
   * @param {number} replyId
   * @param {number} studentId
   * @param {string} content
   * @returns {Promise<Object>}
   */
  async updateReply(replyId, studentId, content) {
    if (!content || !content.trim()) {
      const error = new Error('El contenido de la respuesta es obligatorio.');
      error.statusCode = 400;
      throw error;
    }

    const reply = await ReplyModel.findById(replyId);
    if (!reply) {
      const error = new Error('Respuesta no encontrada.');
      error.statusCode = 404;
      throw error;
    }

    if (reply.student_id !== studentId) {
      const error = new Error('No tienes permiso para editar esta respuesta.');
      error.statusCode = 403;
      throw error;
    }

    await ReplyModel.update(replyId, { content: content.trim() });
    return ReplyModel.findById(replyId);
  },

  /**
   * Elimina una respuesta (solo el autor puede hacerlo).
   * @param {number} replyId
   * @param {number} studentId
   * @returns {Promise<boolean>}
   */
  async deleteReply(replyId, studentId) {
    const reply = await ReplyModel.findById(replyId);
    if (!reply) {
      const error = new Error('Respuesta no encontrada.');
      error.statusCode = 404;
      throw error;
    }

    if (reply.student_id !== studentId) {
      const error = new Error('No tienes permiso para eliminar esta respuesta.');
      error.statusCode = 403;
      throw error;
    }

    return ReplyModel.delete(replyId);
  },
};

module.exports = ReplyService;
