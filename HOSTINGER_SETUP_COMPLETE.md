# Hostinger Database Setup - Complete Guide

## ✅ Database Configuration

**Database Name:** `u897936987_magical`  
**Username:** `u897936987_salonmagic`  
**Password:** `Salon-magical@#!132`  
**Host:** `localhost`

## 📋 Step-by-Step Setup

### Step 1: Import Database Schema

1. Go to **Hostinger Control Panel** → **phpMyAdmin**
2. Select database: `u897936987_magical`
3. Click **Import** tab
4. Choose file: `backend/database.sql`
5. Click **Go**

This will create all tables with the correct structure.

### Step 2: Verify Tables Created

After import, verify these tables exist:
- ✅ `users` (with admin user)
- ✅ `customers`
- ✅ `services` (with sample services)
- ✅ `staff` (with sample staff)
- ✅ `appointments`
- ✅ `transactions`
- ✅ `expenses`
- ✅ `sms_templates`
- ✅ `settings` (with default settings)

### Step 3: Upload Backend Files

Upload these files to `public_html/backend/` on Hostinger:

**Required Files:**
```
backend/
  ├── config.php          ✅ (Database credentials configured)
  ├── database.php        ✅
  ├── .htaccess           ✅ (Error suppression)
  ├── database.sql        ✅ (Your exact table structure)
  ├── api/
  │   ├── .htaccess       ✅ (NEW - Critical for JSON responses)
  │   ├── auth.php        ✅
  │   ├── customers.php   ✅
  │   ├── services.php    ✅
  │   ├── staff.php       ✅
  │   ├── appointments.php ✅
  │   ├── expenses.php    ✅
  │   ├── transactions.php ✅
  │   ├── dashboard.php   ✅
  │   └── settings.php    ✅
  └── helpers/
      └── auth.php        ✅
```

### Step 4: File Permissions

On Hostinger, set permissions:
- PHP files: `644`
- `.htaccess` files: `644`
- `logs/` directory: `755` (create if doesn't exist)

### Step 5: Test Database Connection

Visit: `https://magical.logozodev.com/backend/test_api.php`

**Expected Result:** JSON showing all tests passing

## 🔍 Table Structure Verification

### Customers Table
```sql
- id (INT, PRIMARY KEY)
- name (VARCHAR(100))
- phone (VARCHAR(20))
- email (VARCHAR(100))
- address (TEXT)
- loyalty_points (INT, DEFAULT 0)
- total_visits (INT, DEFAULT 0)      ← Important!
- total_spent (DECIMAL(10,2), DEFAULT 0.00)  ← Important!
```

### Staff Table
```sql
- id (INT, PRIMARY KEY)
- name (VARCHAR(100))
- phone (VARCHAR(20))
- email (VARCHAR(100))
- role (VARCHAR(50))
- nic (VARCHAR(20))
- address (TEXT)
- commission (DECIMAL(5,2), DEFAULT 0.00)
- total_earnings (DECIMAL(10,2), DEFAULT 0.00)
- is_active (BOOLEAN, DEFAULT TRUE)
```

### Appointments Table
```sql
- id (INT, PRIMARY KEY)
- customer_id (INT, FOREIGN KEY)
- customer_name (VARCHAR(100))
- phone (VARCHAR(20))
- service_id (INT, FOREIGN KEY)
- service_name (VARCHAR(100))
- staff_id (INT, FOREIGN KEY)
- staff_name (VARCHAR(100))
- date (DATE)
- time (TIME)
- status (ENUM: pending, confirmed, updated, completed, cancelled)
- notes (TEXT)
```

### Expenses Table
```sql
- id (INT, PRIMARY KEY)
- date (DATE)
- description (VARCHAR(255))
- category (ENUM: Needs, Wants, Savings)
- amount (DECIMAL(10,2))
- notes (TEXT)
```

## ✅ API Endpoints Verified

All API endpoints now match your exact table structure:

1. **Customers API** (`/api/customers.php`)
   - ✅ INSERT includes `total_visits` and `total_spent`
   - ✅ SELECT returns all fields correctly

2. **Staff API** (`/api/staff.php`)
   - ✅ INSERT includes all fields
   - ✅ SELECT returns `total_earnings`, `commission`, `is_active`

3. **Services API** (`/api/services.php`)
   - ✅ INSERT includes `category`, `duration`, `description`, `is_active`

4. **Appointments API** (`/api/appointments.php`)
   - ✅ INSERT includes all foreign keys and names
   - ✅ Properly links to customers, services, staff

5. **Expenses API** (`/api/expenses.php`)
   - ✅ INSERT includes `category` (Needs/Wants/Savings)
   - ✅ Includes `notes` field

6. **Transactions API** (`/api/transactions.php`)
   - ✅ INSERT includes all fields
   - ✅ Generates unique `transaction_id`

## 🔧 Default Login Credentials

After importing database:
- **Username:** `admin`
- **Password:** `admin123`

⚠️ **Change this password immediately after first login!**

## 🚨 Critical Files for Data Insertion

Make sure these files are uploaded correctly:

1. **`backend/api/.htaccess`** - Prevents PHP errors from showing HTML
2. **`backend/config.php`** - Has correct database credentials
3. **`backend/database.php`** - Properly handles connection errors
4. **All `backend/api/*.php` files** - Have output buffering and error handling

## 🧪 Testing Data Insertion

### Test 1: Add Customer
1. Login as admin
2. Go to Customers page
3. Click "Add Customer"
4. Fill: Name, Phone (required)
5. Click "Create Customer"
6. **Check:** Should see success message
7. **Verify:** Check phpMyAdmin → `customers` table

### Test 2: Add Staff
1. Go to Staff page
2. Click "Add Staff"
3. Fill: Name, Phone (required)
4. Click "Create Staff"
5. **Check:** Should see success message
6. **Verify:** Check phpMyAdmin → `staff` table

### Test 3: Add Service
1. Go to Services page
2. Click "Add Service"
3. Fill: Name, Price, Category (required)
4. Click "Create Service"
5. **Check:** Should see success message
6. **Verify:** Check phpMyAdmin → `services` table

### Test 4: Add Appointment
1. Go to Appointments page
2. Click "Add Appointment"
3. Fill all required fields
4. Click "Create Appointment"
5. **Check:** Should see success message
6. **Verify:** Check phpMyAdmin → `appointments` table

## 🐛 Troubleshooting

### If data still doesn't insert:

1. **Check Browser Console (F12)**
   - Look for API errors
   - Check Network tab for failed requests

2. **Check Server Error Logs**
   - Hostinger Control Panel → Error Logs
   - Or: `backend/logs/error.log`

3. **Test API Directly**
   - Visit: `https://magical.logozodev.com/backend/test_api.php`
   - Should return JSON (not HTML)

4. **Verify Database Connection**
   - Check `backend/config.php` has correct credentials
   - Test connection in phpMyAdmin

5. **Check File Permissions**
   - All PHP files should be readable (644)
   - `.htaccess` files should exist

## ✅ All Files Updated

- ✅ `backend/database.sql` - Your exact table structure
- ✅ `backend/api/customers.php` - Includes `total_visits` and `total_spent`
- ✅ `backend/api/staff.php` - All fields correct
- ✅ `backend/api/services.php` - All fields correct
- ✅ `backend/api/appointments.php` - All fields correct
- ✅ `backend/api/expenses.php` - Category enum correct
- ✅ `backend/api/transactions.php` - All fields correct
- ✅ Frontend components - Map database fields correctly

## 🎯 Next Steps

1. **Import `backend/database.sql`** in phpMyAdmin
2. **Upload all backend files** to Hostinger
3. **Test login** with admin/admin123
4. **Try adding data** - should work now!
5. **Check phpMyAdmin** to verify data is being inserted

All code is now configured for your exact Hostinger database structure!

