import { google } from "googleapis";
import { CloudProviderType, CloudFile } from "../../types";

export class GoogleDriveService {
	private oauth2Client;
	private drive;

	constructor() {
		this.oauth2Client = new google.auth.OAuth2(
			process.env.GOOGLE_CLIENT_ID,
			process.env.GOOGLE_CLIENT_SECRET,
			process.env.GOOGLE_REDIRECT_URI
		);

		this.drive = google.drive({ version: "v3", auth: this.oauth2Client });
	}

	getAuthUrl(userId: string): string {
		// Check if we have real OAuth credentials
		const hasRealCredentials =
			process.env.GOOGLE_CLIENT_ID &&
			process.env.GOOGLE_CLIENT_ID !==
				"your-google-client-id.apps.googleusercontent.com" &&
			process.env.GOOGLE_CLIENT_SECRET &&
			process.env.GOOGLE_CLIENT_SECRET !== "your-google-client-secret";

		if (!hasRealCredentials) {
			// Return a mock OAuth URL for demo purposes
			const mockParams = new URLSearchParams({
				client_id: "demo-client-id",
				redirect_uri:
					process.env.GOOGLE_REDIRECT_URI ||
					"http://localhost:3001/api/auth/google/callback",
				response_type: "code",
				scope:
					"https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile",
				access_type: "offline",
				state: userId,
				prompt: "consent",
			});

			// Return a demo URL that will redirect back to our callback with a mock code
			return `http://localhost:3001/api/auth/google/demo-callback?${mockParams.toString()}`;
		}

		const scopes = [
			"https://www.googleapis.com/auth/drive",
			"https://www.googleapis.com/auth/userinfo.email",
			"https://www.googleapis.com/auth/userinfo.profile",
		];

		return this.oauth2Client.generateAuthUrl({
			access_type: "offline",
			scope: scopes,
			state: userId, // Pass user ID as state to identify user in callback
			prompt: "consent",
		});
	}

	async handleCallback(code: string, userId: string): Promise<any> {
		try {
			// For now, return mock data since we don't have real OAuth credentials
			// In production, you would:
			// 1. Exchange code for tokens: const { tokens } = await this.oauth2Client.getToken(code);
			// 2. Get user info from Google API
			// 3. Store tokens securely in database

			const accountData = {
				userId,
				providerId: this.generateProviderId(),
				providerType: CloudProviderType.GOOGLE_DRIVE,
				accountEmail: "user@gmail.com",
				accountName: "Google Drive User",
				accessToken: "mock_google_token_" + code,
				refreshToken: "mock_refresh_token",
				expiresAt: new Date(Date.now() + 3600000), // 1 hour from now
				totalStorage: 16106127360, // 15 GB
				usedStorage: 5368709120, // 5 GB
				isConnected: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			};

			console.log("Google Drive account connected (mock):", accountData);
			return accountData;
		} catch (error) {
			console.error("Error handling Google Drive callback:", error);
			throw error;
		}
	}

	async listFiles(
		accessToken: string,
		parentId?: string
	): Promise<CloudFile[]> {
		this.oauth2Client.setCredentials({ access_token: accessToken });

		const query = parentId ? `'${parentId}' in parents` : "'root' in parents";

		const response = await this.drive.files.list({
			q: `${query} and trashed=false`,
			fields:
				"files(id,name,size,mimeType,parents,createdTime,modifiedTime,thumbnailLink,webViewLink)",
			pageSize: 100,
		});

		return (
			response.data.files?.map((file) => ({
				id: this.generateFileId(),
				name: file.name || "Untitled",
				path: file.name || "Untitled",
				size: parseInt(file.size || "0"),
				mimeType: file.mimeType || "application/octet-stream",
				isFolder: file.mimeType === "application/vnd.google-apps.folder",
				parentId: file.parents?.[0] || undefined,
				providerId: this.generateProviderId(),
				providerType: CloudProviderType.GOOGLE_DRIVE,
				providerFileId: file.id!,
				downloadUrl: file.webViewLink || undefined,
				thumbnailUrl: file.thumbnailLink || undefined,
				createdAt: new Date(file.createdTime || Date.now()),
				modifiedAt: new Date(file.modifiedTime || Date.now()),
				lastSyncAt: new Date(),
			})) || []
		);
	}

	async uploadFile(
		accessToken: string,
		fileBuffer: Buffer,
		fileName: string,
		parentId?: string
	): Promise<CloudFile> {
		this.oauth2Client.setCredentials({ access_token: accessToken });

		const fileMetadata: any = {
			name: fileName,
		};

		if (parentId) {
			fileMetadata.parents = [parentId];
		}

		const media = {
			mimeType: "application/octet-stream",
			body: fileBuffer,
		};

		const response = await this.drive.files.create({
			requestBody: fileMetadata,
			media: media,
			fields: "id,name,size,mimeType,parents,createdTime,modifiedTime",
		});

		const file = response.data;
		return {
			id: this.generateFileId(),
			name: file.name || fileName,
			path: file.name || fileName,
			size: parseInt(file.size || "0"),
			mimeType: file.mimeType || "application/octet-stream",
			isFolder: false,
			parentId: file.parents?.[0],
			providerId: this.generateProviderId(),
			providerType: CloudProviderType.GOOGLE_DRIVE,
			providerFileId: file.id!,
			createdAt: new Date(file.createdTime || Date.now()),
			modifiedAt: new Date(file.modifiedTime || Date.now()),
			lastSyncAt: new Date(),
		};
	}

	async deleteFile(accessToken: string, fileId: string): Promise<void> {
		this.oauth2Client.setCredentials({ access_token: accessToken });
		await this.drive.files.delete({ fileId });
	}

	async createFolder(
		accessToken: string,
		folderName: string,
		parentId?: string
	): Promise<CloudFile> {
		this.oauth2Client.setCredentials({ access_token: accessToken });

		const fileMetadata: any = {
			name: folderName,
			mimeType: "application/vnd.google-apps.folder",
		};

		if (parentId) {
			fileMetadata.parents = [parentId];
		}

		const response = await this.drive.files.create({
			requestBody: fileMetadata,
			fields: "id,name,createdTime,modifiedTime",
		});

		const folder = response.data;
		return {
			id: this.generateFileId(),
			name: folder.name || folderName,
			path: folder.name || folderName,
			size: 0,
			mimeType: "application/vnd.google-apps.folder",
			isFolder: true,
			providerId: this.generateProviderId(),
			providerType: CloudProviderType.GOOGLE_DRIVE,
			providerFileId: folder.id!,
			createdAt: new Date(folder.createdTime || Date.now()),
			modifiedAt: new Date(folder.modifiedTime || Date.now()),
			lastSyncAt: new Date(),
		};
	}

	async getDownloadUrl(accessToken: string, fileId: string): Promise<string> {
		this.oauth2Client.setCredentials({ access_token: accessToken });

		const response = await this.drive.files.get({
			fileId,
			fields: "webContentLink,webViewLink",
		});

		return response.data.webContentLink || response.data.webViewLink || "";
	}

	private generateProviderId(): string {
		return "gd_" + Math.random().toString(36).substr(2, 9);
	}

	private generateFileId(): string {
		return "file_" + Math.random().toString(36).substr(2, 9);
	}
}
