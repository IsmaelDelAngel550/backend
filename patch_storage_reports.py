with open("src/shared/providers/storage.provider.js", "r") as f:
    text = f.read()

patch_code = """const EVIDENCE_IMAGE_DIR = path.join(BASE_UPLOAD_DIR, 'evidence_images');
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
"""

# Append exports properly
if "uploadEvidenceImage" not in text:
    text = text.replace("const communityFileStorage = multer.diskStorage(", patch_code + "\nconst communityFileStorage = multer.diskStorage(")
    text = text.replace("module.exports = {", "module.exports = {\n  uploadEvidenceImage,\n  getEvidenceImageUrl,")
    with open("src/shared/providers/storage.provider.js", "w") as f:
        f.write(text)

