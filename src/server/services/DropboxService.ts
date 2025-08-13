import { Dropbox } from "dropbox";
import { CloudProviderType, CloudFile } from "../../types";

export class DropboxService {
	private clientId: string;
	private clientSecret: string;
	private redirectUri: string;

	constructor() {
		this.clientId = process.env.DROPBOX_CLIENT_ID!;
		this.clientSecret = process.env.DROPBOX_CLIENT_SECRET!;
		this.redirectUri = process.env.DROPBOX_REDIRECT_URI!;
	}

	getAuthUrl(userId: string): string {
		// Mock implementation - in a real app you would use the actual Dropbox OAuth URL
		const params = new URLSearchParams({
			client_id: this.clientId,
			response_type: "code",
			redirect_uri: this.redirectUri,
			state: userId,
		});

		return `https://www.dropbox.com/oauth2/authorize?${params.toString()}`;
	}

	async handleCallback(code: string, userId: string): Promise<any> {
		try {
			// Mock implementation for now - in a real app you would exchange the code for tokens
			const accountData = {
				userId,
				providerId: this.generateProviderId(),
				providerType: CloudProviderType.DROPBOX,
				accountEmail: "user@example.com",
				accountName: "Mock User",
				accessToken: "mock_access_token_" + code,
				totalStorage: 2147483648, // 2GB
				usedStorage: 536870912, // 512MB
				isConnected: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			};

			console.log("Dropbox account connected (mock):", accountData);
			return accountData;
		} catch (error) {
			console.error("Error handling Dropbox callback:", error);
			throw error;
		}
	}

	async listFiles(
		accessToken: string,
		path: string = ""
	): Promise<CloudFile[]> {
		const dbx = new Dropbox({
			accessToken,
			fetch: fetch,
		});

		const response = await dbx.filesListFolder({
			path: path || "",
			recursive: false,
			include_media_info: true,
			include_deleted: false,
		});

		return response.result.entries.map((entry) => ({
			id: this.generateFileId(),
			name: entry.name,
			path: entry.path_lower || entry.name,
			size: (entry as any).size || 0,
			mimeType: this.getMimeTypeFromExtension(entry.name),
			isFolder: entry[".tag"] === "folder",
			providerId: this.generateProviderId(),
			providerType: CloudProviderType.DROPBOX,
			providerFileId: (entry as any).id || entry.path_lower || entry.name,
			createdAt: new Date((entry as any).client_modified || Date.now()),
			modifiedAt: new Date((entry as any).server_modified || Date.now()),
			lastSyncAt: new Date(),
		}));
	}

	async uploadFile(
		accessToken: string,
		fileBuffer: Buffer,
		fileName: string,
		path: string = ""
	): Promise<CloudFile> {
		const dbx = new Dropbox({
			accessToken,
			fetch: fetch,
		});

		const fullPath = path ? `${path}/${fileName}` : `/${fileName}`;

		const response = await dbx.filesUpload({
			path: fullPath,
			contents: fileBuffer,
			mode: { ".tag": "add" },
			autorename: true,
		});

		return {
			id: this.generateFileId(),
			name: response.result.name,
			path: response.result.path_lower || response.result.name,
			size: response.result.size,
			mimeType: this.getMimeTypeFromExtension(response.result.name),
			isFolder: false,
			providerId: this.generateProviderId(),
			providerType: CloudProviderType.DROPBOX,
			providerFileId: response.result.id,
			createdAt: new Date(response.result.client_modified),
			modifiedAt: new Date(response.result.server_modified),
			lastSyncAt: new Date(),
		};
	}

	async deleteFile(accessToken: string, path: string): Promise<void> {
		const dbx = new Dropbox({
			accessToken,
			fetch: fetch,
		});

		await dbx.filesDeleteV2({ path });
	}

	async createFolder(
		accessToken: string,
		folderName: string,
		path: string = ""
	): Promise<CloudFile> {
		const dbx = new Dropbox({
			accessToken,
			fetch: fetch,
		});

		const fullPath = path ? `${path}/${folderName}` : `/${folderName}`;

		const response = await dbx.filesCreateFolderV2({
			path: fullPath,
			autorename: true,
		});

		return {
			id: this.generateFileId(),
			name: response.result.metadata.name,
			path:
				response.result.metadata.path_lower || response.result.metadata.name,
			size: 0,
			mimeType: "application/vnd.dropbox.folder",
			isFolder: true,
			providerId: this.generateProviderId(),
			providerType: CloudProviderType.DROPBOX,
			providerFileId: response.result.metadata.id,
			createdAt: new Date(),
			modifiedAt: new Date(),
			lastSyncAt: new Date(),
		};
	}

	async getDownloadUrl(accessToken: string, path: string): Promise<string> {
		const dbx = new Dropbox({
			accessToken,
			fetch: fetch,
		});

		const response = await dbx.filesGetTemporaryLink({ path });
		return response.result.link;
	}

	private getMimeTypeFromExtension(fileName: string): string {
		const extension = fileName.split(".").pop()?.toLowerCase();

		const mimeTypes: { [key: string]: string } = {
			txt: "text/plain",
			pdf: "application/pdf",
			doc: "application/msword",
			docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
			xls: "application/vnd.ms-excel",
			xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			ppt: "application/vnd.ms-powerpoint",
			pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
			jpg: "image/jpeg",
			jpeg: "image/jpeg",
			png: "image/png",
			gif: "image/gif",
			mp4: "video/mp4",
			mp3: "audio/mpeg",
			zip: "application/zip",
			rar: "application/x-rar-compressed",
		};

		return mimeTypes[extension || ""] || "application/octet-stream";
	}

	private generateProviderId(): string {
		return "dbx_" + Math.random().toString(36).substr(2, 9);
	}

	private generateFileId(): string {
		return "file_" + Math.random().toString(36).substr(2, 9);
	}
}
