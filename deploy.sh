#!/bin/bash

###############################################################################
# QR Management System - Automated Deployment Script
# For Ubuntu 20.04 64-bit
#
# This script will install and configure:
# - PHP 8.2, MySQL 8.0, Nginx, Node.js, Composer
# - Your Laravel backend API
# - Your React frontend
# - SSL certificate (Let's Encrypt)
# - Supervisor for Laravel Reverb (WebSockets)
###############################################################################

set -e  # Exit on any error

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration Variables - EDIT THESE BEFORE RUNNING
DOMAIN="yourdomain.com"                    # Your domain name (e.g., qr.example.com)
DB_NAME="qr_management"                    # Database name
DB_USER="qr_user"                          # Database username
DB_PASSWORD="CHANGE_THIS_PASSWORD"         # Database password - MUST CHANGE
APP_DIR="/var/www/qr-system"               # Application directory
ADMIN_EMAIL="admin@yourdomain.com"         # For SSL certificate

# Auto-detected variables
CURRENT_USER=$(whoami)
SERVER_IP=$(hostname -I | awk '{print $1}')

###############################################################################
# Helper Functions
###############################################################################

print_status() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

print_header() {
    echo ""
    echo "================================================================"
    echo "  $1"
    echo "================================================================"
}

check_root() {
    if [[ $EUID -ne 0 ]]; then
        print_error "This script must be run as root (use sudo)"
        exit 1
    fi
}

###############################################################################
# Pre-flight Checks
###############################################################################

print_header "QR Management System - Deployment Starting"

check_root

print_warning "Please verify these settings before continuing:"
echo "  Domain: $DOMAIN"
echo "  Database Name: $DB_NAME"
echo "  Database User: $DB_USER"
echo "  App Directory: $APP_DIR"
echo "  Admin Email: $ADMIN_EMAIL"
echo "  Server IP: $SERVER_IP"
echo ""
read -p "Continue with deployment? (yes/no): " -r
if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    print_error "Deployment cancelled"
    exit 1
fi

if [ "$DB_PASSWORD" == "CHANGE_THIS_PASSWORD" ]; then
    print_error "You must change DB_PASSWORD in the script before running!"
    exit 1
fi

###############################################################################
# Step 1: System Update & Security
###############################################################################

print_header "Step 1: Updating System"

apt update
apt upgrade -y
apt install -y software-properties-common curl wget git unzip ufw

print_status "System updated"

###############################################################################
# Step 2: Install PHP 8.2
###############################################################################

print_header "Step 2: Installing PHP 8.2"

add-apt-repository -y ppa:ondrej/php
apt update
apt install -y php8.2 php8.2-fpm php8.2-mysql php8.2-mbstring php8.2-xml \
    php8.2-curl php8.2-zip php8.2-gd php8.2-intl php8.2-bcmath \
    php8.2-cli php8.2-common php8.2-opcache

php -v
print_status "PHP 8.2 installed"

###############################################################################
# Step 3: Install MySQL 8.0
###############################################################################

print_header "Step 3: Installing MySQL 8.0"

apt install -y mysql-server mysql-client

# Secure MySQL and create database
systemctl start mysql
systemctl enable mysql

mysql <<MYSQL_SCRIPT
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '${DB_PASSWORD}';
CREATE DATABASE IF NOT EXISTS ${DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASSWORD}';
GRANT ALL PRIVILEGES ON ${DB_NAME}.* TO '${DB_USER}'@'localhost';
FLUSH PRIVILEGES;
MYSQL_SCRIPT

print_status "MySQL 8.0 installed and database created"

###############################################################################
# Step 4: Install Nginx
###############################################################################

print_header "Step 4: Installing Nginx"

apt install -y nginx

systemctl start nginx
systemctl enable nginx

print_status "Nginx installed"

###############################################################################
# Step 5: Install Node.js 18.x
###############################################################################

print_header "Step 5: Installing Node.js 18.x"

curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

node -v
npm -v

print_status "Node.js installed"

###############################################################################
# Step 6: Install Composer
###############################################################################

print_header "Step 6: Installing Composer"

curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

composer --version

print_status "Composer installed"

###############################################################################
# Step 7: Install Supervisor (for Laravel Reverb)
###############################################################################

print_header "Step 7: Installing Supervisor"

apt install -y supervisor

systemctl start supervisor
systemctl enable supervisor

print_status "Supervisor installed"

###############################################################################
# Step 8: Setup Application Directory
###############################################################################

print_header "Step 8: Setting Up Application"

# Create app directory and copy files
mkdir -p $APP_DIR
cp -r $(pwd)/* $APP_DIR/
cd $APP_DIR

print_status "Application files copied to $APP_DIR"

###############################################################################
# Step 9: Install Laravel Backend Dependencies
###############################################################################

print_header "Step 9: Installing Laravel Dependencies"

cd $APP_DIR/backend-api/laravel-app

# Install Composer dependencies
composer install --no-dev --optimize-autoloader

# Setup .env file
if [ ! -f .env ]; then
    cp .env.example .env
fi

# Configure .env
sed -i "s/DB_DATABASE=.*/DB_DATABASE=${DB_NAME}/" .env
sed -i "s/DB_USERNAME=.*/DB_USERNAME=${DB_USER}/" .env
sed -i "s/DB_PASSWORD=.*/DB_PASSWORD=${DB_PASSWORD}/" .env
sed -i "s|APP_URL=.*|APP_URL=https://${DOMAIN}|" .env

# Generate application key
php artisan key:generate

# Run migrations
php artisan migrate --force

# Cache configuration
php artisan config:cache
php artisan route:cache
php artisan view:cache

print_status "Laravel backend configured"

###############################################################################
# Step 10: Build React Frontend
###############################################################################

print_header "Step 10: Building React Frontend"

cd $APP_DIR

# Create .env for React
cat > .env <<EOF
REACT_APP_API_URL=https://${DOMAIN}/api
REACT_APP_WS_HOST=${DOMAIN}
REACT_APP_WS_PORT=443
REACT_APP_WS_KEY=your-pusher-key
EOF

# Install dependencies
npm install

# Build production version
npm run build

print_status "React frontend built"

###############################################################################
# Step 11: Configure Nginx
###############################################################################

print_header "Step 11: Configuring Nginx"

cat > /etc/nginx/sites-available/qr-system <<NGINX_CONFIG
server {
    listen 80;
    server_name ${DOMAIN};
    root ${APP_DIR}/build;
    index index.html;

    # Serve React frontend
    location / {
        try_files \$uri \$uri/ /index.html;
    }

    # Proxy API requests to Laravel
    location /api {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # WebSocket support for Laravel Reverb
    location /ws {
        proxy_pass http://127.0.0.1:6001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    client_max_body_size 20M;
}
NGINX_CONFIG

# Enable site
ln -sf /etc/nginx/sites-available/qr-system /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Test and reload Nginx
nginx -t
systemctl reload nginx

print_status "Nginx configured"

###############################################################################
# Step 12: Configure Supervisor for Laravel Reverb
###############################################################################

print_header "Step 12: Configuring Supervisor for Laravel Reverb"

cat > /etc/supervisor/conf.d/laravel-reverb.conf <<SUPERVISOR_CONFIG
[program:laravel-reverb]
process_name=%(program_name)s
command=php ${APP_DIR}/backend-api/laravel-app/artisan reverb:start
autostart=true
autorestart=true
user=www-data
redirect_stderr=true
stdout_logfile=${APP_DIR}/storage/logs/reverb.log
stopwaitsecs=3600
SUPERVISOR_CONFIG

supervisorctl reread
supervisorctl update
supervisorctl start laravel-reverb

print_status "Supervisor configured for Laravel Reverb"

###############################################################################
# Step 13: Set Permissions
###############################################################################

print_header "Step 13: Setting File Permissions"

chown -R www-data:www-data $APP_DIR
chmod -R 755 $APP_DIR
chmod -R 775 $APP_DIR/backend-api/laravel-app/storage
chmod -R 775 $APP_DIR/backend-api/laravel-app/bootstrap/cache

print_status "Permissions set"

###############################################################################
# Step 14: Configure Firewall
###############################################################################

print_header "Step 14: Configuring Firewall"

ufw allow 22/tcp      # SSH
ufw allow 80/tcp      # HTTP
ufw allow 443/tcp     # HTTPS
ufw --force enable

print_status "Firewall configured"

###############################################################################
# Step 15: Setup Laravel as Service
###############################################################################

print_header "Step 15: Setting Up Laravel Service"

cat > /etc/systemd/system/laravel-app.service <<SERVICE_CONFIG
[Unit]
Description=Laravel Application
After=network.target

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=${APP_DIR}/backend-api/laravel-app
ExecStart=/usr/bin/php ${APP_DIR}/backend-api/laravel-app/artisan serve --host=127.0.0.1 --port=8000
Restart=always

[Install]
WantedBy=multi-user.target
SERVICE_CONFIG

systemctl daemon-reload
systemctl enable laravel-app
systemctl start laravel-app

print_status "Laravel service configured and started"

###############################################################################
# Step 16: Install SSL Certificate (Let's Encrypt)
###############################################################################

print_header "Step 16: Installing SSL Certificate"

apt install -y certbot python3-certbot-nginx

print_warning "About to request SSL certificate for: $DOMAIN"
print_warning "Make sure your domain DNS is pointing to: $SERVER_IP"
read -p "Continue with SSL setup? (yes/no): " -r

if [[ $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    certbot --nginx -d $DOMAIN --non-interactive --agree-tos -m $ADMIN_EMAIL --redirect

    # Setup auto-renewal
    systemctl enable certbot.timer
    systemctl start certbot.timer

    print_status "SSL certificate installed and auto-renewal configured"
else
    print_warning "SSL setup skipped. You can run this later:"
    print_warning "sudo certbot --nginx -d $DOMAIN"
fi

###############################################################################
# Step 17: Final Checks
###############################################################################

print_header "Step 17: Running Final Checks"

# Check services
services=("nginx" "mysql" "php8.2-fpm" "supervisor" "laravel-app")
for service in "${services[@]}"; do
    if systemctl is-active --quiet $service; then
        print_status "$service is running"
    else
        print_warning "$service is NOT running"
    fi
done

###############################################################################
# Deployment Complete
###############################################################################

print_header "🎉 Deployment Complete!"

echo ""
echo "Your QR Management System is now deployed!"
echo ""
echo "================================================================"
echo "  Access Information"
echo "================================================================"
echo "  Frontend URL: https://${DOMAIN}"
echo "  API Endpoint: https://${DOMAIN}/api"
echo "  Server IP: ${SERVER_IP}"
echo ""
echo "  Default Test Users:"
echo "    - Admin: admin / admin123"
echo "    - Viewer: viewer / viewer123"
echo ""
echo "================================================================"
echo "  Service Management Commands"
echo "================================================================"
echo "  Laravel Backend:"
echo "    sudo systemctl status laravel-app"
echo "    sudo systemctl restart laravel-app"
echo ""
echo "  Laravel Reverb (WebSocket):"
echo "    sudo supervisorctl status laravel-reverb"
echo "    sudo supervisorctl restart laravel-reverb"
echo ""
echo "  Nginx:"
echo "    sudo systemctl status nginx"
echo "    sudo systemctl restart nginx"
echo ""
echo "  View Laravel Logs:"
echo "    tail -f ${APP_DIR}/backend-api/laravel-app/storage/logs/laravel.log"
echo ""
echo "  View Reverb Logs:"
echo "    tail -f ${APP_DIR}/storage/logs/reverb.log"
echo ""
echo "================================================================"
echo "  Important Files"
echo "================================================================"
echo "  Laravel .env: ${APP_DIR}/backend-api/laravel-app/.env"
echo "  React .env: ${APP_DIR}/.env"
echo "  Nginx config: /etc/nginx/sites-available/qr-system"
echo ""
echo "================================================================"
echo "  Next Steps"
echo "================================================================"
echo "  1. Update your DNS to point ${DOMAIN} to ${SERVER_IP}"
echo "  2. Configure Pusher/Reverb keys in .env files if needed"
echo "  3. Test the application at https://${DOMAIN}"
echo "  4. Change default user passwords in production!"
echo "  5. Setup database backups (see backup-db.sh script)"
echo ""
print_status "Deployment script completed successfully!"
echo ""
