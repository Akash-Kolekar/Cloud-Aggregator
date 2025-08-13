import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { createError } from "../middleware/errorHandler";
import { CloudProviderType } from "../../types";
import { AccountService } from "../services/AccountService";

export class ProviderController {
	private accountService = new AccountService();
	getAvailableProviders = async (req: AuthenticatedRequest, res: Response) => {
		const providers = [
			{
				id: "google_drive",
				name: "Google Drive",
				type: CloudProviderType.GOOGLE_DRIVE,
				icon: "/icons/google-drive.svg",
				isActive: true,
				description: "15 GB free storage",
				features: [
					"File sync",
					"Real-time collaboration",
					"Office suite integration",
				],
			},
			{
				id: "dropbox",
				name: "Dropbox",
				type: CloudProviderType.DROPBOX,
				icon: "/icons/dropbox.svg",
				isActive: true,
				description: "2 GB free storage",
				features: ["File sync", "Version history", "Smart sync"],
			},
			{
				id: "onedrive",
				name: "Microsoft OneDrive",
				type: CloudProviderType.ONEDRIVE,
				icon: "/icons/onedrive.svg",
				isActive: true,
				description: "5 GB free storage",
				features: ["Office integration", "File sync", "Personal vault"],
			},
			{
				id: "icloud",
				name: "iCloud Drive",
				type: CloudProviderType.ICLOUD,
				icon: "/icons/icloud.svg",
				isActive: false,
				description: "5 GB free storage (Coming soon)",
				features: ["Apple ecosystem", "File sync", "Photos backup"],
			},
			{
				id: "box",
				name: "Box",
				type: CloudProviderType.BOX,
				icon: "/icons/box.svg",
				isActive: false,
				description: "10 GB free storage (Coming soon)",
				features: [
					"Enterprise security",
					"Collaboration",
					"Workflow automation",
				],
			},
		];

		res.json({
			success: true,
			data: providers,
		});
	};

	getConnectedAccounts = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;

		try {
			const connectedAccounts = await this.accountService.getAccountsByUserId(
				userId
			);

			res.json({
				success: true,
				data: connectedAccounts,
			});
		} catch (error) {
			console.error("Error fetching connected accounts:", error);
			res.status(500).json({
				success: false,
				error: "Failed to fetch connected accounts",
			});
		}
	};

	disconnectAccount = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const accountId = req.params.id;

		// In a real application, you would:
		// 1. Verify the account belongs to the user
		// 2. Revoke the access token with the provider
		// 3. Delete the account from the database
		// 4. Optionally clean up cached file metadata

		console.log(`Disconnecting account ${accountId} for user ${userId}`);

		res.json({
			success: true,
			message: "Account disconnected successfully",
		});
	};

	getProviderStatus = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const providerId = req.params.id;

		// Mock status data
		const status = {
			providerId,
			isConnected: true,
			lastSyncAt: new Date(),
			syncStatus: "completed",
			filesCount: 1250,
			foldersCount: 45,
			totalSize: 5368709120, // 5 GB
			lastError: null,
			syncProgress: 100,
		};

		res.json({
			success: true,
			data: status,
		});
	};

	syncProvider = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const providerId = req.params.id;

		// In a real application, you would:
		// 1. Trigger a background sync job
		// 2. Update file metadata from the provider
		// 3. Handle incremental changes
		// 4. Update sync status

		console.log(`Starting sync for provider ${providerId} and user ${userId}`);

		res.json({
			success: true,
			message: "Sync started successfully",
			data: {
				syncId: "sync_" + Math.random().toString(36).substr(2, 9),
				status: "in_progress",
				startedAt: new Date(),
			},
		});
	};

	getStorageInfo = async (req: AuthenticatedRequest, res: Response) => {
		const userId = req.user!.id;
		const providerId = req.params.id;

		// Mock storage info
		const storageInfo = {
			providerId,
			totalStorage: 16106127360, // 15 GB
			usedStorage: 5368709120, // 5 GB
			availableStorage: 10737418240, // 10 GB
			usagePercentage: 33.33,
			breakdown: {
				documents: 1073741824, // 1 GB
				images: 2147483648, // 2 GB
				videos: 1610612736, // 1.5 GB
				other: 536870912, // 0.5 GB
			},
			lastUpdated: new Date(),
		};

		res.json({
			success: true,
			data: storageInfo,
		});
	};
}
