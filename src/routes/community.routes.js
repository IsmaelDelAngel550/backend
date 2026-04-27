/**
 * Rutas de Comunidades.
 */

const { Router } = require('express');
const CommunityController = require('../controllers/community.controller');
const CommunityExtrasController = require('../controllers/community_extras.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { uploadCommunityImage, uploadCommunityFile } = require('../shared/providers/storage.provider');

const router = Router();

router.use(authMiddleware);

// GET /api/communities — listar comunidades
router.get('/', CommunityController.getAll);

// POST /api/communities — crear comunidad (con imagen)
router.post('/', uploadCommunityImage, CommunityController.create);

// GET /api/communities/:id/members — listar miembros
router.get('/:id/members', CommunityController.getMembers);

// GET /api/communities/:id — detalle de comunidad
router.get('/:id', CommunityController.getById);

// POST /api/communities/:id/join — unirse
router.post('/:id/join', CommunityController.join);

// DELETE /api/communities/:id/leave — abandonar
router.delete('/:id/leave', CommunityController.leave);

// DELETE /api/communities/:id — eliminar (solo creador)
router.delete('/:id', CommunityController.delete);


// GET /api/communities/:id/posts — feed de comunidad
router.get('/:id/posts', CommunityController.getPosts);

// POST /api/communities/:id/posts — crear post en comunidad (con imagen)
router.post('/:id/posts', uploadCommunityImage, CommunityController.createPost);

// --- Moderacion ---
router.get('/:id/moderators', CommunityExtrasController.getModerators);
router.post('/:id/moderators', CommunityExtrasController.addModerator);
router.delete('/:id/moderators/:studentId', CommunityExtrasController.removeModerator);

// --- Archivos (Folders) ---
router.get('/:id/folders', CommunityExtrasController.getFolders);
router.post('/:id/folders', CommunityExtrasController.createFolder);
router.delete('/:id/folders/:folderId', CommunityExtrasController.deleteFolder);

// --- Archivos (Files) ---
router.get('/:id/files', CommunityExtrasController.getFiles);
router.post('/:id/files', uploadCommunityFile, CommunityExtrasController.createFile);
router.delete('/:id/files/:fileId', CommunityExtrasController.deleteFile);



// Requests & Info
router.put('/:id/settings', authMiddleware, communityExtrasController.updateSettings);
router.get('/:id/settings', authMiddleware, communityExtrasController.getSettings);
router.get('/:id/requests', authMiddleware, communityExtrasController.getRequests);
router.post('/:id/requests/:requestId/respond', authMiddleware, communityExtrasController.respondRequest);
router.get('/:id/questions', authMiddleware, communityExtrasController.getQuestions);
router.post('/:id/join-request', authMiddleware, communityExtrasController.joinCommunity);

module.exports = router;

