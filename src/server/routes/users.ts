import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticateToken } from '../middleware/auth';
import { UserController } from '../controllers/UserController';

const router = Router();
const userController = new UserController();

// All user routes require authentication
router.use(authenticateToken);

// User profile management
router.get('/profile', asyncHandler(userController.getProfile));
router.put('/profile', asyncHandler(userController.updateProfile));
router.delete('/profile', asyncHandler(userController.deleteAccount));

// User statistics and analytics
router.get('/storage-stats', asyncHandler(userController.getStorageStats));
router.get('/activity', asyncHandler(userController.getActivity));
router.get('/file-analytics', asyncHandler(userController.getFileAnalytics));

// User preferences
router.get('/preferences', asyncHandler(userController.getPreferences));
router.put('/preferences', asyncHandler(userController.updatePreferences));

export { router as userRoutes };
