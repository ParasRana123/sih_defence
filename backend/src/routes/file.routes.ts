import express, { Router } from 'express';
import multer from 'multer';
import { auth } from '../middlewares/auth.middleware.js';
import {
  uploadFile,
  downloadFile,
  verifyFile,
  getFileMetadata,
  listFiles,
  deleteFile
} from '../controllers/file.controller.js';

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req: any, file: any, cb: any) => {
    cb(null, true);
  }
});

const router = express.Router();

// All routes require authentication
router.use(auth);

// File upload route
router.post('/upload', upload.single('file'), uploadFile);

// File download route
router.get('/download/:fileId', downloadFile);

// File verification route
router.get('/verify/:fileId', verifyFile);

// Get file metadata
router.get('/metadata/:fileId', getFileMetadata);

// List user's files
router.get('/list', listFiles);

// Delete file
router.delete('/delete/:fileId', deleteFile);

export default router;
