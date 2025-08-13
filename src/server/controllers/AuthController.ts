import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { generateToken, AuthenticatedRequest } from "../middleware/auth";
import { createError } from "../middleware/errorHandler";
import { GoogleDriveService } from "../services/GoogleDriveService";
import { DropboxService } from "../services/DropboxService";
import { OneDriveService } from "../services/OneDriveService";
import { UserService } from "../services/UserService";
import { AccountService } from "../services/AccountService";

export class AuthController {
	private userService = new UserService();
	private accountService = new AccountService();
	private googleDriveService = new GoogleDriveService();
	private dropboxService = new DropboxService();
	private oneDriveService = new OneDriveService();

	register = async (req: Request, res: Response) => {
		const { email, password, name } = req.body;

		if (!email || !password || !name) {
			throw createError("Email, password, and name are required", 400);
		}

		// Check if user already exists
		const existingUser = await this.userService.findByEmail(email);
		if (existingUser) {
			throw createError("User already exists with this email", 409);
		}

		// Hash password
		const saltRounds = 12;
		const hashedPassword = await bcrypt.hash(password, saltRounds);

		// Create user
		const user = await this.userService.create({
			email,
			password: hashedPassword,
			name,
		});

		// Generate token
		const token = generateToken({
			id: user.id,
			email: user.email,
			name: user.name,
		});

		res.status(201).json({
			success: true,
			data: {
				user: {
					id: user.id,
					email: user.email,
					name: user.name,
					createdAt: user.createdAt,
				},
				token,
			},
			message: "User registered successfully",
		});
	};

	login = async (req: Request, res: Response) => {
		const { email, password } = req.body;

		if (!email || !password) {
			throw createError("Email and password are required", 400);
		}

		// Find user
		const user = await this.userService.findByEmail(email);
		if (!user) {
			throw createError("Invalid credentials", 401);
		}

		// Verify password
		const isValidPassword = await bcrypt.compare(password, user.password);
		if (!isValidPassword) {
			throw createError("Invalid credentials", 401);
		}

		// Generate token
		const token = generateToken({
			id: user.id,
			email: user.email,
			name: user.name,
		});

		res.json({
			success: true,
			data: {
				user: {
					id: user.id,
					email: user.email,
					name: user.name,
					avatar: user.avatar || null,
				},
				token,
			},
			message: "Login successful",
		});
	};

	logout = async (_req: AuthenticatedRequest, res: Response) => {
		// In a more sophisticated setup, you might want to blacklist the token
		res.json({
			success: true,
			message: "Logout successful",
		});
	};

	getCurrentUser = async (req: AuthenticatedRequest, res: Response) => {
		const user = await this.userService.findById(req.user!.id);
		if (!user) {
			throw createError("User not found", 404);
		}

		res.json({
			success: true,
			data: {
				id: user.id,
				email: user.email,
				name: user.name,
				avatar: user.avatar || null,
				createdAt: user.createdAt,
			},
		});
	};

	connectGoogleDrive = async (req: AuthenticatedRequest, res: Response) => {
		const authUrl = this.googleDriveService.getAuthUrl(req.user!.id);

		res.json({
			success: true,
			data: { authUrl },
			message: "Redirect to Google Drive authorization",
		});
	};

	handleGoogleCallback = async (req: Request, res: Response) => {
		const { code, state } = req.query;

		if (!code || !state) {
			throw createError("Authorization code and state are required", 400);
		}

		try {
			const accountData = await this.googleDriveService.handleCallback(
				code as string,
				state as string
			);

			// Store the connected account
			await this.accountService.createAccount(accountData);

			// Redirect to frontend with success status
			const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
			res.redirect(`${frontendUrl}/dashboard?provider=google&status=connected`);
		} catch (error) {
			console.error("Google OAuth callback error:", error);
			const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
			res.redirect(`${frontendUrl}/dashboard?provider=google&status=error`);
		}
	};

	handleGoogleDemoCallback = async (req: Request, res: Response) => {
		const { state } = req.query;

		if (!state) {
			throw createError("State parameter is required", 400);
		}

		try {
			// Generate a mock authorization code for demo
			const mockCode = `demo_code_${Date.now()}`;

			const accountData = await this.googleDriveService.handleCallback(
				mockCode,
				state as string
			);

			// Store the connected account
			await this.accountService.createAccount(accountData);

			// Redirect to frontend with success status
			const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
			res.redirect(`${frontendUrl}/dashboard?provider=google&status=connected`);
		} catch (error) {
			console.error("Google Demo OAuth callback error:", error);
			const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
			res.redirect(`${frontendUrl}/dashboard?provider=google&status=error`);
		}
	};

	connectDropbox = async (req: AuthenticatedRequest, res: Response) => {
		const authUrl = this.dropboxService.getAuthUrl(req.user!.id);

		res.json({
			success: true,
			data: { authUrl },
			message: "Redirect to Dropbox authorization",
		});
	};

	handleDropboxCallback = async (req: Request, res: Response) => {
		const { code, state } = req.query;

		if (!code || !state) {
			throw createError("Authorization code and state are required", 400);
		}

		await this.dropboxService.handleCallback(code as string, state as string);

		const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
		res.redirect(`${frontendUrl}/dashboard?provider=dropbox&status=connected`);
	};

	connectOneDrive = async (req: AuthenticatedRequest, res: Response) => {
		const authUrl = this.oneDriveService.getAuthUrl(req.user!.id);

		res.json({
			success: true,
			data: { authUrl },
			message: "Redirect to OneDrive authorization",
		});
	};

	handleOneDriveCallback = async (req: Request, res: Response) => {
		const { code, state } = req.query;

		if (!code || !state) {
			throw createError("Authorization code and state are required", 400);
		}

		await this.oneDriveService.handleCallback(code as string, state as string);

		const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
		res.redirect(`${frontendUrl}/dashboard?provider=onedrive&status=connected`);
	};

	refreshToken = async (req: Request, res: Response) => {
		const { refreshToken } = req.body;

		if (!refreshToken) {
			throw createError("Refresh token is required", 400);
		}

		// Implement token refresh logic
		// This would typically involve verifying the refresh token and issuing a new access token

		res.json({
			success: true,
			message: "Token refresh not yet implemented",
		});
	};
}
