import axios from 'axios';
import { CloudProviderType, CloudFile } from '../../types';

export class OneDriveService {
  private clientId: string;
  private clientSecret: string;
  private redirectUri: string;
  private baseUrl = 'https://graph.microsoft.com/v1.0';

  constructor() {
    this.clientId = process.env.ONEDRIVE_CLIENT_ID!;
    this.clientSecret = process.env.ONEDRIVE_CLIENT_SECRET!;
    this.redirectUri = process.env.ONEDRIVE_REDIRECT_URI!;
  }

  getAuthUrl(userId: string): string {
    const scopes = 'Files.ReadWrite.All User.Read';
    const authUrl = 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize';
    
    const params = new URLSearchParams({
      client_id: this.clientId,
      response_type: 'code',
      redirect_uri: this.redirectUri,
      scope: scopes,
      state: userId,
      response_mode: 'query'
    });

    return `${authUrl}?${params.toString()}`;
  }

  async handleCallback(code: string, userId: string): Promise<any> {
    try {
      // Exchange code for access token
      const tokenResponse = await axios.post('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code,
        redirect_uri: this.redirectUri,
        grant_type: 'authorization_code'
      }, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      const { access_token, refresh_token, expires_in } = tokenResponse.data;

      // Get user info
      const userResponse = await axios.get(`${this.baseUrl}/me`, {
        headers: {
          'Authorization': `Bearer ${access_token}`
        }
      });

      // Get drive info
      const driveResponse = await axios.get(`${this.baseUrl}/me/drive`, {
        headers: {
          'Authorization': `Bearer ${access_token}`
        }
      });

      const accountData = {
        userId,
        providerId: this.generateProviderId(),
        providerType: CloudProviderType.ONEDRIVE,
        accountEmail: userResponse.data.mail || userResponse.data.userPrincipalName,
        accountName: userResponse.data.displayName,
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresAt: new Date(Date.now() + expires_in * 1000),
        totalStorage: driveResponse.data.quota?.total || 0,
        usedStorage: driveResponse.data.quota?.used || 0,
        isConnected: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      console.log('OneDrive account connected:', accountData);
      return accountData;
    } catch (error) {
      console.error('Error handling OneDrive callback:', error);
      throw error;
    }
  }

  async listFiles(accessToken: string, folderId?: string): Promise<CloudFile[]> {
    const endpoint = folderId 
      ? `${this.baseUrl}/me/drive/items/${folderId}/children`
      : `${this.baseUrl}/me/drive/root/children`;

    const response = await axios.get(endpoint, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    return response.data.value.map((item: any) => ({
      id: this.generateFileId(),
      name: item.name,
      path: item.parentReference?.path ? `${item.parentReference.path}/${item.name}` : item.name,
      size: item.size || 0,
      mimeType: item.file?.mimeType || 'application/vnd.microsoft.folder',
      isFolder: !!item.folder,
      parentId: item.parentReference?.id,
      providerId: this.generateProviderId(),
      providerType: CloudProviderType.ONEDRIVE,
      providerFileId: item.id,
      downloadUrl: item['@microsoft.graph.downloadUrl'],
      thumbnailUrl: item.thumbnails?.[0]?.medium?.url,
      createdAt: new Date(item.createdDateTime),
      modifiedAt: new Date(item.lastModifiedDateTime),
      lastSyncAt: new Date()
    }));
  }

  async uploadFile(accessToken: string, fileBuffer: Buffer, fileName: string, parentId?: string): Promise<CloudFile> {
    const endpoint = parentId
      ? `${this.baseUrl}/me/drive/items/${parentId}:/${fileName}:/content`
      : `${this.baseUrl}/me/drive/root:/${fileName}:/content`;

    const response = await axios.put(endpoint, fileBuffer, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/octet-stream'
      }
    });

    const item = response.data;
    return {
      id: this.generateFileId(),
      name: item.name,
      path: item.parentReference?.path ? `${item.parentReference.path}/${item.name}` : item.name,
      size: item.size,
      mimeType: item.file?.mimeType || 'application/octet-stream',
      isFolder: false,
      parentId: item.parentReference?.id,
      providerId: this.generateProviderId(),
      providerType: CloudProviderType.ONEDRIVE,
      providerFileId: item.id,
      downloadUrl: item['@microsoft.graph.downloadUrl'],
      createdAt: new Date(item.createdDateTime),
      modifiedAt: new Date(item.lastModifiedDateTime),
      lastSyncAt: new Date()
    };
  }

  async deleteFile(accessToken: string, fileId: string): Promise<void> {
    await axios.delete(`${this.baseUrl}/me/drive/items/${fileId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
  }

  async createFolder(accessToken: string, folderName: string, parentId?: string): Promise<CloudFile> {
    const endpoint = parentId
      ? `${this.baseUrl}/me/drive/items/${parentId}/children`
      : `${this.baseUrl}/me/drive/root/children`;

    const response = await axios.post(endpoint, {
      name: folderName,
      folder: {},
      '@microsoft.graph.conflictBehavior': 'rename'
    }, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    const item = response.data;
    return {
      id: this.generateFileId(),
      name: item.name,
      path: item.parentReference?.path ? `${item.parentReference.path}/${item.name}` : item.name,
      size: 0,
      mimeType: 'application/vnd.microsoft.folder',
      isFolder: true,
      parentId: item.parentReference?.id,
      providerId: this.generateProviderId(),
      providerType: CloudProviderType.ONEDRIVE,
      providerFileId: item.id,
      createdAt: new Date(item.createdDateTime),
      modifiedAt: new Date(item.lastModifiedDateTime),
      lastSyncAt: new Date()
    };
  }

  async getDownloadUrl(accessToken: string, fileId: string): Promise<string> {
    const response = await axios.get(`${this.baseUrl}/me/drive/items/${fileId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    return response.data['@microsoft.graph.downloadUrl'] || '';
  }

  private generateProviderId(): string {
    return 'od_' + Math.random().toString(36).substr(2, 9);
  }

  private generateFileId(): string {
    return 'file_' + Math.random().toString(36).substr(2, 9);
  }
}
