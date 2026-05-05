/**
 * Storage Provider – Multer configuration for registration uploads.
 * Handles profile photos and voucher PDFs with timestamp-based naming.
 *
 * This provider abstracts storage concerns so controllers/services
 * don't know *how* files are persisted — only that they can be.
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ─── Upload directory ────────────────────────────────────────────────
// UPLOAD_DIR env var allows Dokploy to bind-mount a persistent volume.
// Default: backend/uploads  (works locally and when volume is at /app/uploads)
const BASE_UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, '..', '..', '..', 'uploads');

const VOUCHER_DIR = path.join(BASE_UPLOAD_DIR, 'vouchers');
const PROFILE_PHOTO_DIR = path.join(BASE_UPLOAD_DIR, 'profile_photos');
const POST_IMAGE_DIR = path.join(BASE_UPLOAD_DIR, 'post_images');
const MARKET_IMAGE_DIR = path.join(BASE_UPLOAD_DIR, 'market_images');
const COMMUNITY_IMAGE_DIR = path.join(BASE_UPLOAD_DIR, 'community_images');

[VOUCHER_DIR, PROFILE_PHOTO_DIR, POST_IMAGE_DIR, MARKET_IMAGE_DIR, COMMUNITY_IMAGE_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// ─── Disk storage strategy ──────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    if (file.fieldname === 'profilePhoto') {
      return cb(null, PROFILE_PHOTO_DIR);
    }
    if (file.fieldname === 'postImage') {
      return cb(null, POST_IMAGE_DIR);
    }
    if (file.fieldname === 'marketImage') {
      return cb(null, MARKET_IMAGE_DIR);
    }
    if (file.fieldname === 'communityImage') {
      return cb(null, COMMUNITY_IMAGE_DIR);
    }
    return cb(null, VOUCHER_DIR);
  },
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    let suffix = 'voucher';
    if (file.fieldname === 'profilePhoto') suffix = 'profile';
    if (file.fieldname === 'postImage') suffix = 'post';
    if (file.fieldname === 'marketImage') suffix = 'market';
    if (file.fieldname === 'communityImage') suffix = 'community';
    cb(null, `${timestamp}-${suffix}${ext}`);
  },
});

// ─── File filter (profile photo image / voucher pdf, max 5 MB) ─────
const ALLOWED_PROFILE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_VOUCHER_MIME = 'application/pdf';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const fileFilter = (_req, file, cb) => {
  const { fieldname, mimetype } = file;
  const isProfilePhoto = fieldname === 'profilePhoto';
  const isVoucher = fieldname === 'voucher';
  const isPostImage = fieldname === 'postImage';
  const isMarketImage = fieldname === 'marketImage';
  const isCommunityImage = fieldname === 'communityImage';

  if (!isProfilePhoto && !isVoucher && !isPostImage && !isMarketImage && !isCommunityImage) {
    const err = new Error('Campo de archivo inválido. Usa "profilePhoto", "voucher", "postImage" o "marketImage".');
    err.statusCode = 400;
    return cb(err, false);
  }

  if (isProfilePhoto && !ALLOWED_PROFILE_MIME.has(mimetype)) {
    const err = new Error('La foto de perfil debe ser JPG, PNG o WEBP.');
    err.statusCode = 400;
    return cb(err, false);
  }

  if (isPostImage && !ALLOWED_PROFILE_MIME.has(mimetype)) {
    const err = new Error('La imagen del post debe ser JPG, PNG o WEBP.');
    err.statusCode = 400;
    return cb(err, false);
  }

  if (isMarketImage && !ALLOWED_PROFILE_MIME.has(mimetype)) {
    const err = new Error('La imagen del producto debe ser JPG, PNG o WEBP.');
    err.statusCode = 400;
    return cb(err, false);
  }

  if (isCommunityImage && !ALLOWED_PROFILE_MIME.has(mimetype)) {
    const err = new Error('La imagen de la comunidad debe ser JPG, PNG o WEBP.');
    err.statusCode = 400;
    return cb(err, false);
  }

  if (isVoucher && mimetype !== ALLOWED_VOUCHER_MIME) {
    const err = new Error('Solo se permiten archivos PDF para el voucher.');
    err.statusCode = 400;
    return cb(err, false);
  }
  cb(null, true);
};

// ─── Multer instance ────────────────────────────────────────────────
const registrationUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

// ─── Public helpers ─────────────────────────────────────────────────

/**
 * Express middleware for registration files.
 * Accepts optional fields: profilePhoto (1), voucher (1).
 */
const uploadRegistrationFiles = registrationUpload.fields([
  { name: 'profilePhoto', maxCount: 1 },
  { name: 'voucher', maxCount: 1 },
]);

/**
 * Backward-compatible middleware for routes that only expect voucher.
 */
const uploadVoucher = registrationUpload.single('voucher');

/**
 * Express middleware for post image upload.
 * Accepts optional field: postImage (1).
 */
const uploadPostImage = registrationUpload.single('postImage');

/**
 * Express middleware for market product image upload.
 * Accepts optional field: marketImage (1).
 */
const uploadMarketImage = registrationUpload.single('marketImage');

/**
 * Express middleware for community image upload.
 */
const uploadCommunityImage = registrationUpload.single('communityImage');

/**
 * Build a public URL path for a saved voucher file.
 * @param {string} filename – file name on disk (e.g. 1712345678-voucher.pdf)
 * @returns {string} absolute public URL like https://backend.124559.xyz/uploads/vouchers/...
 */
const BASE_URL = process.env.BASE_URL || 'https://backend.124559.xyz';
const getVoucherUrl = (filename) => `${BASE_URL}/uploads/vouchers/${filename}`;
const getProfilePhotoUrl = (filename) => `${BASE_URL}/uploads/profile_photos/${filename}`;
const getPostImageUrl = (filename) => `${BASE_URL}/uploads/post_images/${filename}`;
const getMarketImageUrl = (filename) => `${BASE_URL}/uploads/market_images/${filename}`;
const getCommunityImageUrl = (filename) => `${BASE_URL}/uploads/community_images/${filename}`;

/**
 * Delete a voucher file from disk (used on rollback).
 * @param {string} filePath – absolute path
 */
const deleteFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};


const EVIDENCE_IMAGE_DIR = path.join(BASE_UPLOAD_DIR, 'evidence_images');
if (!fs.existsSync(EVIDENCE_IMAGE_DIR)) fs.mkdirSync(EVIDENCE_IMAGE_DIR, { recursive: true });

const evidenceStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, EVIDENCE_IMAGE_DIR);
  },
  filename: function (req, file, cb) {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    cb(null, `${timestamp}-evidence${ext}`);
  }
});
const uploadEvidenceImage = multer({ storage: evidenceStorage }).single('evidenceImage');
const getEvidenceImageUrl = (filename) => `${BASE_URL}/uploads/evidence_images/${filename}`;

const communityFileStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '../../../uploads/communities/files');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'file-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const uploadCommunityFile = multer({ storage: communityFileStorage }).single('communityFile');

module.exports = {
  uploadEvidenceImage,
  getEvidenceImageUrl,
  uploadCommunityFile,
  uploadRegistrationFiles,
  uploadVoucher,
  uploadPostImage,
  uploadMarketImage,
  uploadCommunityImage,
  getVoucherUrl,
  getProfilePhotoUrl,
  getPostImageUrl,
  getMarketImageUrl,
  getCommunityImageUrl,
  deleteFile,
  VOUCHER_DIR,
  PROFILE_PHOTO_DIR,
  POST_IMAGE_DIR,
  MARKET_IMAGE_DIR,
  COMMUNITY_IMAGE_DIR,
  BASE_UPLOAD_DIR,
};
