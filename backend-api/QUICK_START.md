# Quick Start Guide

## Step-by-Step Setup

### 1. Install Prerequisites

Download and install:
- **XAMPP** (includes PHP, MySQL, Apache): https://www.apachefriends.org/
- **Composer**: https://getcomposer.org/download/

### 2. Start XAMPP

Open XAMPP Control Panel and start:
- Apache
- MySQL

### 3. Create Database

1. Open browser and go to: http://localhost/phpmyadmin
2. Click "New" in the left sidebar
3. Database name: `qr_system`
4. Click "Create"

### 4. Install Laravel

Open terminal/command prompt in the `backend-api` folder and run:

```bash
composer create-project laravel/laravel .
```

Wait for installation to complete (may take a few minutes).

### 5. Configure Environment

Copy the `.env.example` file to `.env`:

```bash
copy .env.example .env
```

Edit `.env` file and update:
```
DB_DATABASE=qr_system
DB_USERNAME=root
DB_PASSWORD=
```

Generate application key:
```bash
php artisan key:generate
```

### 6. Install JWT Authentication

```bash
composer require tymon/jwt-auth
php artisan vendor:publish --provider="Tymon\JWTAuth\Providers\LaravelServiceProvider"
php artisan jwt:secret
```

### 7. Copy Files to Laravel

After Laravel is installed, copy the files:

1. **Migrations**: Copy files from `migrations/` to `database/migrations/`
2. **Models**: Copy files from `models/` to `app/Models/`
3. **Controllers**: Copy files from `controllers/` to `app/Http/Controllers/`
4. **Routes**: Replace contents of `routes/api.php` with contents from `routes.php`
5. **Seeder**: Copy `DatabaseSeeder.php` to `database/seeders/DatabaseSeeder.php`

### 8. Configure CORS

Edit `config/cors.php` and update:

```php
'paths' => ['api/*'],
'allowed_origins' => ['http://localhost:3000'],
```

Or install and configure Laravel Sanctum/CORS package:

```bash
composer require fruitcake/laravel-cors
```

### 9. Configure Auth Guard

Edit `config/auth.php`:

```php
'defaults' => [
    'guard' => 'api',
    'passwords' => 'users',
],

'guards' => [
    'api' => [
        'driver' => 'jwt',
        'provider' => 'users',
    ],
],
```

### 10. Run Migrations

```bash
php artisan migrate
```

### 11. Seed Database

```bash
php artisan db:seed
```

This creates:
- Admin user: username=`admin`, password=`admin123`
- Viewer user: username=`viewer`, password=`viewer123`
- Sample items for testing

### 12. Start the Server

```bash
php artisan serve
```

The API is now running at: **http://localhost:8000**

### 13. Test the API

You can test with Postman or your browser:

#### Test Login:
```
POST http://localhost:8000/api/login
Body (JSON):
{
  "username": "admin",
  "password": "admin123"
}
```

You should receive a JWT token in the response.

#### Test Get Items (requires token):
```
GET http://localhost:8000/api/items
Headers:
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

## Troubleshooting

### Error: "could not find driver"
1. Locate your `php.ini` file (usually in XAMPP/php folder)
2. Find and uncomment: `;extension=pdo_mysql` → `extension=pdo_mysql`
3. Restart Apache in XAMPP

### Error: "Access denied"
Check your database credentials in `.env` file

### Error: "Class not found"
Run: `composer dump-autoload`

### Port 8000 already in use
Use a different port: `php artisan serve --port=8001`

## Next Steps

After backend is running:
1. Update the React frontend to use the API
2. Test all CRUD operations
3. Deploy when ready

## Default API Endpoints

All endpoints are prefixed with `/api/`

### Authentication:
- POST `/login` - Login
- POST `/register` - Register
- POST `/logout` - Logout (requires auth)
- GET `/user` - Get current user (requires auth)

### Items:
- GET `/items` - Get all items
- POST `/items` - Create item
- GET `/items/{id}` - Get single item
- PUT `/items/{id}` - Update item
- DELETE `/items/{id}` - Delete item

And many more... see `routes.php` for full list.
