# Quick Installation Guide

## Step-by-Step Setup

### 1. Create Database in Hostinger

1. Login to Hostinger hPanel
2. Go to **Databases** → **MySQL Databases**
3. Click **Create Database**
4. Note down:
   - Database Name: `u123456789_salon` (example)
   - Database Username: `u123456789_admin` (example)
   - Database Password: (the one you set)

### 2. Import SQL File

1. In hPanel, go to **Databases** → **phpMyAdmin**
2. Select your database from left sidebar
3. Click **Import** tab
4. Choose `database.sql` file
5. Click **Go**

### 3. Configure Backend

Edit `config.php`:

```php
// Replace these with your Hostinger database details
define('DB_HOST', 'localhost');
define('DB_NAME', 'u123456789_salon');        // Your database name
define('DB_USER', 'u123456789_admin');        // Your database username  
define('DB_PASS', 'your_password_here');      // Your database password
define('APP_URL', 'https://yourdomain.com');  // Your domain
```

### 4. Upload Files

Using File Manager or FTP:

1. Upload entire `backend` folder to `public_html/backend/`
2. Or upload to `public_html/api/` if you prefer

### 5. Test Installation

Visit in browser:
```
https://yourdomain.com/backend/api/dashboard.php
```

Should return JSON (may show error if not logged in, but connection should work).

### 6. Update Frontend API URL

In your React app, update `src/services/api.js`:

```javascript
const API_BASE_URL = 'https://yourdomain.com/backend/api';
```

## Default Login

- Username: `admin`
- Password: `admin123`

**Change this immediately after first login!**

## File Structure

```
backend/
├── config.php          # Database configuration
├── database.php        # Database connection class
├── database.sql         # SQL schema file
├── .htaccess          # Apache configuration
├── api/
│   ├── auth.php
│   ├── appointments.php
│   ├── customers.php
│   ├── services.php
│   ├── expenses.php
│   ├── staff.php
│   ├── transactions.php
│   ├── dashboard.php
│   └── settings.php
├── helpers/
│   └── auth.php
└── logs/               # Error logs (auto-created)
```

## Done!

Your backend is now ready. Connect your React frontend to these API endpoints.
