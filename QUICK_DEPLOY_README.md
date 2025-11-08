# QR Management System - Ubuntu 20.04 Quick Deploy

## 🚀 Deploy in 3 Steps (15 minutes)

### Step 1: Edit Configuration (2 minutes)

```bash
nano deploy.sh
```

Change these lines:
```bash
DOMAIN="qr.yourcompany.com"           # Your domain
DB_PASSWORD="SuperSecurePass123!"     # Strong password
ADMIN_EMAIL="admin@yourcompany.com"   # Your email
```

### Step 2: Run Deployment (10-12 minutes)

```bash
chmod +x deploy.sh
sudo ./deploy.sh
```

Grab coffee ☕ while it installs:
- PHP 8.2, MySQL 8.0, Nginx, Node.js
- Laravel backend + React frontend
- SSL certificate
- WebSocket server

### Step 3: Access Your System

Visit: **https://yourdomain.com**

Login: `admin` / `admin123`

**Done! 🎉**

---

## 📋 What Gets Installed

| Component | Version | Purpose |
|-----------|---------|---------|
| PHP | 8.2 | Laravel backend |
| MySQL | 8.0 | Database |
| Nginx | Latest | Web server |
| Node.js | 18.x | React build |
| Composer | Latest | PHP packages |
| Supervisor | Latest | Process manager |
| Certbot | Latest | SSL certificates |

---

## 🔧 Common Commands

### Restart Services
```bash
sudo systemctl restart laravel-app
sudo supervisorctl restart laravel-reverb
sudo systemctl restart nginx
```

### View Logs
```bash
# Laravel
tail -f /var/www/qr-system/backend-api/laravel-app/storage/logs/laravel.log

# WebSocket
tail -f /var/www/qr-system/backend-api/laravel-app/storage/logs/reverb.log
```

### Backup Database
```bash
./backup-db.sh
```

### Check Status
```bash
sudo systemctl status laravel-app
sudo supervisorctl status laravel-reverb
```

---

## ❗ Prerequisites

Before running deploy.sh:

- ✅ Ubuntu 20.04 64-bit server
- ✅ Minimum 4GB RAM, 2 CPUs
- ✅ Root/sudo access
- ✅ Domain DNS pointing to server IP

---

## 📁 Important Files

After deployment:

| File | Location |
|------|----------|
| Laravel .env | `/var/www/qr-system/backend-api/laravel-app/.env` |
| React .env | `/var/www/qr-system/.env` |
| Nginx config | `/etc/nginx/sites-available/qr-system` |
| Logs | `/var/www/qr-system/backend-api/laravel-app/storage/logs/` |
| Backups | `/var/backups/qr-system/` |

---

## 🔒 Security Checklist

After deployment:

- [ ] Change admin password (not admin123!)
- [ ] Change database password in backup-db.sh
- [ ] Verify SSL certificate works
- [ ] Setup daily backups: `sudo crontab -e`
- [ ] Test backup/restore

---

## 📖 Full Documentation

- **DEPLOYMENT_UBUNTU_20.04.md** - Complete manual + troubleshooting
- **DEPLOYMENT_CHECKLIST.md** - Step-by-step checklist
- **backup-db.sh** - Database backup script
- **restore-db.sh** - Database restore script

---

## 🆘 Troubleshooting

### Site Not Loading?
```bash
# Check if services are running
sudo systemctl status laravel-app nginx

# Check logs
tail -f /var/log/nginx/error.log
```

### Database Connection Error?
```bash
# Edit Laravel .env
nano /var/www/qr-system/backend-api/laravel-app/.env

# Clear cache
cd /var/www/qr-system/backend-api/laravel-app
php artisan config:clear
sudo systemctl restart laravel-app
```

### WebSocket Not Working?
```bash
# Restart Reverb
sudo supervisorctl restart laravel-reverb

# Check logs
tail -f /var/www/qr-system/backend-api/laravel-app/storage/logs/reverb.log
```

---

## ✨ Features Included

✅ QR code generation & scanning
✅ Asset management (machines, employees, tools, trucks)
✅ Work hours tracking
✅ Tipper load tracking
✅ Real-time updates (WebSocket)
✅ Multi-language (English, Arabic, Kurdish)
✅ Offline-first (works without internet)
✅ Export to Excel/PDF
✅ Role-based access control
✅ Analytics dashboard
✅ Mobile-ready (Capacitor)

---

## 🎯 Quick Start After Deployment

1. **Login** at https://yourdomain.com
   - User: `admin`
   - Pass: `admin123`

2. **Change password** (top-right menu)

3. **Add your first item:**
   - Go to "Items" → "Add Item"
   - Fill details
   - Click "Generate QR"
   - Download QR code

4. **Test scanning:**
   - Go to "Scans"
   - Click "Scan QR"
   - Allow camera access
   - Scan the QR code

5. **Setup backups:**
   ```bash
   # Edit backup script
   nano backup-db.sh  # Change DB password
   chmod +x backup-db.sh

   # Add to crontab (daily at 2 AM)
   sudo crontab -e
   # Add: 0 2 * * * /var/www/qr-system/backup-db.sh
   ```

---

## 📞 Need Help?

1. Check **DEPLOYMENT_UBUNTU_20.04.md** for detailed troubleshooting
2. View logs in `/var/www/qr-system/backend-api/laravel-app/storage/logs/`
3. Check service status: `sudo systemctl status laravel-app`

---

**Your QR Management System is ready! 🚀**
