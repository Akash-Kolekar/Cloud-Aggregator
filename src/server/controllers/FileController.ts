import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { createError } from "../middleware/errorHandler";
import { FileService } from "../services/FileService";
import { CloudProviderFactory } from "../services/CloudProviderFactory";
import { FileSearchQuery, FileOperationType } from "../../types";

export class FileController {
	private fileService = new FileService();
	private providerFactory = new CloudProviderFactory();

	listFiles = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const {
			providerId,
			parentId,
			page = 1,
			limit = 50,
			sortBy = "name",
			sortOrder = "asc",
		} = req.query;

		const files = await this.fileService.listFiles(userId, {
			providerId: providerId as string,
			parentId: parentId as string,
			page: parseInt(page as string),
			limit: parseInt(limit as string),
			sortBy: sortBy as string,
			sortOrder: sortOrder as "asc" | "desc",
		});

		res.json({
			success: true,
			data: files.data,
			pagination: files.pagination,
		});
	};

	searchFiles = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const searchQuery: FileSearchQuery = {
			query: req.query.q as string,
			providerIds: req.query.providers
				? (req.query.providers as string).split(",")
				: undefined,
			fileTypes: req.query.types
				? (req.query.types as string).split(",")
				: undefined,
			sizeMin: req.query.sizeMin
				? parseInt(req.query.sizeMin as string)
				: undefined,
			sizeMax: req.query.sizeMax
				? parseInt(req.query.sizeMax as string)
				: undefined,
			dateFrom: req.query.dateFrom
				? new Date(req.query.dateFrom as string)
				: undefined,
			dateTo: req.query.dateTo
				? new Date(req.query.dateTo as string)
				: undefined,
			page: req.query.page ? parseInt(req.query.page as string) : 1,
			limit: req.query.limit ? parseInt(req.query.limit as string) : 50,
		};

		if (!searchQuery.query) {
			throw createError("Search query is required", 400);
		}

		const results = await this.fileService.searchFiles(userId, searchQuery);

		res.json({
			success: true,
			data: results.data,
			pagination: results.pagination,
		});
	};

	getFile = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const fileId = req.params.id;

		const file = await this.fileService.getFile(userId, fileId);
		if (!file) {
			throw createError("File not found", 404);
		}

		res.json({
			success: true,
			data: file,
		});
	};

	uploadFile = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const { providerId, parentFolderId, fileName } = req.body;
		const file = req.file;

		if (!file) {
			throw createError("No file provided", 400);
		}

		if (!providerId) {
			throw createError("Provider ID is required", 400);
		}

		const uploadResult = await this.fileService.uploadFile(userId, {
			file,
			providerId,
			parentFolderId,
			fileName: fileName || file.originalname,
		});

		res.status(201).json({
			success: true,
			data: uploadResult,
			message: "File uploaded successfully",
		});
	};

	downloadFile = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const fileId = req.params.id;

		const downloadInfo = await this.fileService.getDownloadUrl(userId, fileId);

		res.json({
			success: true,
			data: downloadInfo,
		});
	};

	deleteFile = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const fileId = req.params.id;

		await this.fileService.deleteFile(userId, fileId);

		res.json({
			success: true,
			message: "File deleted successfully",
		});
	};

	moveFile = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const fileId = req.params.id;
		const { targetProviderId, targetFolderId } = req.body;

		if (!targetProviderId) {
			throw createError("Target provider ID is required", 400);
		}

		const result = await this.fileService.moveFile(userId, fileId, {
			targetProviderId,
			targetFolderId,
		});

		res.json({
			success: true,
			data: result,
			message: "File moved successfully",
		});
	};

	copyFile = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const fileId = req.params.id;
		const { targetProviderId, targetFolderId, newName } = req.body;

		if (!targetProviderId) {
			throw createError("Target provider ID is required", 400);
		}

		const result = await this.fileService.copyFile(userId, fileId, {
			targetProviderId,
			targetFolderId,
			newName,
		});

		res.json({
			success: true,
			data: result,
			message: "File copied successfully",
		});
	};

	renameFile = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const fileId = req.params.id;
		const { newName } = req.body;

		if (!newName) {
			throw createError("New name is required", 400);
		}

		const result = await this.fileService.renameFile(userId, fileId, newName);

		res.json({
			success: true,
			data: result,
			message: "File renamed successfully",
		});
	};

	createFolder = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const { name, providerId, parentFolderId } = req.body;

		if (!name || !providerId) {
			throw createError("Folder name and provider ID are required", 400);
		}

		const folder = await this.fileService.createFolder(userId, {
			name,
			providerId,
			parentFolderId,
		});

		res.status(201).json({
			success: true,
			data: folder,
			message: "Folder created successfully",
		});
	};

	getFolderContents = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const folderId = req.params.id;
		const { page = 1, limit = 50 } = req.query;

		const contents = await this.fileService.getFolderContents(
			userId,
			folderId,
			{
				page: parseInt(page as string),
				limit: parseInt(limit as string),
			}
		);

		res.json({
			success: true,
			data: contents.data,
			pagination: contents.pagination,
		});
	};

	batchDelete = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const { fileIds } = req.body;

		if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
			throw createError("File IDs array is required", 400);
		}

		const results = await this.fileService.batchDelete(userId, fileIds);

		res.json({
			success: true,
			data: results,
			message: `${results.successful.length} files deleted successfully`,
		});
	};

	batchMove = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const { fileIds, targetProviderId, targetFolderId } = req.body;

		if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
			throw createError("File IDs array is required", 400);
		}

		if (!targetProviderId) {
			throw createError("Target provider ID is required", 400);
		}

		const results = await this.fileService.batchMove(userId, fileIds, {
			targetProviderId,
			targetFolderId,
		});

		res.json({
			success: true,
			data: results,
			message: `${results.successful.length} files moved successfully`,
		});
	};
}
