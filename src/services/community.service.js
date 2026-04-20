/**
 * Servicio de Comunidades.
 */

const CommunityModel = require('../models/community.model');

const CommunityService = {
  /**
   * Crea una comunidad. El creador se convierte automáticamente en miembro.
   */
  async create(creatorId, { name, category, description, coverImage, isCourse, courseModules }) {
    if (!name || name.trim().length === 0) {
      const error = new Error('El nombre de la comunidad es obligatorio.');
      error.statusCode = 400;
      throw error;
    }

    const parsedModules = typeof courseModules === 'string' ? JSON.parse(courseModules) : courseModules;

    const community = await CommunityModel.create({
      name: name.trim(),
      creatorId,
      category: category || 'General',
      description: description ? description.trim() : null,
      coverImage,
      isCourse,
      courseModules: parsedModules,
    });

    // El creador se une automáticamente
    await CommunityModel.addMember(community.id, creatorId);

    return community;
  },

  async getAll(category, search, limit, offset) {
    return CommunityModel.findAll(category, search, limit, offset);
  },

  async getById(id) {
    const community = await CommunityModel.findById(id);
    if (!community) {
      const error = new Error('Comunidad no encontrada.');
      error.statusCode = 404;
      throw error;
    }
    return community;
  },

  async join(communityId, studentId) {
    const community = await CommunityModel.findById(communityId);
    if (!community) {
      const error = new Error('Comunidad no encontrada.');
      error.statusCode = 404;
      throw error;
    }

    const result = await CommunityModel.addMember(communityId, studentId);
    if (!result) {
      const error = new Error('Ya eres miembro de esta comunidad.');
      error.statusCode = 400;
      throw error;
    }

    return result;
  },

  async leave(communityId, studentId) {
    const community = await CommunityModel.findById(communityId);
    if (!community) {
      const error = new Error('Comunidad no encontrada.');
      error.statusCode = 404;
      throw error;
    }

    if (community.creator_id === studentId) {
      const error = new Error('El creador no puede abandonar la comunidad. Usa eliminar.');
      error.statusCode = 400;
      throw error;
    }

    return CommunityModel.removeMember(communityId, studentId);
  },

  async deleteCommunity(communityId, studentId) {
    const community = await CommunityModel.findById(communityId);
    if (!community) {
      const error = new Error('Comunidad no encontrada.');
      error.statusCode = 404;
      throw error;
    }

    if (community.creator_id !== studentId) {
      const error = new Error('Solo el creador puede eliminar la comunidad.');
      error.statusCode = 403;
      throw error;
    }

    return CommunityModel.delete(communityId);
  },

  async getPosts(communityId, limit, offset) {
    const community = await CommunityModel.findById(communityId);
    if (!community) {
      const error = new Error('Comunidad no encontrada.');
      error.statusCode = 404;
      throw error;
    }

    return CommunityModel.findPosts(communityId, limit, offset);
  },

  async createPost(communityId, studentId, content, imageUrl) {
    const community = await CommunityModel.findById(communityId);
    if (!community) {
      const error = new Error('Comunidad no encontrada.');
      error.statusCode = 404;
      throw error;
    }

    // Verificar membresía
    const isMember = await CommunityModel.isMember(communityId, studentId);
    if (!isMember) {
      const error = new Error('Debes ser miembro para publicar.');
      error.statusCode = 403;
      throw error;
    }

    if (!content || content.trim().length === 0) {
      const error = new Error('El contenido no puede estar vacío.');
      error.statusCode = 400;
      throw error;
    }

    return CommunityModel.createPost({
      communityId,
      studentId,
      content: content.trim(),
      imageUrl,
    });
  },

  
  async getMembers(communityId) {
    const community = await CommunityModel.findById(communityId);
    if (!community) {
      const error = new Error('Comunidad no encontrada.');
      error.statusCode = 404;
      throw error;
    }
    return CommunityModel.findMembers(communityId);
  },

  async isMember(communityId, studentId) {
    return CommunityModel.isMember(communityId, studentId);
  },
};

module.exports = CommunityService;
