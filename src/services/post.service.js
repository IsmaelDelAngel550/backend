/**
 * Servicio de Publicaciones (Posts).
 * Lógica de negocio para crear, listar, editar y eliminar publicaciones.
 */

const PostModel = require('../models/post.model');

const PostService = {
  /**
   * Crea una publicación.
   * @param {number} studentId - ID del estudiante autenticado.
   * @param {string} content - Contenido de texto.
   * @param {string|null} imageUrl - URL de la imagen (opcional).
   * @returns {Promise<Object>}
   */
  async createPost(studentId, content, imageUrl) {
    if (!content || !content.trim()) {
      const error = new Error('El contenido de la publicación es obligatorio.');
      error.statusCode = 400;
      throw error;
    }

    const post = await PostModel.create({
      studentId,
      content: content.trim(),
      imageUrl,
    });

    // Retornar el post con datos del autor
    return PostModel.findById(post.id);
  },

  /**
   * Lista todas las publicaciones (feed).
   * @param {number} limit
   * @param {number} offset
   * @returns {Promise<Array>}
   */
  async getAllPosts(limit = 50, offset = 0) {
    return PostModel.findAll(limit, offset);
  },

  /**
   * Obtiene una publicación por ID.
   * @param {number} id
   * @returns {Promise<Object>}
   */
  async getPostById(id) {
    const post = await PostModel.findById(id);
    if (!post) {
      const error = new Error('Publicación no encontrada.');
      error.statusCode = 404;
      throw error;
    }
    return post;
  },

  /**
   * Actualiza una publicación (solo el autor puede hacerlo).
   * @param {number} postId
   * @param {number} studentId - ID del estudiante autenticado.
   * @param {Object} data - { content, imageUrl }
   * @returns {Promise<Object>}
   */
  async updatePost(postId, studentId, { content, imageUrl }) {
    const post = await PostModel.findById(postId);
    if (!post) {
      const error = new Error('Publicación no encontrada.');
      error.statusCode = 404;
      throw error;
    }

    if (post.student_id !== studentId) {
      const error = new Error('No tienes permiso para editar esta publicación.');
      error.statusCode = 403;
      throw error;
    }

    await PostModel.update(postId, {
      content: content ? content.trim() : undefined,
      imageUrl,
    });

    return PostModel.findById(postId);
  },

  /**
   * Elimina una publicación (solo el autor puede hacerlo).
   * @param {number} postId
   * @param {number} studentId - ID del estudiante autenticado.
   * @returns {Promise<boolean>}
   */
  async deletePost(postId, studentId) {
    const post = await PostModel.findById(postId);
    if (!post) {
      const error = new Error('Publicación no encontrada.');
      error.statusCode = 404;
      throw error;
    }

    if (post.student_id !== studentId) {
      const error = new Error('No tienes permiso para eliminar esta publicación.');
      error.statusCode = 403;
      throw error;
    }

    return PostModel.delete(postId);
  },
};

module.exports = PostService;
