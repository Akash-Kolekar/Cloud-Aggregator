import { CloudProviderType } from '../../types';
import { GoogleDriveService } from './GoogleDriveService';
import { DropboxService } from './DropboxService';
import { OneDriveService } from './OneDriveService';

interface CloudProviderService {
  type: CloudProviderType;
  getAuthUrl(userId: string): string;
  handleCallback(code: string, userId: string): Promise<any>;
  listFiles(accessToken: string, parentId?: string): Promise<any[]>;
  uploadFile(accessToken: string, fileBuffer: Buffer, fileName: string, parentId?: string): Promise<any>;
  deleteFile(accessToken: string, fileId: string): Promise<void>;
  createFolder(accessToken: string, folderName: string, parentId?: string): Promise<any>;
  getDownloadUrl(accessToken: string, fileId: string): Promise<string>;
}

export class CloudProviderFactory {
  private providers: Map<string, CloudProviderService> = new Map();

  constructor() {
    this.initializeProviders();
  }

  private initializeProviders() {
    // Initialize Google Drive service
    const googleDriveService = new GoogleDriveService();
    this.providers.set('google_drive', {
      type: CloudProviderType.GOOGLE_DRIVE,
      getAuthUrl: (userId: string) => googleDriveService.getAuthUrl(userId),
      handleCallback: (code: string, userId: string) => googleDriveService.handleCallback(code, userId),
      listFiles: (accessToken: string, parentId?: string) => googleDriveService.listFiles(accessToken, parentId),
      uploadFile: (accessToken: string, fileBuffer: Buffer, fileName: string, parentId?: string) => 
        googleDriveService.uploadFile(accessToken, fileBuffer, fileName, parentId),
      deleteFile: (accessToken: string, fileId: string) => googleDriveService.deleteFile(accessToken, fileId),
      createFolder: (accessToken: string, folderName: string, parentId?: string) => 
        googleDriveService.createFolder(accessToken, folderName, parentId),
      getDownloadUrl: (accessToken: string, fileId: string) => googleDriveService.getDownloadUrl(accessToken, fileId)
    });

    // Initialize Dropbox service
    const dropboxService = new DropboxService();
    this.providers.set('dropbox', {
      type: CloudProviderType.DROPBOX,
      getAuthUrl: (userId: string) => dropboxService.getAuthUrl(userId),
      handleCallback: (code: string, userId: string) => dropboxService.handleCallback(code, userId),
      listFiles: (accessToken: string, path?: string) => dropboxService.listFiles(accessToken, path),
      uploadFile: (accessToken: string, fileBuffer: Buffer, fileName: string, path?: string) => 
        dropboxService.uploadFile(accessToken, fileBuffer, fileName, path),
      deleteFile: (accessToken: string, path: string) => dropboxService.deleteFile(accessToken, path),
      createFolder: (accessToken: string, folderName: string, path?: string) => 
        dropboxService.createFolder(accessToken, folderName, path),
      getDownloadUrl: (accessToken: string, path: string) => dropboxService.getDownloadUrl(accessToken, path)
    });

    // Initialize OneDrive service
    const oneDriveService = new OneDriveService();
    this.providers.set('onedrive', {
      type: CloudProviderType.ONEDRIVE,
      getAuthUrl: (userId: string) => oneDriveService.getAuthUrl(userId),
      handleCallback: (code: string, userId: string) => oneDriveService.handleCallback(code, userId),
      listFiles: (accessToken: string, folderId?: string) => oneDriveService.listFiles(accessToken, folderId),
      uploadFile: (accessToken: string, fileBuffer: Buffer, fileName: string, parentId?: string) => 
        oneDriveService.uploadFile(accessToken, fileBuffer, fileName, parentId),
      deleteFile: (accessToken: string, fileId: string) => oneDriveService.deleteFile(accessToken, fileId),
      createFolder: (accessToken: string, folderName: string, parentId?: string) => 
        oneDriveService.createFolder(accessToken, folderName, parentId),
      getDownloadUrl: (accessToken: string, fileId: string) => oneDriveService.getDownloadUrl(accessToken, fileId)
    });
  }

  getProvider(providerId: string): CloudProviderService | null {
    return this.providers.get(providerId) || null;
  }

  getAllProviders(): CloudProviderService[] {
    return Array.from(this.providers.values());
  }

  getProviderTypes(): CloudProviderType[] {
    return Array.from(this.providers.values()).map(provider => provider.type);
  }

  isProviderSupported(providerId: string): boolean {
    return this.providers.has(providerId);
  }

  getProviderByType(type: CloudProviderType): CloudProviderService | null {
    for (const provider of this.providers.values()) {
      if (provider.type === type) {
        return provider;
      }
    }
    return null;
  }
}
