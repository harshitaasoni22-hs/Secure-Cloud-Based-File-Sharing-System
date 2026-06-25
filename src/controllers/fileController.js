const { v4: uuidv4 } = require('uuid');
const File = require('../models/File');
const User = require('../models/User');
const { uploadToS3, deleteFromS3, getSignedUrl } = require('../config/aws');
const { generateChecksum } = require('../utils/encryption');
const { signData, verifySignature } = require('../utils/digitalSignature');
const auditLogger = require('../utils/auditLogger');

// @desc    Upload file
// @route   POST /api/files/upload
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file provided.',
      });
    }

    const { originalname, buffer, mimetype, size } = req.file;
    const storedName = `${uuidv4()}-${originalname.replace(/\s+/g, '_')}`;

    // Generate checksum for integrity
    const checksum = generateChecksum(buffer);

    // Sign the checksum with user's private key
    const user = await User.findById(req.user._id).select('+privateKey');
    const digitalSignature = signData(user.privateKey, checksum);

    // Upload to AWS S3
    const s3Url = await uploadToS3(buffer, storedName, mimetype);

    // Save file metadata to MongoDB
    const file = await File.create({
      originalName: originalname,
      storedName,
      s3Url,
      mimeType: mimetype,
      size,
      uploadedBy: req.user._id,
      digitalSignature,
      checksum,
      isEncrypted: true,
    });

    await auditLogger({
      action: 'FILE_UPLOAD',
      performedBy: req.user._id,
      targetFile: file._id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS',
      details: `File uploaded: ${originalname}`,
    });

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully.',
      file: {
        id: file._id,
        originalName: file.originalName,
        size: file.size,
        mimeType: file.mimeType,
        checksum: file.checksum,
        uploadedAt: file.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all files for logged in user
// @route   GET /api/files
const getMyFiles = async (req, res, next) => {
  try {
    const files = await File.find({
      uploadedBy: req.user._id,
      isDeleted: false,
    }).populate('uploadedBy', 'username email');

    res.status(200).json({
      success: true,
      count: files.length,
      files,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all files (admin only)
// @route   GET /api/files/all
const getAllFiles = async (req, res, next) => {
  try {
    const files = await File.find({ isDeleted: false })
      .populate('uploadedBy', 'username email');

    res.status(200).json({
      success: true,
      count: files.length,
      files,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download file (get signed S3 URL)
// @route   GET /api/files/:id/download
const downloadFile = async (req, res, next) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file || file.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'File not found.',
      });
    }

    // Check ownership or shared access
    const isOwner = file.uploadedBy.toString() === req.user._id.toString();
    const isShared = file.sharedWith.some(
      (s) => s.user.toString() === req.user._id.toString()
    );
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isShared && !isAdmin) {
      await auditLogger({
        action: 'FILE_ACCESS_DENIED',
        performedBy: req.user._id,
        targetFile: file._id,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'FAILURE',
        details: `Unauthorized download attempt: ${file.originalName}`,
      });

      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to download this file.',
      });
    }

    // Verify digital signature
    const uploader = await User.findById(file.uploadedBy);
    const isValid = verifySignature(uploader.publicKey, file.checksum, file.digitalSignature);

    await auditLogger({
      action: isValid ? 'SIGNATURE_VERIFIED' : 'SIGNATURE_FAILED',
      performedBy: req.user._id,
      targetFile: file._id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: isValid ? 'SUCCESS' : 'FAILURE',
      details: `Signature ${isValid ? 'verified' : 'failed'} for: ${file.originalName}`,
    });

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'File integrity check failed. Digital signature invalid.',
      });
    }

    // Generate signed S3 URL
    const signedUrl = getSignedUrl(file.storedName);

    await auditLogger({
      action: 'FILE_DOWNLOAD',
      performedBy: req.user._id,
      targetFile: file._id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS',
      details: `File downloaded: ${file.originalName}`,
    });

    res.status(200).json({
      success: true,
      message: 'Download URL generated.',
      signedUrl,
      expiresIn: '1 hour',
      file: {
        originalName: file.originalName,
        size: file.size,
        mimeType: file.mimeType,
        checksum: file.checksum,
        signatureValid: isValid,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Share file with another user
// @route   POST /api/files/:id/share
const shareFile = async (req, res, next) => {
  try {
    const { userId, permission } = req.body;
    const file = await File.findById(req.params.id);

    if (!file || file.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'File not found.',
      });
    }

    if (file.uploadedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only the file owner or admin can share this file.',
      });
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'Target user not found.',
      });
    }

    // Check if already shared
    const alreadyShared = file.sharedWith.some(
      (s) => s.user.toString() === userId
    );

    if (alreadyShared) {
      // Update permission
      file.sharedWith = file.sharedWith.map((s) =>
        s.user.toString() === userId ? { user: userId, permission } : s
      );
    } else {
      file.sharedWith.push({ user: userId, permission: permission || 'read' });
    }

    await file.save();

    await auditLogger({
      action: 'FILE_SHARE',
      performedBy: req.user._id,
      targetFile: file._id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS',
      details: `File shared with user ${targetUser.email}: ${file.originalName}`,
    });

    res.status(200).json({
      success: true,
      message: `File shared with ${targetUser.email} successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete file
// @route   DELETE /api/files/:id
const deleteFile = async (req, res, next) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file || file.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'File not found.',
      });
    }

    if (file.uploadedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only the file owner or admin can delete this file.',
      });
    }

    // Delete from S3
    await deleteFromS3(file.storedName);

    // Soft delete in MongoDB
    file.isDeleted = true;
    await file.save();

    await auditLogger({
      action: 'FILE_DELETE',
      performedBy: req.user._id,
      targetFile: file._id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS',
      details: `File deleted: ${file.originalName}`,
    });

    res.status(200).json({
      success: true,
      message: 'File deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify file integrity
// @route   GET /api/files/:id/verify
const verifyFile = async (req, res, next) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file || file.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'File not found.',
      });
    }

    const uploader = await User.findById(file.uploadedBy);
    const isValid = verifySignature(uploader.publicKey, file.checksum, file.digitalSignature);

    await auditLogger({
      action: isValid ? 'SIGNATURE_VERIFIED' : 'SIGNATURE_FAILED',
      performedBy: req.user._id,
      targetFile: file._id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: isValid ? 'SUCCESS' : 'FAILURE',
      details: `Manual integrity check for: ${file.originalName}`,
    });

    res.status(200).json({
      success: true,
      file: file.originalName,
      integrityValid: isValid,
      checksum: file.checksum,
      message: isValid
        ? '✅ File integrity verified. Digital signature is valid.'
        : '❌ File integrity check failed. Signature mismatch.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadFile,
  getMyFiles,
  getAllFiles,
  downloadFile,
  shareFile,
  deleteFile,
  verifyFile,
};