// Common types for the cloud aggregator platform

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CloudProvider {
  id: string;
  name: string;
  type: CloudProviderType;
  icon: string;
  isActive: boolean;
}

export enum CloudProviderType {
  GOOGLE_DRIVE = 'google_drive',
  DROPBOX = 'dropbox',
  ONEDRIVE = 'onedrive',
  ICLOUD = 'icloud',
  BOX = 'box',
  PCLOUD = 'pcloud',
  MEGA = 'mega'
}

export interface CloudAccount {
  id: string;
  userId: string;
  providerId: string;
  providerType: CloudProviderType;
  accountEmail: string;
  accountName: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  totalStorage: number;
  usedStorage: number;
  isConnected: boolean;
  lastSyncAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CloudFile {
  id: string;
  name: string;
  path: string;
  size: number;
  mimeType: string;
  isFolder: boolean;
  parentId?: string;
  providerId: string;
  providerType: CloudProviderType;
  providerFileId: string;
  downloadUrl?: string;
  thumbnailUrl?: string;
  createdAt: Date;
  modifiedAt: Date;
  lastSyncAt: Date;
}

export interface FileOperation {
  id: string;
  userId: string;
  type: FileOperationType;
  sourceFileId?: string;
  targetFileId?: string;
  sourceProviderId: string;
  targetProviderId?: string;
  status: OperationStatus;
  progress: number;
  error?: string;
  createdAt: Date;
  completedAt?: Date;
}

export enum FileOperationType {
  UPLOAD = 'upload',
  DOWNLOAD = 'download',
  DELETE = 'delete',
  MOVE = 'move',
  COPY = 'copy',
  RENAME = 'rename',
  CREATE_FOLDER = 'create_folder'
}

export enum OperationStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface CloudProviderConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes: string[];
}

export interface FileUploadRequest {
  file: Express.Multer.File;
  providerId: string;
  parentFolderId?: string;
  fileName?: string;
}

export interface FileSearchQuery {
  query: string;
  providerIds?: string[];
  fileTypes?: string[];
  sizeMin?: number;
  sizeMax?: number;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
}

export interface StorageStats {
  totalStorage: number;
  usedStorage: number;
  availableStorage: number;
  fileCount: number;
  folderCount: number;
  providerBreakdown: {
    providerId: string;
    providerType: CloudProviderType;
    usedStorage: number;
    totalStorage: number;
    fileCount: number;
  }[];
}
