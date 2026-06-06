const multer = require('multer');
const path = require('path');

// ── Local disk storage (no API keys needed) ──────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|pdf/;
  cb(null, allowed.test(path.extname(file.originalname).toLowerCase()));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// ── Optional Cloudinary upload (only if keys are configured) ─────────────────
let cloudinary = null;

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const API_KEY    = process.env.CLOUDINARY_API_KEY;
const API_SECRET = process.env.CLOUDINARY_API_SECRET;

if (CLOUD_NAME && API_KEY && API_SECRET &&
    CLOUD_NAME !== 'your_cloud_name' &&
    API_KEY    !== 'your_api_key') {
  try {
    const { CloudinaryStorage } = require('multer-storage-cloudinary');
    const cld = require('cloudinary').v2;
    cld.config({ cloud_name: CLOUD_NAME, api_key: API_KEY, api_secret: API_SECRET });
    const cloudinaryStorage = new CloudinaryStorage({
      cloudinary: cld,
      params: { folder: 'vendorbridge', allowed_formats: ['jpg', 'png', 'jpeg', 'pdf'] },
    });
    // Override upload with cloudinary storage if keys available
    module.exports.upload = multer({ storage: cloudinaryStorage });
    cloudinary = cld;
    console.log('✅ Cloudinary storage enabled');
  } catch (e) {
    console.log('⚠️  Cloudinary init failed, using local storage:', e.message);
  }
}

module.exports = { cloudinary, upload };
