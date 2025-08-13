import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { authenticateToken } from "../middleware/auth";
import { AuthController } from "../controllers/AuthController";

const router = Router();
const authController = new AuthController();

// User authentication routes
router.post("/register", asyncHandler(authController.register));
router.post("/login", asyncHandler(authController.login));
router.post("/logout", authenticateToken, asyncHandler(authController.logout));
router.get(
	"/me",
	authenticateToken,
	asyncHandler(authController.getCurrentUser)
);

// Cloud provider OAuth routes
router.get(
	"/google/connect",
	authenticateToken,
	asyncHandler(authController.connectGoogleDrive)
);
router.get(
	"/google/callback",
	asyncHandler(authController.handleGoogleCallback)
);

// Demo callback route for development without real OAuth credentials
router.get(
	"/google/demo-callback",
	asyncHandler(authController.handleGoogleDemoCallback)
);

router.get(
	"/dropbox/connect",
	authenticateToken,
	asyncHandler(authController.connectDropbox)
);
router.get(
	"/dropbox/callback",
	asyncHandler(authController.handleDropboxCallback)
);

router.get(
	"/onedrive/connect",
	authenticateToken,
	asyncHandler(authController.connectOneDrive)
);
router.get(
	"/onedrive/callback",
	asyncHandler(authController.handleOneDriveCallback)
);

// Token refresh
router.post("/refresh", asyncHandler(authController.refreshToken));

export { router as authRoutes };
