# Salon Management System - PHP Backend

## Setup Instructions for Hostinger

### 1. Database Setup

1. Log in to your Hostinger control panel
2. Go to **Databases** → **MySQL Databases**
3. Create a new database (note the database name)
4. Create a new database user (note the username and password)
5. Grant all privileges to the user for your database

### 2. Configuration

1. Edit `config.php` and update the following:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'your_database_name');  // Your Hostinger database name
   define('DB_USER', 'your_database_user');   // Your Hostinger database username
   define('DB_PASS', 'your_database_password'); // Your Hostinger database password
   define('APP_URL', 'https://yourdomain.com'); // Your domain
   ```

2. Change the JWT secret key:
   ```php
   define('JWT_SECRET', 'your-random-secret-key-here');
   ```

### 3. Import Database Schema

1. Access phpMyAdmin from your Hostinger control panel
2. Select your database
3. Go to the **Import** tab
4. Choose the `database.sql` file
5. Click **Go** to import

### 4. Upload Files

Upload all backend files to your Hostinger hosting:
- Upload to: `public_html/api/` or `public_html/backend/`
- Make sure the directory structure is maintained

### 5. File Permissions

Set proper permissions:
```bash
chmod 755 backend/
chmod 644 backend/*.php
chmod 755 backend/logs/
```

### 6. Test the API

Test the API endpoints:
- Login: `POST https://yourdomain.com/backend/api/auth.php?action=login`
- Dashboard: `GET https://yourdomain.com/backend/api/dashboard.php`

## API Endpoints

### Authentication
- `POST /api/auth.php?action=login` - Login
- `POST /api/auth.php?action=logout` - Logout
- `GET /api/auth.php?action=verify` - Verify session

### Appointments
- `GET /api/appointments.php` - Get all appointments
- `POST /api/appointments.php` - Create appointment
- `PUT /api/appointments.php?id={id}` - Update appointment
- `DELETE /api/appointments.php?id={id}` - Delete appointment

### Customers
- `GET /api/customers.php` - Get all customers
- `GET /api/customers.php?id={id}` - Get customer by ID
- `POST /api/customers.php` - Create customer
- `PUT /api/customers.php?id={id}` - Update customer
- `DELETE /api/customers.php?id={id}` - Delete customer

### Services
- `GET /api/services.php` - Get all services
- `POST /api/services.php` - Create service
- `PUT /api/services.php?id={id}` - Update service
- `DELETE /api/services.php?id={id}` - Delete service

### Expenses
- `GET /api/expenses.php` - Get all expenses
- `POST /api/expenses.php` - Create expense
- `PUT /api/expenses.php?id={id}` - Update expense
- `DELETE /api/expenses.php?id={id}` - Delete expense

### Staff
- `GET /api/staff.php` - Get all staff
- `POST /api/staff.php` - Create staff member
- `PUT /api/staff.php?id={id}` - Update staff member
- `DELETE /api/staff.php?id={id}` - Delete staff member

### Transactions
- `GET /api/transactions.php` - Get all transactions
- `POST /api/transactions.php` - Create transaction
- `PUT /api/transactions.php?id={id}` - Update transaction
- `DELETE /api/transactions.php?id={id}` - Delete transaction

### Dashboard
- `GET /api/dashboard.php` - Get dashboard statistics

### Settings
- `GET /api/settings.php` - Get all settings
- `GET /api/settings.php?key={key}` - Get specific setting
- `POST /api/settings.php` - Update settings

## Default Login Credentials

After importing the database:
- **Username:** admin
- **Password:** admin123

**⚠️ IMPORTANT: Change the default password immediately after setup!**

## Security Notes

1. Change the default admin password
2. Update JWT_SECRET in config.php
3. Enable HTTPS (SSL) on your domain
4. Regularly backup your database
5. Keep PHP and MySQL updated

## Troubleshooting

### Connection Issues
- Verify database credentials in `config.php`
- Check if database user has proper permissions
- Ensure database exists

### Permission Errors
- Check file permissions (755 for directories, 644 for files)
- Ensure logs directory is writable

### CORS Issues
- Verify `.htaccess` is uploaded
- Check if mod_rewrite is enabled on Hostinger

## Support

For issues, check:
1. Error logs in `backend/logs/error.log`
2. Hostinger error logs in control panel
3. PHP error logs
