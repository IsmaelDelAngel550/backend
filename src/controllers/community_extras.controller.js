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

  async deleteFolder(req, res, next) {
    try {
      const { id, folderId } = req.params; // id = community_id
      const folder = await CommunityExtrasModel.getFolderById(folderId);
      if (!folder) return res.status(404).json({ success: false, message: 'Carpeta no encontrada' });
      
      const community = await CommunityModel.findById(id);
      const isMod = await CommunityExtrasModel.isModerator(id, req.user.id);
      
      if (folder.creator_id !== req.user.id && community.creator_id !== req.user.id && !isMod) {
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
      
      if (file.creator_id !== req.user.id && community.creator_id !== req.user.id && !isMod) {
        return res.status(403).json({ success: false, message: 'No tienes permisos para eliminar este archivo' });
      }

      await CommunityExtrasModel.deleteFile(fileId);
      return res.status(200).json({ success: true, message: 'Archivo eliminado.' });
    } catch (err) { next(err); }
  }
};

module.exports = CommunityExtrasController;
