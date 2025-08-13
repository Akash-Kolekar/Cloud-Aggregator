import { Router } from 'express';
import multer from 'multer';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticateToken } from '../middleware/auth';
import { FileController } from '../controllers/FileController';

const router = Router();
const fileController = new FileController();

// Configure multer for file uploads
const upload = multer({
  dest: process.env.UPLOAD_TEMP_DIR || './temp/uploads',
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '104857600') // 100MB default
  },
  fileFilter: (req, file, cb) => {
    // Add file type restrictions if needed
    cb(null, true);
  }
});

// All file routes require authentication
router.use(authenticateToken);

// File listing and search
router.get('/', asyncHandler(fileController.listFiles));
router.get('/search', asyncHandler(fileController.searchFiles));
router.get('/:id', asyncHandler(fileController.getFile));

// File operations
router.post('/upload', upload.single('file'), asyncHandler(fileController.uploadFile));
router.get('/:id/download', asyncHandler(fileController.downloadFile));
router.delete('/:id', asyncHandler(fileController.deleteFile));

// File management
router.post('/:id/move', asyncHandler(fileController.moveFile));
router.post('/:id/copy', asyncHandler(fileController.copyFile));
router.put('/:id/rename', asyncHandler(fileController.renameFile));

// Folder operations
router.post('/folders', asyncHandler(fileController.createFolder));
router.get('/folders/:id/contents', asyncHandler(fileController.getFolderContents));

// Batch operations
router.post('/batch/delete', asyncHandler(fileController.batchDelete));
router.post('/batch/move', asyncHandler(fileController.batchMove));

export { router as fileRoutes };
