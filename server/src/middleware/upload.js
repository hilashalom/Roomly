// Image upload handling (multer keeps the files in memory, we save them to MySQL).
const multer = require('multer');

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB per image
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE, files: MAX_IMAGES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      const err = new Error('Only JPG, PNG or WEBP images are allowed.');
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

// The declared type can be faked, so also check the first bytes of the file.
function hasValidImageContent(file) {
  const b = file.buffer;
  if (!b || b.length < 12) return false;
  const isJpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const isPng = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  const isWebp = b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP';
  return isJpeg || isPng || isWebp;
}

module.exports = { upload, hasValidImageContent, MAX_IMAGES };
