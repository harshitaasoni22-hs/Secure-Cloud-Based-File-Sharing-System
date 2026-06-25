const express = require('express');
const router = express.Router();
const multer = require('multer');
const {
  uploadFile,
  getMyFiles,
  getAllFiles,
  downloadFile,
  shareFile,
  deleteFile,
  verifyFile,
} = require('../controllers/fileController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// Multer config — store in memory before S3 upload
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/zip',
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed.'), false);
    }
  },
});

// All routes require login
router.use(protect);

// @route   POST /api/files/upload
router.post('/upload', authorize('upload'), upload.single('file'), uploadFile);

// @route   GET /api/files
router.get('/', authorize('view'), getMyFiles);

// @route   GET /api/files/all
router.get('/all', authorize('manage_users'), getAllFiles);

// @route   GET /api/files/:id/download
router.get('/:id/download', authorize('download'), downloadFile);

// @route   POST /api/files/:id/share
router.post('/:id/share', authorize('share'), shareFile);

// @route   DELETE /api/files/:id
router.delete('/:id', authorize('delete'), deleteFile);

// @route   GET /api/files/:id/verify
router.get('/:id/verify', authorize('view'), verifyFile);

module.exports = router;