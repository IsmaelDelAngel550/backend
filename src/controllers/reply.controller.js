/**
 * Controlador de Respuestas (Replies).
 * Maneja las peticiones HTTP para operaciones CRUD de respuestas a publicaciones.
 */

const ReplyService = require('../services/reply.service');

const ReplyController = {
  /**
   * POST /api/posts/:postId/replies
   * Crea una nueva respuesta a un post.
   */
  async create(req, res, next) {
    try {
      const studentId = req.user.id;
      const postId = parseInt(req.params.postId, 10);
      const { content } = req.body;

      const reply = await ReplyService.createReply(postId, studentId, content);

      return res.status(201).json({
        success: true,
        message: 'Respuesta creada exitosamente.',
        data: reply,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/posts/:postId/replies
   * Lista todas las respuestas de un post.
   */
  async getByPost(req, res, next) {
    try {
      const postId = parseInt(req.params.postId, 10);
      const limit = parseInt(req.query.limit, 10) || 100;
      const offset = parseInt(req.query.offset, 10) || 0;

      const replies = await ReplyService.getRepliesByPost(postId, limit, offset);

      return res.status(200).json({
        success: true,
        message: 'Respuestas obtenidas exitosamente.',
        data: replies,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PUT /api/posts/:postId/replies/:id
   * Actualiza una respuesta.
   */
  async update(req, res, next) {
    try {
      const replyId = parseInt(req.params.id, 10);
      const studentId = req.user.id;
      const { content } = req.body;

      const reply = await ReplyService.updateReply(replyId, studentId, content);

      return res.status(200).json({
        success: true,
        message: 'Respuesta actualizada exitosamente.',
        data: reply,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/posts/:postId/replies/:id
   * Elimina una respuesta.
   */
  async delete(req, res, next) {
    try {
      const replyId = parseInt(req.params.id, 10);
      const studentId = req.user.id;

      await ReplyService.deleteReply(replyId, studentId);

      return res.status(200).json({
        success: true,
        message: 'Respuesta eliminada exitosamente.',
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = ReplyController;
