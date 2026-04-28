const CommunityModel = require('../models/community.model');
const CommunityExtrasModel = require('../models/community_extras.model');

const CommunityExtrasController = {
  // Moderators
  async getModerators(req, res, next) {
    try {
      const { id } = req.params;
      const mods = await CommunityExtrasModel.getModerators(id);
      return res.status(200).json({ success: true, data: mods });
    } catch (err) { next(err); }
  },

  async addModerator(req, res, next) {
    try {
      const { id } = req.params;
      const { studentId } = req.body;
      const community = await CommunityModel.findById(id);
      if (!community) return res.status(404).json({ success: false, message: 'Comunidad no encontrada.' });
      if (community.creator_id !== req.user.id) return res.status(403).json({ success: false, message: 'Solo el creador puede añadir moderadores.' });

      await CommunityExtrasModel.addModerator(id, studentId);
      return res.status(200).json({ success: true, message: 'Moderador añadido.' });
    } catch (err) { next(err); }
  },

  async removeModerator(req, res, next) {
    try {
      const { id, studentId } = req.params;
      const community = await CommunityModel.findById(id);
      if (community.creator_id !== req.user.id) return res.status(403).json({ success: false, message: 'Solo el creador puede remover moderadores.' });

      await CommunityExtrasModel.removeModerator(id, studentId);
      return res.status(200).json({ success: true, message: 'Moderador removido.' });
    } catch (err) { next(err); }
  },

  // Folders
  async getFolders(req, res, next) {
    try {
      const { id } = req.params;
      const folders = await CommunityExtrasModel.getFolders(id);
      return res.status(200).json({ success: true, data: folders });
    } catch (err) { next(err); }
  },

  async createFolder(req, res, next) {
    try {
      const { id } = req.params;
      const { name } = req.body;
      const community = await CommunityModel.findById(id);
      if (!community) return res.status(404).json({ success: false, message: 'Comunidad no encontrada.' });

      const isMember = await CommunityModel.checkMembership(id, req.user.id);
      if (!isMember) return res.status(403).json({ success: false, message: 'Debes ser miembro para crear carpetas.' });

      const folder = await CommunityExtrasModel.createFolder(id, name, req.user.id);
      return res.status(201).json({ success: true, data: folder });
    } catch (err) { next(err); }
  },


  async updateFolder(req, res, next) {
    try {
      const { id, folderId } = req.params;
      const { name } = req.body;
      const folder = await CommunityExtrasModel.getFolderById(folderId);
      if (!folder) return res.status(404).json({ success: false, message: 'Carpeta no encontrada' });
      const community = await CommunityModel.findById(id);
      
      // ONLY the creator of the folder or the creator of the community
      if (folder.creator_id !== req.user.id && community.creator_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'No tienes permisos para editar esta carpeta' });
      }
      const updated = await CommunityExtrasModel.updateFolder(folderId, name);
      return res.status(200).json({ success: true, data: updated });
    } catch (err) { next(err); }
  },

  async updateFile(req, res, next) {
    try {
      const { id, fileId } = req.params;
      const { name } = req.body;
      const file = await CommunityExtrasModel.getFileById(fileId);
      if (!file) return res.status(404).json({ success: false, message: 'Archivo no encontrado' });
      const community = await CommunityModel.findById(id);

      if (file.creator_id !== req.user.id && community.creator_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'No tienes permisos para editar este archivo' });
      }
      const updated = await CommunityExtrasModel.updateFile(fileId, name);
      return res.status(200).json({ success: true, data: updated });
    } catch (err) { next(err); }
  },

  async deleteFolder(req, res, next) {
    try {
      const { id, folderId } = req.params; // id = community_id
      const folder = await CommunityExtrasModel.getFolderById(folderId);
      if (!folder) return res.status(404).json({ success: false, message: 'Carpeta no encontrada' });
      
      const community = await CommunityModel.findById(id);
      const isMod = await CommunityExtrasModel.isModerator(id, req.user.id);
      
      if (folder.creator_id !== req.user.id && community.creator_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'No tienes permisos para eliminar esta carpeta' });
      }

      await CommunityExtrasModel.deleteFolder(folderId);
      return res.status(200).json({ success: true, message: 'Carpeta eliminada.' });
    } catch (err) { next(err); }
  },

  // Files
  
  async createFile(req, res, next) {
    try {
      const { id } = req.params; // communityId
      const { folderId } = req.body;
      const file = req.file;
      if (!file) return res.status(400).json({ success: false, message: 'No se subió ningún archivo' });
      
      const fileUrl = `/uploads/communities/files/${file.filename}`;
      const originalName = file.originalname;

      const newFile = await CommunityExtrasModel.createFile(
        id, 
        folderId ? folderId : null, 
        originalName, 
        fileUrl, 
        req.user.id
      );

      return res.status(201).json({ success: true, data: newFile });
    } catch (err) { next(err); }
  },

  async getFiles(req, res, next) {
    try {
      const { id } = req.params; // communityId
      const { folderId } = req.query; // optional
      const files = await CommunityExtrasModel.getFiles(id, folderId);
      return res.status(200).json({ success: true, data: files });
    } catch (err) { next(err); }
  },

  async deleteFile(req, res, next) {
    try {
      const { id, fileId } = req.params; // id = community_id
      const file = await CommunityExtrasModel.getFileById(fileId);
      if (!file) return res.status(404).json({ success: false, message: 'Archivo no encontrado' });
      
      const community = await CommunityModel.findById(id);
      const isMod = await CommunityExtrasModel.isModerator(id, req.user.id);
      
      if (file.creator_id !== req.user.id && community.creator_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'No tienes permisos para eliminar este archivo' });
      }

      await CommunityExtrasModel.deleteFile(fileId);
      return res.status(200).json({ success: true, message: 'Archivo eliminado.' });
    } catch (err) { next(err); }
  },

  // --- Requests & Settings ---
  async updateSettings(req, res, next) {
    try {
      const { id } = req.params;
      const { privacyMode, questions } = req.body;
      const community = await CommunityModel.findById(id);
      if (community.creator_id !== req.user.id) return res.status(403).json({success: false, message: 'Sólo creador'});
      
      await CommunityExtrasModel.updatePrivacy(id, privacyMode);
      if (privacyMode === 'private_questionnaire') {
        await CommunityExtrasModel.saveQuestions(id, questions);
      }
      return res.status(200).json({success: true, message: 'Settings updated'});
    } catch(err) { next(err); }
  },

  async getSettings(req, res, next) {
    try {
      const { id } = req.params;
      const community = await CommunityModel.findById(id);
      if (community.creator_id !== req.user.id) return res.status(403).json({success: false, message: 'Sólo creador'});
      
      const qs = await CommunityExtrasModel.getQuestions(id);
      return res.status(200).json({success: true, data: {privacyMode: community.privacy_mode || 'public', questions: qs}});
    } catch(err) { next(err); }
  },

  async getRequests(req, res, next) {
    try {
      const { id } = req.params;
      const community = await CommunityModel.findById(id);
      const isMod = await CommunityExtrasModel.isModerator(id, req.user.id);
      if (community.creator_id !== req.user.id && !isMod) return res.status(403).json({success: false, message: 'Sólo mods/creador'});
      
      const requests = await CommunityExtrasModel.getPendingRequests(id);
      return res.status(200).json({success: true, data: requests});
    } catch(err) { next(err); }
  },

  async respondRequest(req, res, next) {
    try {
      const { id, requestId } = req.params;
      const { action } = req.body; // 'accept' or 'reject'
      
      const community = await CommunityModel.findById(id);
      const isMod = await CommunityExtrasModel.isModerator(id, req.user.id);
      if (community.creator_id !== req.user.id && !isMod) return res.status(403).json({success: false, message: 'Sólo mods/creador'});
      
      const status = action === 'accept' ? 'accepted' : 'rejected';
      const updated = await CommunityExtrasModel.updateRequestStatus(requestId, status);
      
      if (action === 'accept') {
        await CommunityModel.addMember(id, updated.student_id);
      }
      return res.status(200).json({success: true, message: `Request ${status}`});
    } catch(err) { next(err); }
  },
  
  async getQuestions(req, res, next) {
    try {
      const { id } = req.params;
      const qs = await CommunityExtrasModel.getQuestions(id);
      return res.status(200).json({success: true, data: qs});
    } catch(err) { next(err); }
  },
  


  // --- POSTS OPERATIONS (Likes, Comments, Edit, Delete) ---
  async getPostDetails(req, res, next) {
    try {
      const { id, postId } = req.params;
      const stats = await CommunityExtrasModel.getPostStats(postId, req.user.id);
      return res.status(200).json({ success: true, data: stats });
    } catch(err) { next(err); }
  },

  async toggleLike(req, res, next) {
    try {
      const { postId } = req.params;
      const isLiked = await CommunityExtrasModel.toggleLike(postId, req.user.id);
      return res.status(200).json({ success: true, isLiked });
    } catch(err) { next(err); }
  },

  async addComment(req, res, next) {
    try {
      const { postId } = req.params;
      const { content } = req.body;
      if(!content) return res.status(400).json({success: false, message: 'Falta contenido'});
      const comment = await CommunityExtrasModel.addComment(postId, req.user.id, content);
      return res.status(201).json({ success: true, data: comment });
    } catch(err) { next(err); }
  },

  async getComments(req, res, next) {
    try {
      const { postId } = req.params;
      const comments = await CommunityExtrasModel.getComments(postId);
      return res.status(200).json({ success: true, data: comments });
    } catch(err) { next(err); }
  },
  
  async editPost(req, res, next) {
    try {
      const { postId } = req.params;
      const { content } = req.body;
      const post = await CommunityExtrasModel.getPostById(postId);
      if(post.student_id !== req.user.id) return res.status(403).json({success: false, message: 'Sólo autor'});
      
      const updated = await CommunityExtrasModel.editPost(postId, content);
      return res.status(200).json({ success: true, data: updated });
    } catch(err) { next(err); }
  },
  
  async deletePost(req, res, next) {
    try {
      const { id, postId } = req.params;
      const post = await CommunityExtrasModel.getPostById(postId);
      const community = await CommunityModel.findById(id);
      const isMod = await CommunityExtrasModel.isModerator(id, req.user.id);
      
      if(post.student_id !== req.user.id && community.creator_id !== req.user.id && !isMod) {
         return res.status(403).json({success: false, message: 'No tienes permisos'});
      }
      
      await CommunityExtrasModel.deletePost(postId);
      return res.status(200).json({ success: true, message: 'Eliminado' });
    } catch(err) { next(err); }
  },

  async joinCommunity(req, res, next) {
    try {
      const { id } = req.params;
      const { answers } = req.body;
      const community = await CommunityModel.findById(id);
      const privacy = community.privacy_mode || 'public';
      
      if (privacy === 'public') {
        await CommunityModel.addMember(id, req.user.id);
        return res.status(200).json({success: true, message: 'Unido exitosamente'});
      } else {
        await CommunityExtrasModel.createRequest(id, req.user.id, answers || {});
        return res.status(200).json({success: true, message: 'Solicitud enviada'});
      }
    } catch(err) { next(err); }
  }
};


module.exports = CommunityExtrasController;
