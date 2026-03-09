/**
 * Storage Provider – Multer configuration for file uploads.
 * Handles voucher PDF uploads with timestamp-based naming.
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

if (!fs.existsSync(VOUCHER_DIR)) {
  fs.mkdirSync(VOUCHER_DIR, { recursive: true });
}

// ─── Disk storage strategy ──────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, VOUCHER_DIR),
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    cb(null, `${timestamp}-voucher${ext}`);
  },
});

// ─── File filter (strictly PDF, max 5 MB) ───────────────────────────
const ALLOWED_MIME = 'application/pdf';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const fileFilter = (_req, file, cb) => {
  if (file.mimetype !== ALLOWED_MIME) {
    const err = new Error('Solo se permiten archivos PDF.');
    err.statusCode = 400;
    return cb(err, false);
  }
  cb(null, true);
};

// ─── Multer instance ────────────────────────────────────────────────
const voucherUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

// ─── Public helpers ─────────────────────────────────────────────────

/**
 * Express middleware that accepts a single file field called "voucher".
 */
const uploadVoucher = voucherUpload.single('voucher');

/**
 * Build a public URL path for a saved voucher file.
 * @param {string} filename – file name on disk (e.g. 1712345678-voucher.pdf)
 * @returns {string} absolute public URL like https://backend.124559.xyz/uploads/vouchers/...
 */
const BASE_URL = process.env.BASE_URL || 'https://backend.124559.xyz';
const getVoucherUrl = (filename) => `${BASE_URL}/uploads/vouchers/${filename}`;

/**
 * Delete a voucher file from disk (used on rollback).
 * @param {string} filePath – absolute path
 */
const deleteFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

module.exports = { uploadVoucher, getVoucherUrl, deleteFile, VOUCHER_DIR, BASE_UPLOAD_DIR };
