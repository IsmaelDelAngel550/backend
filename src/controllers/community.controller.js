/**
 * Controlador de Comunidades.
 */

const CommunityService = require('../services/community.service');

const CommunityController = {
  /** GET /api/communities */
  async getAll(req, res, next) {
    try {
      const { category, search } = req.query;
      const limit = parseInt(req.query.limit, 10) || 50;
      const offset = parseInt(req.query.offset, 10) || 0;

      const communities = await CommunityService.getAll(category || null, search || null, limit, offset);

      return res.status(200).json({
        success: true,
        message: 'Comunidades obtenidas.',
        data: communities,
      });
    } catch (error) {
      next(error);
    }
  },

  /** POST /api/communities */
  async create(req, res, next) {
    try {
      const creatorId = req.user.id;
      const { name, category, description, isCourse, courseModules } = req.body;

      let parsedModules = [];
      if (courseModules) {
        try {
          parsedModules = typeof courseModules === 'string' ? JSON.parse(courseModules) : courseModules;
        } catch(e) {
          parsedModules = [];
        }
      }

      let coverImage = null;
      if (req.file) {
        const { getCommunityImageUrl } = require('../shared/providers/storage.provider');
        coverImage = getCommunityImageUrl(req.file.filename);
      }

      const community = await CommunityService.create(creatorId, {
        name,
        category,
        description,
        coverImage,
        isCourse: isCourse === 'true' || isCourse === true,
        courseModules: parsedModules,
      });

      return res.status(201).json({
        success: true,
        message: 'Comunidad creada exitosamente.',
        data: community,
      });
    } catch (error) {
      next(error);
    }
  },

  /** GET /api/communities/:id */
  async getById(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      const community = await CommunityService.getById(id);

      // Check membership for current user
      const isMember = await CommunityService.isMember(id, req.user.id);

      return res.status(200).json({
        success: true,
        data: { ...community, is_member: isMember },
      });
    } catch (error) {
      next(error);
    }
  },

  
  /** GET /api/communities/:id/members */
  async getMembers(req, res, next) {
    try {
      const communityId = parseInt(req.params.id, 10);
      const members = await CommunityService.getMembers(communityId);
      return res.status(200).json({
        success: true,
        data: members,
      });
    } catch (error) {
      next(error);
    }
  },

  /** POST /api/communities/:id/join */
  async join(req, res, next) {
    try {
      const communityId = parseInt(req.params.id, 10);
      await CommunityService.join(communityId, req.user.id);

      return res.status(200).json({
        success: true,
        message: 'Te has unido a la comunidad.',
      });
    } catch (error) {
      next(error);
    }
  },

  /** DELETE /api/communities/:id/leave */
  async leave(req, res, next) {
    try {
      const communityId = parseInt(req.params.id, 10);
      await CommunityService.leave(communityId, req.user.id);

      return res.status(200).json({
        success: true,
        message: 'Has abandonado la comunidad.',
      });
    } catch (error) {
      next(error);
    }
  },

  /** DELETE /api/communities/:id */
  
  async nextTopic(req, res, next) {
    try {
      const { id } = req.params;
      const community = await CommunityService.getById(id);
      if (!community) return res.status(404).json({ success: false, message: 'Curso no encontrado' });
      
      if (Number(community.creator_id) !== Number(req.user.id)) {
        return res.status(403).json({ success: false, message: 'Solo el creador puede avanzar el tema' });
      }
      
      if (!community.is_course) {
        return res.status(400).json({ success: false, message: 'Esta comunidad no es un curso' });
      }

      let modules = community.course_modules || [];
      if (typeof modules === 'string') {
        try { modules = JSON.parse(modules); } catch(e) { modules = []; }
      }
      if (community.current_topic_index >= modules.length) {
        return res.status(400).json({ success: false, message: 'El curso ya ha finalizado' });
      }

      const updated = await require('../models/community.model').advanceTopic(id);
      return res.status(200).json({ success: true, data: updated });
    } catch(err) {
      next(err);
    }
  },

  async delete(req, res, next) {
    try {
      const communityId = parseInt(req.params.id, 10);
      await CommunityService.deleteCommunity(communityId, req.user.id);

      return res.status(200).json({
        success: true,
        message: 'Comunidad eliminada.',
      });
    } catch (error) {
      next(error);
    }
  },

  /** GET /api/communities/:id/posts */
  async getPosts(req, res, next) {
    try {
      const communityId = parseInt(req.params.id, 10);
      const limit = parseInt(req.query.limit, 10) || 50;
      const offset = parseInt(req.query.offset, 10) || 0;

      const posts = await CommunityService.getPosts(communityId, limit, offset);

      return res.status(200).json({
        success: true,
        message: 'Posts obtenidos.',
        data: posts,
      });
    } catch (error) {
      next(error);
    }
  },

  /** POST /api/communities/:id/posts */
  async createPost(req, res, next) {
    try {
      const communityId = parseInt(req.params.id, 10);
      const studentId = req.user.id;
      const { content } = req.body;

      let imageUrl = null;
      if (req.file) {
        const { getCommunityImageUrl } = require('../shared/providers/storage.provider');
        imageUrl = getCommunityImageUrl(req.file.filename);
      }

      const post = await CommunityService.createPost(communityId, studentId, content, imageUrl);

      return res.status(201).json({
        success: true,
        message: 'Publicación creada.',
        data: post,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = CommunityController;
