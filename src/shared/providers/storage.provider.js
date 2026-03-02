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
const VOUCHER_DIR = path.join(__dirname, '..', '..', '..', 'uploads', 'vouchers');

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
 * @returns {string} relative URL like /uploads/vouchers/1712345678-voucher.pdf
 */
const getVoucherUrl = (filename) => `/uploads/vouchers/${filename}`;

/**
 * Delete a voucher file from disk (used on rollback).
 * @param {string} filePath – absolute path
 */
const deleteFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

module.exports = { uploadVoucher, getVoucherUrl, deleteFile, VOUCHER_DIR };
