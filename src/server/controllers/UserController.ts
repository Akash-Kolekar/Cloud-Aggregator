import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';
import { UserService } from '../services/UserService';
import { CloudProviderType } from '../../types';

export class UserController {
  private userService = new UserService();

  async getProfile(req: AuthenticatedRequest, res: Response) {
    const userId = req.user!.id;
    
    const user = await this.userService.findById(userId);
    if (!user) {
      throw createError('User not found', 404);
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  }

  async updateProfile(req: AuthenticatedRequest, res: Response) {
    const userId = req.user!.id;
    const { name, avatar } = req.body;

    const updatedUser = await this.userService.update(userId, {
      name,
      avatar
    });

    if (!updatedUser) {
      throw createError('User not found', 404);
    }

    res.json({
      success: true,
      data: updatedUser,
      message: 'Profile updated successfully'
    });
  }

  async deleteAccount(req: AuthenticatedRequest, res: Response) {
    const userId = req.user!.id;

    // In a real application, you would:
    // 1. Revoke all connected cloud provider tokens
    // 2. Delete all user data and file metadata
    // 3. Clean up any uploaded files
    // 4. Send confirmation email

    const deleted = await this.userService.delete(userId);
    if (!deleted) {
      throw createError('User not found', 404);
    }

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  }

  async getStorageStats(req: AuthenticatedRequest, res: Response) {
    const userId = req.user!.id;

    // Mock storage statistics
    const stats = {
      totalStorage: 37580963840,    // ~35 GB (15GB Google + 2GB Dropbox + 5GB OneDrive + etc.)
      usedStorage: 12884901888,     // ~12 GB
      availableStorage: 24696061952, // ~23 GB
      fileCount: 2847,
      folderCount: 156,
      providerBreakdown: [
        {
          providerId: 'google_drive',
          providerType: CloudProviderType.GOOGLE_DRIVE,
          usedStorage: 5368709120,    // 5 GB
          totalStorage: 16106127360,  // 15 GB
          fileCount: 1250
        },
        {
          providerId: 'dropbox',
          providerType: CloudProviderType.DROPBOX,
          usedStorage: 1073741824,    // 1 GB
          totalStorage: 2147483648,   // 2 GB
          fileCount: 567
        },
        {
          providerId: 'onedrive',
          providerType: CloudProviderType.ONEDRIVE,
          usedStorage: 6442450944,    // 6 GB
          totalStorage: 5368709120,   // 5 GB (over quota)
          fileCount: 1030
        }
      ],
      recentActivity: {
        uploadsToday: 15,
        downloadsToday: 8,
        deletionsToday: 3,
        lastActivity: new Date()
      }
    };

    res.json({
      success: true,
      data: stats
    });
  }

  async getActivity(req: AuthenticatedRequest, res: Response) {
    const userId = req.user!.id;
    const { page = 1, limit = 20 } = req.query;

    // Mock activity data
    const activities = [
      {
        id: 'act_1',
        type: 'upload',
        fileName: 'presentation.pptx',
        provider: 'Google Drive',
        timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
        size: 5242880 // 5 MB
      },
      {
        id: 'act_2',
        type: 'download',
        fileName: 'vacation-photos.zip',
        provider: 'Dropbox',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        size: 104857600 // 100 MB
      },
      {
        id: 'act_3',
        type: 'delete',
        fileName: 'old-document.pdf',
        provider: 'OneDrive',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
        size: 2097152 // 2 MB
      }
    ];

    res.json({
      success: true,
      data: activities,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total: activities.length,
        totalPages: Math.ceil(activities.length / parseInt(limit as string))
      }
    });
  }

  async getFileAnalytics(req: AuthenticatedRequest, res: Response) {
    const userId = req.user!.id;

    // Mock analytics data
    const analytics = {
      fileTypes: {
        documents: { count: 856, size: 2147483648 },  // 2 GB
        images: { count: 1245, size: 5368709120 },    // 5 GB
        videos: { count: 67, size: 3221225472 },      // 3 GB
        audio: { count: 234, size: 1073741824 },      // 1 GB
        archives: { count: 89, size: 536870912 },     // 512 MB
        other: { count: 356, size: 536870912 }        // 512 MB
      },
      uploadTrends: {
        thisWeek: 45,
        lastWeek: 32,
        thisMonth: 178,
        lastMonth: 156
      },
      storageGrowth: [
        { date: '2024-01-01', size: 8589934592 },  // 8 GB
        { date: '2024-02-01', size: 9663676416 },  // 9 GB
        { date: '2024-03-01', size: 11811160064 }, // 11 GB
        { date: '2024-04-01', size: 12884901888 }  // 12 GB
      ],
      duplicateFiles: {
        count: 23,
        wastedSpace: 268435456 // 256 MB
      },
      largestFiles: [
        { name: 'project-backup.zip', size: 1073741824, provider: 'Google Drive' },
        { name: 'family-video.mp4', size: 536870912, provider: 'OneDrive' },
        { name: 'presentation.pptx', size: 268435456, provider: 'Dropbox' }
      ]
    };

    res.json({
      success: true,
      data: analytics
    });
  }

  async getPreferences(req: AuthenticatedRequest, res: Response) {
    const userId = req.user!.id;

    // Mock user preferences
    const preferences = {
      defaultUploadProvider: 'google_drive',
      autoSync: true,
      syncFrequency: 'hourly', // hourly, daily, weekly
      notifications: {
        email: true,
        push: false,
        syncComplete: true,
        storageWarning: true,
        newFeatures: false
      },
      privacy: {
        shareUsageStats: false,
        allowAnalytics: true
      },
      display: {
        theme: 'light', // light, dark, auto
        language: 'en',
        timezone: 'UTC',
        dateFormat: 'MM/DD/YYYY'
      }
    };

    res.json({
      success: true,
      data: preferences
    });
  }

  async updatePreferences(req: AuthenticatedRequest, res: Response) {
    const userId = req.user!.id;
    const preferences = req.body;

    // In a real application, you would validate and save preferences to database
    console.log(`Updating preferences for user ${userId}:`, preferences);

    res.json({
      success: true,
      data: preferences,
      message: 'Preferences updated successfully'
    });
  }
}
