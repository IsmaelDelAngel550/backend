/**
 * Controlador de Publicaciones (Posts).
 * Maneja las peticiones HTTP para operaciones CRUD de publicaciones.
 */

const PostService = require('../services/post.service');
const { getPostImageUrl } = require('../shared/providers/storage.provider');

const PostController = {
  /**
   * POST /api/posts
   * Crea una nueva publicación (opcionalmente con imagen).
   */
  async create(req, res, next) {
    try {
      const studentId = req.user.id;
      const { content } = req.body;

      let imageUrl = null;
      if (req.file) {
        imageUrl = getPostImageUrl(req.file.filename);
      }

      const post = await PostService.createPost(studentId, content, imageUrl);

      return res.status(201).json({
        success: true,
        message: 'Publicación creada exitosamente.',
        data: post,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/posts
   * Lista todas las publicaciones del feed.
   */
  async getAll(req, res, next) {
    try {
      const limit = parseInt(req.query.limit, 10) || 50;
      const offset = parseInt(req.query.offset, 10) || 0;

      const posts = await PostService.getAllPosts(limit, offset);

      return res.status(200).json({
        success: true,
        message: 'Publicaciones obtenidas exitosamente.',
        data: posts,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/posts/:id
   * Obtiene una publicación por ID.
   */
  async getById(req, res, next) {
    try {
      const post = await PostService.getPostById(parseInt(req.params.id, 10));

      return res.status(200).json({
        success: true,
        data: post,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PUT /api/posts/:id
   * Actualiza una publicación.
   */
  async update(req, res, next) {
    try {
      const postId = parseInt(req.params.id, 10);
      const studentId = req.user.id;
      const { content } = req.body;

      let imageUrl;
      if (req.file) {
        imageUrl = getPostImageUrl(req.file.filename);
      }

      const post = await PostService.updatePost(postId, studentId, {
        content,
        imageUrl,
      });

      return res.status(200).json({
        success: true,
        message: 'Publicación actualizada exitosamente.',
        data: post,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/posts/:id
   * Elimina una publicación.
   */
  async delete(req, res, next) {
    try {
      const postId = parseInt(req.params.id, 10);
      const studentId = req.user.id;

      await PostService.deletePost(postId, studentId);

      return res.status(200).json({
        success: true,
        message: 'Publicación eliminada exitosamente.',
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = PostController;
