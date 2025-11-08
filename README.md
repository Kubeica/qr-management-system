# QR Management System

Enterprise-grade asset and resource management application using QR codes for tracking machines, employees, tools, and tipper trucks.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19.2.0-61dafb.svg)
![Laravel](https://img.shields.io/badge/Laravel-12.0-FF2D20.svg)
![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4.svg)

## Features

- **QR Code Management** - Generate, scan, and track QR codes using device camera
- **Asset Tracking** - Manage machines, employees, tools, and tipper trucks
- **Work Hours Logging** - Track employee work hours with hourly rate calculations
- **Tipper Load Tracking** - Monitor truck loads, types, quantities, and costs
- **Real-time Updates** - WebSocket support via Laravel Reverb/Pusher
- **Offline-First** - Works completely offline with auto-sync when online
- **Multi-language** - English, Arabic (RTL), Kurdish
- **Role-Based Access** - Admin, User, and Viewer roles
- **Analytics Dashboard** - Charts, statistics, and reporting
- **Data Export** - Excel (XLSX), PDF, and CSV export
- **Mobile Ready** - Capacitor for iOS/Android deployment

## Tech Stack

### Frontend
- React 19.2.0
- Tailwind CSS
- html5-qrcode (camera scanning)
- Recharts (analytics)
- Dexie (IndexedDB for offline)
- React Toastify (notifications)

### Backend
- Laravel 12
- PHP 8.2+
- MySQL 8.0
- JWT Authentication
- Laravel Reverb (WebSockets)

### Mobile
- Capacitor 7.4.4 (iOS/Android)

## Quick Start

### Development

```bash
# Install frontend dependencies
npm install

# Start development server
npm start
# Open http://localhost:3000

# Backend setup
cd backend-api/laravel-app
composer install
cp .env.example .env
# Edit .env with database credentials
php artisan key:generate
php artisan migrate
php artisan serve
# API runs on http://localhost:8000
```

### Production Deployment (Ubuntu 20.04)

**Quick Deploy (15 minutes):**

```bash
# 1. Edit configuration
nano deploy.sh
# Change: DOMAIN, DB_PASSWORD, ADMIN_EMAIL

# 2. Run deployment
chmod +x deploy.sh
sudo ./deploy.sh
```

See [QUICK_DEPLOY_README.md](QUICK_DEPLOY_README.md) for detailed deployment instructions.

## Documentation

| Document | Description |
|----------|-------------|
| [QUICK_DEPLOY_README.md](QUICK_DEPLOY_README.md) | Quick 3-step deployment guide |
| [DEPLOYMENT_UBUNTU_20.04.md](DEPLOYMENT_UBUNTU_20.04.md) | Complete deployment guide with troubleshooting |
| [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) | Interactive deployment checklist |
| [MOBILE_APK_GUIDE.md](MOBILE_APK_GUIDE.md) | Android APK build instructions |

## Project Structure

```
qr-system/
├── src/                          # React frontend
│   ├── components/               # UI components
│   ├── database/                 # API wrappers & IndexedDB
│   ├── services/                 # API, WebSocket, offline sync
│   ├── utils/                    # Helpers, validation, export
│   ├── constants/                # Translations (i18n)
│   ├── hooks/                    # Custom React hooks
│   └── QRManagementSystem.js     # Main app component
│
├── backend-api/laravel-app/      # Laravel backend
│   ├── app/Models/               # Eloquent models
│   ├── app/Http/Controllers/     # API controllers
│   ├── database/migrations/      # Database schema
│   └── routes/api.php            # API routes
│
├── public/                       # Static assets
├── deploy.sh                     # Automated deployment script
├── backup-db.sh                  # Database backup script
└── restore-db.sh                 # Database restore script
```

## Default Test Users

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | Administrator |
| viewer | viewer123 | Viewer |

**Change these passwords in production!**

## API Endpoints

```
POST   /api/auth/login           - User login
POST   /api/auth/logout          - User logout
GET    /api/items                - Get all items
POST   /api/items                - Create item
GET    /api/scans                - Get all scans
POST   /api/scans                - Create scan
GET    /api/work-hours           - Get work hours
POST   /api/work-hours           - Create work hour entry
GET    /api/tipper-loads         - Get tipper loads
POST   /api/tipper-loads         - Create tipper load
```

## Environment Variables

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_WS_HOST=localhost
REACT_APP_WS_PORT=6001
REACT_APP_WS_KEY=your-pusher-key
```

### Backend (backend-api/laravel-app/.env)
```env
APP_NAME="QR Management System"
APP_URL=http://localhost:8000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_DATABASE=qr_management
DB_USERNAME=qr_user
DB_PASSWORD=your_password
```

## Database Schema

### Tables
- **users** - System users with roles
- **items** - Assets (machines, employees, tools, tippers)
- **scans** - QR scan history
- **work_hours** - Employee work hour entries
- **tipper_loads** - Tipper truck load records

## Development Commands

```bash
# Frontend
npm start           # Start dev server
npm run build       # Build for production
npm test            # Run tests

# Backend
php artisan serve           # Start API server
php artisan migrate         # Run migrations
php artisan reverb:start    # Start WebSocket server

# Mobile
npx cap sync               # Sync web to native
npx cap open android       # Open in Android Studio
npx cap build android      # Build APK
```

## Backup & Restore

```bash
# Backup database
./backup-db.sh

# Restore from backup
./restore-db.sh /var/backups/qr-system/qr_backup_YYYYMMDD_HHMMSS.sql.gz

# Setup automatic daily backups
sudo crontab -e
# Add: 0 2 * * * /var/www/qr-system/backup-db.sh
```

## Service Management (Production)

```bash
# Laravel backend
sudo systemctl status laravel-app
sudo systemctl restart laravel-app

# WebSocket server
sudo supervisorctl status laravel-reverb
sudo supervisorctl restart laravel-reverb

# Web server
sudo systemctl restart nginx

# View logs
tail -f /var/www/qr-system/backend-api/laravel-app/storage/logs/laravel.log
tail -f /var/www/qr-system/backend-api/laravel-app/storage/logs/reverb.log
```

## Troubleshooting

### Frontend won't connect to API
- Check REACT_APP_API_URL in .env
- Verify backend is running on correct port
- Check CORS settings in Laravel

### Database connection error
- Verify MySQL is running: `sudo systemctl status mysql`
- Check credentials in backend-api/laravel-app/.env
- Test connection: `mysql -u qr_user -p qr_management`

### WebSocket not working
- Check Reverb is running: `sudo supervisorctl status laravel-reverb`
- Verify port 6001 is open
- Check frontend WS_HOST and WS_PORT settings

### QR Scanner not working
- Camera requires HTTPS (not HTTP)
- Check browser camera permissions
- Try different browser (Chrome/Safari recommended)

## Security

- All passwords use bcrypt hashing
- JWT tokens for API authentication
- CORS protection configured
- SQL injection protection via Eloquent ORM
- XSS protection in React
- CSRF protection in Laravel
- File upload validation
- Rate limiting on API endpoints

## Performance

- Offline-first architecture with IndexedDB
- Optimistic UI updates
- React.memo for component optimization
- Laravel query optimization
- Database indexing on foreign keys
- Gzip compression in Nginx
- Static asset caching

## Browser Support

- Chrome 90+ (recommended)
- Firefox 88+
- Safari 14+
- Edge 90+

Camera scanning requires HTTPS and getUserMedia support.

## Mobile Support

- Android 7.0+ (API 24)
- iOS 13+

Build instructions: [MOBILE_APK_GUIDE.md](MOBILE_APK_GUIDE.md)

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open pull request

## License

This project is licensed under the MIT License.

## Support

For deployment issues, see:
- [DEPLOYMENT_UBUNTU_20.04.md](DEPLOYMENT_UBUNTU_20.04.md) - Comprehensive troubleshooting
- [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) - Step-by-step verification

For bugs and feature requests, please open an issue.

## Acknowledgments

- Built with [Create React App](https://create-react-app.dev/)
- QR scanning powered by [html5-qrcode](https://github.com/mebjas/html5-qrcode)
- Backend framework by [Laravel](https://laravel.com/)
- UI components with [Tailwind CSS](https://tailwindcss.com/)

---

**Built with ❤️ for efficient asset management**
