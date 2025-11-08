# QR Management System - Deployment Checklist

## Pre-Deployment ✅

- [ ] Ubuntu 20.04 64-bit server ready
- [ ] Server has minimum 4GB RAM, 2 CPUs, 40GB storage
- [ ] Root/sudo access to server
- [ ] Domain name purchased
- [ ] Domain DNS pointed to server IP (A Record)
- [ ] Server IP address noted: ___________________
- [ ] Domain name noted: ___________________

## Configuration Steps ✅

- [ ] Project uploaded to server (at /root/qr-system or similar)
- [ ] Edited deploy.sh with correct values:
  - [ ] DOMAIN changed to your domain
  - [ ] DB_PASSWORD changed from default (REQUIRED!)
  - [ ] ADMIN_EMAIL set to your email
- [ ] Made deploy.sh executable: `chmod +x deploy.sh`
- [ ] Edited backup-db.sh with DB password
- [ ] Edited restore-db.sh with DB password
- [ ] Made backup/restore scripts executable

## Deployment Execution ✅

- [ ] Ran `sudo ./deploy.sh`
- [ ] Script completed without errors
- [ ] All services started successfully:
  - [ ] nginx
  - [ ] mysql
  - [ ] php8.2-fpm
  - [ ] laravel-app
  - [ ] supervisor
  - [ ] laravel-reverb
- [ ] SSL certificate installed (if DNS was ready)
- [ ] Firewall configured (ports 22, 80, 443 open)

## Post-Deployment Testing ✅

- [ ] Frontend loads at https://yourdomain.com
- [ ] No SSL certificate errors
- [ ] Login page appears
- [ ] Can login with admin/admin123
- [ ] Dashboard loads with statistics
- [ ] Can navigate to all menu items:
  - [ ] Dashboard
  - [ ] Items
  - [ ] Scans
  - [ ] Users
  - [ ] Work Hours
  - [ ] Tipper Loads
  - [ ] Reports
- [ ] Can create a new item
- [ ] Can generate QR code for item
- [ ] Can scan QR code (if testing on phone)
- [ ] Real-time updates work (open two browsers, make change in one)
- [ ] Export to Excel works
- [ ] Export to PDF works
- [ ] Language switcher works (English/Arabic/Kurdish)

## Security Hardening ✅

- [ ] Changed default database password
- [ ] Changed admin user password (admin/admin123 → new password)
- [ ] Changed viewer user password (viewer/viewer123 → new password)
- [ ] Laravel .env has APP_DEBUG=false
- [ ] Laravel .env has APP_ENV=production
- [ ] Removed or disabled test users if not needed
- [ ] File permissions verified (755 for files, 775 for storage)
- [ ] Database backups configured (cron job set)
- [ ] SSH key-based authentication enabled (optional but recommended)
- [ ] Root login disabled (optional but recommended)

## Monitoring Setup ✅

- [ ] Database backup script tested: `./backup-db.sh`
- [ ] Database restore script tested (with test backup)
- [ ] Cron job for daily backups added: `sudo crontab -e`
- [ ] Know how to view logs:
  - [ ] Laravel: `tail -f /var/www/qr-system/backend-api/laravel-app/storage/logs/laravel.log`
  - [ ] Reverb: `tail -f /var/www/qr-system/backend-api/laravel-app/storage/logs/reverb.log`
  - [ ] Nginx: `tail -f /var/log/nginx/error.log`
- [ ] Know service management commands:
  - [ ] `sudo systemctl status laravel-app`
  - [ ] `sudo supervisorctl status laravel-reverb`
  - [ ] `sudo systemctl status nginx`

## Documentation ✅

- [ ] Read DEPLOYMENT_UBUNTU_20.04.md
- [ ] Passwords stored securely (password manager)
- [ ] Server access details documented:
  - Server IP: ___________________
  - Domain: ___________________
  - SSH User: ___________________
  - Database Name: ___________________
  - Database User: ___________________
- [ ] Backup location noted: /var/backups/qr-system
- [ ] Important file locations noted:
  - Laravel .env: /var/www/qr-system/backend-api/laravel-app/.env
  - React .env: /var/www/qr-system/.env
  - Nginx config: /etc/nginx/sites-available/qr-system

## Production Readiness ✅

- [ ] All test data removed or verified
- [ ] Real items/employees/machines added
- [ ] Users created for actual users
- [ ] User permissions verified
- [ ] Mobile app tested (if applicable)
- [ ] QR codes printed and attached to physical items
- [ ] Staff trained on using the system
- [ ] Backup/restore procedure documented
- [ ] Emergency contacts list created

## Optional Enhancements ✅

- [ ] Setup monitoring (Uptime Robot, Pingdom, etc.)
- [ ] Setup email notifications for errors
- [ ] Configure automated updates (unattended-upgrades)
- [ ] Add additional admin users
- [ ] Customize branding/logo
- [ ] Setup external backup (to S3, Dropbox, etc.)
- [ ] Configure CDN (Cloudflare)
- [ ] Setup log rotation
- [ ] Enable fail2ban for SSH protection

---

## Quick Reference

### Important Commands

**Restart All Services:**
```bash
sudo systemctl restart laravel-app
sudo supervisorctl restart laravel-reverb
sudo systemctl restart nginx
```

**View All Logs:**
```bash
# Laravel
tail -f /var/www/qr-system/backend-api/laravel-app/storage/logs/laravel.log

# Reverb (WebSocket)
tail -f /var/www/qr-system/backend-api/laravel-app/storage/logs/reverb.log

# Nginx
tail -f /var/log/nginx/error.log
```

**Backup Database:**
```bash
cd /var/www/qr-system
sudo ./backup-db.sh
```

**Check Service Status:**
```bash
sudo systemctl status laravel-app
sudo supervisorctl status laravel-reverb
sudo systemctl status nginx
sudo systemctl status mysql
```

### Important Files

- **Laravel Config:** `/var/www/qr-system/backend-api/laravel-app/.env`
- **React Config:** `/var/www/qr-system/.env`
- **Nginx Config:** `/etc/nginx/sites-available/qr-system`
- **Laravel Service:** `/etc/systemd/system/laravel-app.service`
- **Supervisor Config:** `/etc/supervisor/conf.d/laravel-reverb.conf`

### Emergency Contacts

- Server Provider Support: ___________________
- Domain Registrar Support: ___________________
- Database Admin: ___________________
- System Admin: ___________________

---

## Sign-off

**Deployment completed by:** ___________________

**Date:** ___________________

**System Status:** ☐ Development  ☐ Staging  ☐ Production

**Notes:**
___________________________________________________________________
___________________________________________________________________
___________________________________________________________________
