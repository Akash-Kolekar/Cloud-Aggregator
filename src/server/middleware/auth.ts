import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { createError } from "./errorHandler";

export interface AuthenticatedRequest extends Request {
	user?: {
		id: string;
		email: string;
		name: string;
	};
}

export const authenticateToken = (
	req: AuthenticatedRequest,
	_res: Response,
	next: NextFunction
) => {
	const authHeader = req.headers.authorization;
	const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

	if (!token) {
		return next(createError("Access token required", 401));
	}

	try {
		const jwtSecret = process.env.JWT_SECRET;
		if (!jwtSecret) {
			throw new Error("JWT_SECRET not configured");
		}

		const decoded = jwt.verify(token, jwtSecret) as any;
		req.user = {
			id: decoded.id,
			email: decoded.email,
			name: decoded.name,
		};

		next();
	} catch (error) {
		if (error instanceof jwt.TokenExpiredError) {
			return next(createError("Token expired", 401));
		} else if (error instanceof jwt.JsonWebTokenError) {
			return next(createError("Invalid token", 401));
		} else {
			return next(createError("Token verification failed", 401));
		}
	}
};

export const optionalAuth = (
	req: AuthenticatedRequest,
	_res: Response,
	next: NextFunction
) => {
	const authHeader = req.headers.authorization;
	const token = authHeader && authHeader.split(" ")[1];

	if (!token) {
		return next(); // Continue without authentication
	}

	try {
		const jwtSecret = process.env.JWT_SECRET;
		if (!jwtSecret) {
			return next();
		}

		const decoded = jwt.verify(token, jwtSecret) as any;
		req.user = {
			id: decoded.id,
			email: decoded.email,
			name: decoded.name,
		};
	} catch (error) {
		// Ignore token errors for optional auth
	}

	next();
};

export const generateToken = (payload: {
	id: string;
	email: string;
	name: string;
}): string => {
	const jwtSecret = process.env.JWT_SECRET;
	if (!jwtSecret) {
		throw new Error("JWT_SECRET not configured");
	}

	return jwt.sign(payload, jwtSecret, {
		expiresIn: process.env.JWT_EXPIRES_IN || "7d",
	} as jwt.SignOptions);
};
