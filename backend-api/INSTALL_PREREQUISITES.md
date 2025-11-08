# Install Prerequisites for Laravel Backend

You need to install PHP, MySQL, and Composer before we can set up the Laravel backend.

## Option 1: Install XAMPP (Recommended - Easiest)

XAMPP includes PHP, MySQL, and Apache in one package.

### Step 1: Download XAMPP
1. Go to: https://www.apachefriends.org/download.html
2. Download the latest version for Windows (PHP 8.1 or higher)
3. Run the installer

### Step 2: Install XAMPP
1. Choose components:
   - ✅ Apache
   - ✅ MySQL
   - ✅ PHP
   - ✅ phpMyAdmin
   - ❌ Other components (optional)

2. Install to: `C:\xampp` (recommended default location)

3. Complete the installation

### Step 3: Add PHP to System PATH
1. Open "Environment Variables":
   - Press Windows + R
   - Type: `sysdm.cpl` and press Enter
   - Click "Environment Variables" button

2. Under "System variables", find and select "Path"
3. Click "Edit"
4. Click "New"
5. Add: `C:\xampp\php`
6. Click "OK" on all windows

7. **Close and reopen** your terminal/command prompt for changes to take effect

### Step 4: Verify PHP Installation
Open a **NEW** command prompt and run:
```bash
php --version
```

You should see something like: `PHP 8.1.x`

## Step 5: Install Composer

### Download Composer
1. Go to: https://getcomposer.org/download/
2. Click "Composer-Setup.exe" for Windows
3. Run the installer

### Install Composer
1. The installer will detect your PHP installation
2. If it asks for PHP location, point it to: `C:\xampp\php\php.exe`
3. Complete the installation
4. Composer will be added to PATH automatically

### Verify Composer Installation
Open a **NEW** command prompt and run:
```bash
composer --version
```

You should see something like: `Composer version 2.x.x`

## Step 6: Start XAMPP Services

1. Open "XAMPP Control Panel" (search in Start menu)
2. Start these services:
   - ✅ Apache
   - ✅ MySQL

## Step 7: Create Database

1. Open your browser
2. Go to: http://localhost/phpmyadmin
3. Click "New" in the left sidebar
4. Database name: `qr_system`
5. Collation: `utf8mb4_unicode_ci`
6. Click "Create"

## Next Steps

After installing these prerequisites:

1. **Close your current terminal/command prompt**
2. **Open a NEW terminal** (this is important for PATH changes to take effect)
3. Let me know and I'll continue with the Laravel installation

## Troubleshooting

### PHP command not found
- Make sure you added `C:\xampp\php` to your PATH
- **Close and reopen** your terminal
- Try running from a **new** command prompt window

### Composer command not found
- Reinstall Composer
- Make sure you completed the Composer installation
- **Reopen** your terminal

### MySQL won't start in XAMPP
- Check if another MySQL service is running
- Change MySQL port in XAMPP config if needed

## Alternative: Install Separately

If you don't want to use XAMPP, you can install:
1. **PHP**: Download from https://windows.php.net/download/
2. **MySQL**: Download from https://dev.mysql.com/downloads/mysql/
3. **Composer**: Download from https://getcomposer.org/

But XAMPP is **much easier** for local development.

---

**Once you have everything installed, let me know and I'll automatically set up the Laravel backend for you!**
