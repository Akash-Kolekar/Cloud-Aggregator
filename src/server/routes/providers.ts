import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticateToken } from '../middleware/auth';
import { ProviderController } from '../controllers/ProviderController';

const router = Router();
const providerController = new ProviderController();

// All provider routes require authentication
router.use(authenticateToken);

// Provider management
router.get('/', asyncHandler(providerController.getAvailableProviders));
router.get('/connected', asyncHandler(providerController.getConnectedAccounts));
router.delete('/:id/disconnect', asyncHandler(providerController.disconnectAccount));

// Provider status and sync
router.get('/:id/status', asyncHandler(providerController.getProviderStatus));
router.post('/:id/sync', asyncHandler(providerController.syncProvider));
router.get('/:id/storage-info', asyncHandler(providerController.getStorageInfo));

export { router as providerRoutes };
