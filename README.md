# Cloud Storage Aggregator

A unified platform that integrates multiple free cloud storage providers, allowing users to manage all their files from a single interface.

## 🌟 Features

- **Unified File Management**: Browse, upload, download, and organize files across multiple cloud storage providers
- **Multi-Provider Support**: Google Drive, Dropbox, OneDrive, iCloud Drive, and more
- **Cross-Provider Operations**: Move and copy files between different cloud storage accounts
- **Advanced Search**: Search for files across all connected accounts
- **Storage Analytics**: View usage statistics and identify duplicate files
- **Secure Authentication**: OAuth 2.0 integration with all supported providers
- **Modern Web Interface**: Responsive design with drag-and-drop functionality

## 🚀 Supported Cloud Providers

- ✅ Google Drive
- ✅ Dropbox
- ✅ Microsoft OneDrive
- 🔄 iCloud Drive (planned)
- 🔄 Box (planned)
- 🔄 pCloud (planned)
- 🔄 MEGA (planned)

## 🛠️ Tech Stack

### Backend
- Node.js with Express
- TypeScript
- PostgreSQL
- OAuth 2.0 Authentication
- RESTful API

### Frontend
- React with Next.js
- TypeScript
- Tailwind CSS
- Modern UI Components

## 📋 Prerequisites

- Node.js 18+ and npm 8+
- PostgreSQL 12+
- Cloud provider API credentials (Google Drive, Dropbox, OneDrive)

## 🔧 Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd cloud-aggregator
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Set up the database:
```bash
npm run db:setup
```

5. Start the development server:
```bash
npm run dev
```

## 🔐 Environment Configuration

Create a `.env` file with the following variables:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/cloud_aggregator

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key

# Google Drive API
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Dropbox API
DROPBOX_CLIENT_ID=your-dropbox-client-id
DROPBOX_CLIENT_SECRET=your-dropbox-client-secret

# OneDrive API
ONEDRIVE_CLIENT_ID=your-onedrive-client-id
ONEDRIVE_CLIENT_SECRET=your-onedrive-client-secret
```

## 🏗️ Project Structure

```
cloud-aggregator/
├── src/
│   ├── server/           # Backend API
│   │   ├── controllers/  # Route controllers
│   │   ├── middleware/   # Express middleware
│   │   ├── models/       # Database models
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   └── utils/        # Utility functions
│   └── types/            # TypeScript type definitions
├── client/               # Frontend Next.js app
├── docs/                 # Documentation
├── tests/                # Test files
└── scripts/              # Build and deployment scripts
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- --testPathPattern=auth
```

## 📚 API Documentation

The API documentation is available at `/api/docs` when running the development server.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔮 Roadmap

- [ ] Basic file operations (upload, download, delete)
- [ ] Google Drive integration
- [ ] Dropbox integration
- [ ] OneDrive integration
- [ ] Cross-provider file transfer
- [ ] Advanced search functionality
- [ ] File sharing capabilities
- [ ] Mobile app development
- [ ] Desktop application
- [ ] Advanced sync features

## 📞 Support

For support, email support@cloudaggregator.com or join our Discord community.
