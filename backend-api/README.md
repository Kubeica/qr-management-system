# QR Management System - Laravel Backend API

This is the backend API for the QR Management System, built with Laravel and MySQL.

## Prerequisites

Before setting up the backend, ensure you have the following installed:

- **PHP >= 8.1** (Download from https://www.php.net/downloads)
- **Composer** (Download from https://getcomposer.org/download/)
- **MySQL/MariaDB** (Download XAMPP from https://www.apachefriends.org/ for easy setup)

## Setup Instructions

### 1. Install Laravel

Open a terminal in the `backend-api` folder and run:

```bash
composer create-project laravel/laravel .
```

This will install Laravel in the current directory.

### 2. Configure Database

1. Start your MySQL server (if using XAMPP, start Apache and MySQL from the control panel)

2. Create a database named `qr_system`:
   - Open phpMyAdmin (http://localhost/phpmyadmin)
   - Click "New" to create a database
   - Name it `qr_system`
   - Click "Create"

3. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

4. Edit the `.env` file and update database settings:
   ```
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=qr_system
   DB_USERNAME=root
   DB_PASSWORD=
   ```

### 3. Install JWT Authentication

```bash
composer require tymon/jwt-auth
php artisan vendor:publish --provider="Tymon\JWTAuth\Providers\LaravelServiceProvider"
php artisan jwt:secret
```

### 4. Copy Migration Files

Copy all migration files from the `migrations` folder to `database/migrations/`

### 5. Copy Model Files

Copy all model files from the `models` folder to `app/Models/`

### 6. Copy Controller Files

Copy all controller files from the `controllers` folder to `app/Http/Controllers/`

### 7. Copy Routes

Replace the contents of `routes/api.php` with the contents of `routes.php` file

### 8. Run Migrations

```bash
php artisan migrate
```

This will create all the necessary tables in your database.

### 9. Start the Server

```bash
php artisan serve
```

The API will be available at: http://localhost:8000

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login
- `POST /api/logout` - Logout
- `GET /api/user` - Get current user

### Items (Machines, Employees, Tools, Tippers)
- `GET /api/items` - Get all items
- `GET /api/items/{id}` - Get single item
- `POST /api/items` - Create item
- `PUT /api/items/{id}` - Update item
- `DELETE /api/items/{id}` - Delete item
- `GET /api/items/type/{type}` - Get items by type

### Users
- `GET /api/users` - Get all users (admin only)
- `POST /api/users` - Create user (admin only)
- `PUT /api/users/{id}` - Update user (admin only)
- `DELETE /api/users/{id}` - Delete user (admin only)

### Scans
- `GET /api/scans` - Get all scans
- `POST /api/scans` - Create scan
- `GET /api/scans/today` - Get today's scans
- `GET /api/scans/item/{number}` - Get scans by item number

### Work Hours
- `GET /api/work-hours` - Get all work hours
- `POST /api/work-hours` - Create work hours entry
- `GET /api/work-hours/today` - Get today's work hours
- `GET /api/work-hours/item/{number}` - Get work hours by item number
- `GET /api/work-hours/date-range` - Get work hours by date range

### Tipper Loads
- `GET /api/tipper-loads` - Get all tipper loads
- `POST /api/tipper-loads` - Create tipper load
- `GET /api/tipper-loads/today` - Get today's tipper loads
- `GET /api/tipper-loads/tipper/{number}` - Get loads by tipper number
- `GET /api/tipper-loads/date-range` - Get loads by date range
- `GET /api/tipper-loads/summary` - Get tipper loads summary

## Testing the API

You can test the API using:
- **Postman** (https://www.postman.com/downloads/)
- **Thunder Client** (VS Code extension)
- Or the built-in frontend application

## CORS Configuration

The API is configured to accept requests from `http://localhost:3000` (React frontend).

If you need to change this, edit `config/cors.php` or add to `.env`:
```
FRONTEND_URL=http://localhost:3000
```

## Troubleshooting

### Error: "could not find driver"
Install PHP MySQL extension:
- Edit `php.ini`
- Uncomment: `;extension=pdo_mysql` → `extension=pdo_mysql`
- Restart your web server

### Error: "Access denied for user"
Check your MySQL credentials in `.env` file

### Error: "Class 'XXX' not found"
Run: `composer dump-autoload`

## Next Steps

After the backend is running:
1. Update the React frontend to use the API instead of IndexedDB
2. Test all CRUD operations
3. Deploy to a production server when ready
