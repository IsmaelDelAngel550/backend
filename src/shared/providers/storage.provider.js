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

if (!fs.existsSync(VOUCHER_DIR)) {
  fs.mkdirSync(VOUCHER_DIR, { recursive: true });
}
if (!fs.existsSync(PROFILE_PHOTO_DIR)) {
  fs.mkdirSync(PROFILE_PHOTO_DIR, { recursive: true });
}

// ─── Disk storage strategy ──────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    if (file.fieldname === 'profilePhoto') {
      return cb(null, PROFILE_PHOTO_DIR);
    }
    return cb(null, VOUCHER_DIR);
  },
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const suffix = file.fieldname === 'profilePhoto' ? 'profile' : 'voucher';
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

  if (!isProfilePhoto && !isVoucher) {
    const err = new Error('Campo de archivo inválido. Usa "profilePhoto" o "voucher".');
    err.statusCode = 400;
    return cb(err, false);
  }

  if (isProfilePhoto && !ALLOWED_PROFILE_MIME.has(mimetype)) {
    const err = new Error('La foto de perfil debe ser JPG, PNG o WEBP.');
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
 * Build a public URL path for a saved voucher file.
 * @param {string} filename – file name on disk (e.g. 1712345678-voucher.pdf)
 * @returns {string} absolute public URL like https://backend.124559.xyz/uploads/vouchers/...
 */
const BASE_URL = process.env.BASE_URL || 'https://backend.124559.xyz';
const getVoucherUrl = (filename) => `${BASE_URL}/uploads/vouchers/${filename}`;
const getProfilePhotoUrl = (filename) => `${BASE_URL}/uploads/profile_photos/${filename}`;

/**
 * Delete a voucher file from disk (used on rollback).
 * @param {string} filePath – absolute path
 */
const deleteFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

module.exports = {
  uploadRegistrationFiles,
  uploadVoucher,
  getVoucherUrl,
  getProfilePhotoUrl,
  deleteFile,
  VOUCHER_DIR,
  PROFILE_PHOTO_DIR,
  BASE_UPLOAD_DIR,
};
