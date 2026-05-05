const checkPenalty = require('../middlewares/penalty.middleware');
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
router.post('/', checkPenalty, uploadCommunityImage, CommunityController.create);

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

// POST /api/communities/:id/next-topic — avanzar tema
router.post('/:id/next-topic', CommunityController.nextTopic);


// GET /api/communities/:id/posts — feed de comunidad
router.get('/:id/posts', CommunityController.getPosts);

// POST /api/communities/:id/posts — crear post en comunidad (con imagen)
router.post('/:id/posts', checkPenalty, uploadCommunityImage, CommunityController.createPost);

// --- Moderacion ---
router.get('/:id/moderators', CommunityExtrasController.getModerators);
router.post('/:id/moderators', CommunityExtrasController.addModerator);
router.delete('/:id/moderators/:studentId', CommunityExtrasController.removeModerator);

// --- Archivos (Folders) ---
router.get('/:id/folders', CommunityExtrasController.getFolders);
router.post('/:id/folders', CommunityExtrasController.createFolder);
router.put('/:id/folders/:folderId', CommunityExtrasController.updateFolder);
router.delete('/:id/folders/:folderId', CommunityExtrasController.deleteFolder);

// --- Archivos (Files) ---
router.get('/:id/files', CommunityExtrasController.getFiles);
router.post('/:id/files', checkPenalty, uploadCommunityFile, CommunityExtrasController.createFile);
router.put('/:id/files/:fileId', CommunityExtrasController.updateFile);
router.delete('/:id/files/:fileId', CommunityExtrasController.deleteFile);



// Requests & Info
router.put('/:id/settings', authMiddleware, CommunityExtrasController.updateSettings);
router.get('/:id/settings', authMiddleware, CommunityExtrasController.getSettings);
router.get('/:id/requests', authMiddleware, CommunityExtrasController.getRequests);
router.post('/:id/requests/:requestId/respond', authMiddleware, CommunityExtrasController.respondRequest);
router.get('/:id/questions', authMiddleware, CommunityExtrasController.getQuestions);
router.post('/:id/join-request', authMiddleware, CommunityExtrasController.joinCommunity);


// --- Posts Interactions ---
router.get('/:id/posts/:postId/details', authMiddleware, CommunityExtrasController.getPostDetails);
router.post('/:id/posts/:postId/like', authMiddleware, checkPenalty, CommunityExtrasController.toggleLike);
router.get('/:id/posts/:postId/comments', authMiddleware, CommunityExtrasController.getComments);
router.post('/:id/posts/:postId/comments', authMiddleware, checkPenalty, CommunityExtrasController.addComment);
router.put('/:id/posts/:postId', authMiddleware, CommunityExtrasController.editPost);
router.delete('/:id/posts/:postId', authMiddleware, CommunityExtrasController.deletePost);

module.exports = router;


