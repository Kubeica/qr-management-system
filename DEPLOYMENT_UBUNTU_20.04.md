# QR Management System - Ubuntu 20.04 Deployment Guide

## 🚀 Quick Deployment (Automated)

### Prerequisites
- Ubuntu 20.04 64-bit server with root/sudo access
- Domain name pointed to your server IP
- At least 4GB RAM, 2 CPU cores, 40GB storage

### Step 1: Prepare the Script

```bash
# Upload your project to the server or clone from git
# For example:
scp -r qr-system/ root@your-server-ip:/root/

# Or if using git:
# git clone your-repo-url /root/qr-system
```

### Step 2: Edit Configuration

```bash
cd /root/qr-system
nano deploy.sh
```

**IMPORTANT: Edit these variables at the top of deploy.sh:**

```bash
DOMAIN="yourdomain.com"                    # Change to your domain (e.g., qr.example.com)
DB_NAME="qr_management"                    # Database name (can keep default)
DB_USER="qr_user"                          # Database username (can keep default)
DB_PASSWORD="CHANGE_THIS_PASSWORD"         # ⚠️ MUST CHANGE - use strong password
APP_DIR="/var/www/qr-system"               # App location (can keep default)
ADMIN_EMAIL="admin@yourdomain.com"         # Your email for SSL certificate
```

### Step 3: Run Deployment

```bash
# Make script executable
chmod +x deploy.sh

# Run the deployment (takes 10-15 minutes)
sudo ./deploy.sh
```

The script will:
1. ✅ Update Ubuntu 20.04
2. ✅ Install PHP 8.2 (via PPA)
3. ✅ Install MySQL 8.0
4. ✅ Install Nginx
5. ✅ Install Node.js 18.x
6. ✅ Install Composer
7. ✅ Setup Laravel backend
8. ✅ Build React frontend
9. ✅ Configure Nginx reverse proxy
10. ✅ Setup Supervisor for WebSockets
11. ✅ Install SSL certificate (Let's Encrypt)
12. ✅ Configure firewall

### Step 4: DNS Configuration

Point your domain to your server:

```
A Record: yourdomain.com → Your Server IP
```

Wait 5-60 minutes for DNS propagation.

### Step 5: Access Your Application

```
Frontend: https://yourdomain.com
API: https://yourdomain.com/api
```

**Default Test Users:**
- Admin: `admin` / `admin123`
- Viewer: `viewer` / `viewer123`

⚠️ **Change these passwords immediately in production!**

---

## 📋 Manual Deployment (Step-by-Step)

If you prefer to run commands manually:

### 1. Update System

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y software-properties-common curl wget git unzip
```

### 2. Install PHP 8.2

```bash
sudo add-apt-repository -y ppa:ondrej/php
sudo apt update
sudo apt install -y php8.2 php8.2-fpm php8.2-mysql php8.2-mbstring \
    php8.2-xml php8.2-curl php8.2-zip php8.2-gd php8.2-intl \
    php8.2-bcmath php8.2-cli php8.2-opcache

php -v  # Should show PHP 8.2.x
```

### 3. Install MySQL 8.0

```bash
sudo apt install -y mysql-server mysql-client
sudo systemctl start mysql
sudo systemctl enable mysql

# Create database
sudo mysql
```

In MySQL console:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'your_password';
CREATE DATABASE qr_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'qr_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON qr_management.* TO 'qr_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 4. Install Nginx

```bash
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 5. Install Node.js 18.x

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo bash -
sudo apt install -y nodejs
node -v  # Should show v18.x
```

### 6. Install Composer

```bash
curl -sS https://getcomposer.org/installer | sudo php -- --install-dir=/usr/local/bin --filename=composer
composer --version
```

### 7. Setup Application

```bash
sudo mkdir -p /var/www/qr-system
sudo cp -r /root/qr-system/* /var/www/qr-system/
cd /var/www/qr-system
```

### 8. Configure Laravel Backend

```bash
cd /var/www/qr-system/backend-api/laravel-app

# Install dependencies
composer install --no-dev --optimize-autoloader

# Setup .env
cp .env.example .env
nano .env
```

Edit `.env`:

```env
APP_NAME="QR Management System"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=qr_management
DB_USERNAME=qr_user
DB_PASSWORD=your_password
```

Run migrations:

```bash
php artisan key:generate
php artisan migrate --force
php artisan config:cache
php artisan route:cache
```

### 9. Build React Frontend

```bash
cd /var/www/qr-system

# Create .env
cat > .env <<EOF
REACT_APP_API_URL=https://yourdomain.com/api
REACT_APP_WS_HOST=yourdomain.com
REACT_APP_WS_PORT=443
EOF

# Install and build
npm install
npm run build
```

### 10. Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/qr-system
```

Paste this configuration:

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/qr-system/build;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /ws {
        proxy_pass http://127.0.0.1:6001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    client_max_body_size 20M;
}
```

Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/qr-system /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

### 11. Setup Laravel as Service

```bash
sudo nano /etc/systemd/system/laravel-app.service
```

```ini
[Unit]
Description=Laravel Application
After=network.target

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=/var/www/qr-system/backend-api/laravel-app
ExecStart=/usr/bin/php /var/www/qr-system/backend-api/laravel-app/artisan serve --host=127.0.0.1 --port=8000
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable laravel-app
sudo systemctl start laravel-app
```

### 12. Setup Supervisor for WebSockets

```bash
sudo apt install -y supervisor
sudo nano /etc/supervisor/conf.d/laravel-reverb.conf
```

```ini
[program:laravel-reverb]
process_name=%(program_name)s
command=php /var/www/qr-system/backend-api/laravel-app/artisan reverb:start
autostart=true
autorestart=true
user=www-data
redirect_stderr=true
stdout_logfile=/var/www/qr-system/backend-api/laravel-app/storage/logs/reverb.log
stopwaitsecs=3600
```

```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start laravel-reverb
```

### 13. Set Permissions

```bash
sudo chown -R www-data:www-data /var/www/qr-system
sudo chmod -R 755 /var/www/qr-system
sudo chmod -R 775 /var/www/qr-system/backend-api/laravel-app/storage
sudo chmod -R 775 /var/www/qr-system/backend-api/laravel-app/bootstrap/cache
```

### 14. Setup SSL

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

### 15. Configure Firewall

```bash
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

---

## 🔧 Post-Deployment

### Service Management

**Check Laravel Backend:**
```bash
sudo systemctl status laravel-app
sudo systemctl restart laravel-app
```

**Check WebSocket Server:**
```bash
sudo supervisorctl status laravel-reverb
sudo supervisorctl restart laravel-reverb
```

**Check Nginx:**
```bash
sudo systemctl status nginx
sudo systemctl restart nginx
```

### View Logs

**Laravel Logs:**
```bash
tail -f /var/www/qr-system/backend-api/laravel-app/storage/logs/laravel.log
```

**Reverb WebSocket Logs:**
```bash
tail -f /var/www/qr-system/backend-api/laravel-app/storage/logs/reverb.log
```

**Nginx Error Logs:**
```bash
tail -f /var/log/nginx/error.log
```

### Database Backup

Edit `backup-db.sh` with your credentials:

```bash
nano backup-db.sh
chmod +x backup-db.sh
./backup-db.sh
```

**Setup Automatic Daily Backups:**
```bash
sudo crontab -e
```

Add this line:
```
0 2 * * * /var/www/qr-system/backup-db.sh
```

### Database Restore

```bash
chmod +x restore-db.sh
./restore-db.sh /var/backups/qr-system/qr_backup_20250101_020000.sql.gz
```

---

## 🔒 Security Checklist

- [ ] Changed DB_PASSWORD from default
- [ ] Changed default user passwords (admin/viewer)
- [ ] SSL certificate installed
- [ ] Firewall enabled (ufw)
- [ ] APP_DEBUG=false in Laravel .env
- [ ] APP_ENV=production in Laravel .env
- [ ] File permissions set correctly (755/775)
- [ ] Regular database backups configured
- [ ] Server software updates scheduled

---

## 🐛 Troubleshooting

### Laravel Not Starting

```bash
# Check logs
sudo journalctl -u laravel-app -n 50

# Check if port 8000 is in use
sudo lsof -i :8000

# Restart service
sudo systemctl restart laravel-app
```

### WebSocket Not Working

```bash
# Check Reverb status
sudo supervisorctl status laravel-reverb

# View logs
tail -f /var/www/qr-system/backend-api/laravel-app/storage/logs/reverb.log

# Restart Reverb
sudo supervisorctl restart laravel-reverb
```

### Database Connection Error

```bash
# Test MySQL connection
mysql -u qr_user -p qr_management

# Check Laravel .env file
nano /var/www/qr-system/backend-api/laravel-app/.env

# Clear Laravel cache
cd /var/www/qr-system/backend-api/laravel-app
php artisan config:clear
php artisan cache:clear
```

### Nginx 502 Bad Gateway

```bash
# Check if Laravel is running
sudo systemctl status laravel-app

# Check Laravel is listening on port 8000
curl http://127.0.0.1:8000/api

# Restart both services
sudo systemctl restart laravel-app
sudo systemctl restart nginx
```

### SSL Certificate Issues

```bash
# Test certificate
sudo certbot certificates

# Renew certificate manually
sudo certbot renew --dry-run
sudo certbot renew
```

### Permission Denied Errors

```bash
# Reset permissions
sudo chown -R www-data:www-data /var/www/qr-system
sudo chmod -R 755 /var/www/qr-system
sudo chmod -R 775 /var/www/qr-system/backend-api/laravel-app/storage
sudo chmod -R 775 /var/www/qr-system/backend-api/laravel-app/bootstrap/cache

# Clear Laravel cache
cd /var/www/qr-system/backend-api/laravel-app
sudo -u www-data php artisan cache:clear
sudo -u www-data php artisan config:clear
```

---

## 📞 Support

- Check Laravel logs: `/var/www/qr-system/backend-api/laravel-app/storage/logs/`
- Check Nginx logs: `/var/log/nginx/`
- Check system logs: `sudo journalctl -xe`

---

## 🎉 Success!

If deployment was successful, you should see:
- ✅ Frontend loads at https://yourdomain.com
- ✅ Can login with admin/admin123
- ✅ Dashboard shows statistics
- ✅ QR scanning works
- ✅ Real-time updates work
- ✅ Data exports work

**Next Steps:**
1. Change default passwords
2. Add your items/employees/machines
3. Test QR scanning
4. Setup regular backups
5. Monitor logs regularly
