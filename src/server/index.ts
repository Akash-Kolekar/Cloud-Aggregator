import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import { errorHandler } from "./middleware/errorHandler";
import { authRoutes } from "./routes/auth";
import { fileRoutes } from "./routes/files";
import { providerRoutes } from "./routes/providers";
import { userRoutes } from "./routes/users";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(
	cors({
		origin: process.env.CORS_ORIGIN || "http://localhost:3000",
		credentials: true,
	})
);

// Rate limiting
const limiter = rateLimit({
	windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000"), // 15 minutes
	max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || "100"), // limit each IP to 100 requests per windowMs
	message: "Too many requests from this IP, please try again later.",
});
app.use("/api/", limiter);

// General middleware
app.use(compression());
app.use(morgan("combined"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Health check endpoint
app.get("/health", (_req, res) => {
	res.json({
		status: "OK",
		timestamp: new Date().toISOString(),
		uptime: process.uptime(),
		environment: process.env.NODE_ENV || "development",
	});
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/users", userRoutes);

// API documentation endpoint
app.get("/api/docs", (_req, res) => {
	res.json({
		title: "Cloud Storage Aggregator API",
		version: "1.0.0",
		description:
			"Unified API for managing files across multiple cloud storage providers",
		endpoints: {
			auth: {
				"POST /api/auth/register": "Register a new user",
				"POST /api/auth/login": "Login user",
				"POST /api/auth/logout": "Logout user",
				"GET /api/auth/me": "Get current user info",
				"GET /api/auth/:provider/connect": "Connect cloud provider",
				"GET /api/auth/:provider/callback": "OAuth callback for cloud provider",
			},
			files: {
				"GET /api/files": "List files from all connected providers",
				"GET /api/files/:id": "Get file details",
				"POST /api/files/upload": "Upload file to specified provider",
				"DELETE /api/files/:id": "Delete file",
				"POST /api/files/:id/move": "Move file between providers",
				"POST /api/files/:id/copy": "Copy file between providers",
				"GET /api/files/search": "Search files across all providers",
			},
			providers: {
				"GET /api/providers": "List available cloud providers",
				"GET /api/providers/connected": "List connected cloud accounts",
				"DELETE /api/providers/:id/disconnect": "Disconnect cloud account",
			},
			users: {
				"GET /api/users/profile": "Get user profile",
				"PUT /api/users/profile": "Update user profile",
				"GET /api/users/storage-stats": "Get storage statistics",
			},
		},
	});
});

// 404 handler
app.use("*", (req, res) => {
	res.status(404).json({
		success: false,
		error: "Endpoint not found",
		message: `Cannot ${req.method} ${req.originalUrl}`,
	});
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
	console.log(`🚀 Cloud Storage Aggregator API server running on port ${PORT}`);
	console.log(
		`📚 API Documentation available at http://localhost:${PORT}/api/docs`
	);
	console.log(`🏥 Health check available at http://localhost:${PORT}/health`);
	console.log(
		`🌍 Environment: ${process.env.NODE_ENV || "development"} - Updated`
	);
});

export default app;
