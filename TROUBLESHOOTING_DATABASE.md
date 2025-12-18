# 🔧 Database Connection Troubleshooting

## Current Error
"Database connection error" - Still occurring after credential update

## 🔍 Diagnostic Steps

### Step 1: Test Database Connection

Visit this URL to get detailed error information:
```
https://magical.logozodev.com/backend/api/test_db_simple.php
```

This will show:
- Exact error message
- Error code
- Connection details
- Suggestions based on error type

### Step 2: Common Error Codes & Solutions

#### Error Code 2002: "Can't connect to MySQL server"
**Problem:** Cannot reach the MySQL server

**Solutions:**
1. **Check Remote MySQL Access:**
   - Go to Hostinger Control Panel
   - Find "Remote MySQL" or "MySQL Access Hosts"
   - Add your server's IP address or allow `%` (all hosts)
   - Save and wait 5-10 minutes for changes to propagate

2. **Try Alternative Host:**
   - Current: `srv1099.hstgr.io`
   - Alternative: `185.232.14.103` (IP address)
   - Update in all API files if needed

3. **Check Firewall:**
   - Ensure port 3306 is not blocked
   - Contact Hostinger support if needed

#### Error Code 1045: "Access denied"
**Problem:** Wrong username or password

**Solutions:**
1. **Verify Credentials in Hostinger:**
   - Go to MySQL Databases section
   - Check username: `u897936987_magical`
   - Check password: `SalonMagical2025`
   - Reset password if needed

2. **Check for Special Characters:**
   - Password might have special characters that need escaping
   - Try resetting password to a simpler one temporarily

#### Error Code 1049: "Unknown database"
**Problem:** Database doesn't exist

**Solutions:**
1. **Verify Database Name:**
   - Go to Hostinger Control Panel
   - Check exact database name: `u897936987_magical`
   - Note: No spaces, exact spelling

2. **Create Database if Missing:**
   - Create new database if it doesn't exist
   - Import `database.sql` file

### Step 3: Verify Files Are Uploaded

Make sure all API files are uploaded with **correct credentials**:

**Files to check:**
- `backend/api/bootstrap.php`
- `backend/api/auth.php`
- `backend/api/customers.php`
- `backend/api/staff.php`
- `backend/api/services.php`
- `backend/api/expenses.php`
- `backend/api/appointments.php`
- `backend/api/transactions.php`
- `backend/api/dashboard.php`
- `backend/api/settings.php`

**Each file should have:**
```php
$host = 'srv1099.hstgr.io';
$port = '3306';
$dbname = 'u897936987_magical';
$username = 'u897936987_magical';
$password = 'SalonMagical2025';
```

### Step 4: Test Connection Directly

**Option 1: Use test_db_simple.php**
Visit: `https://magical.logozodev.com/backend/api/test_db_simple.php`

**Option 2: Use test_connection.php**
Visit: `https://magical.logozodev.com/backend/api/test_connection.php`

Both should return detailed JSON with error information.

---

## 🚨 Quick Fixes to Try

### Fix 1: Enable Remote MySQL Access

1. Login to Hostinger Control Panel
2. Go to "MySQL Databases"
3. Find "Remote MySQL" or "Access Hosts"
4. Add: `%` (allows all hosts) OR your server's IP
5. Save and wait 5-10 minutes

### Fix 2: Try IP Address Instead of Hostname

If `srv1099.hstgr.io` doesn't work, try the IP address:

Update all API files:
```php
$host = '185.232.14.103';  // Instead of srv1099.hstgr.io
```

### Fix 3: Check Database User Permissions

1. Go to Hostinger MySQL Databases
2. Check user: `u897936987_magical`
3. Ensure it has permissions for database: `u897936987_magical`
4. Grant all privileges if needed

### Fix 4: Verify Database Exists

1. Go to phpMyAdmin
2. Check if database `u897936987_magical` exists
3. If not, create it or import `database.sql`

---

## 📋 Checklist

- [ ] All API files uploaded with correct credentials
- [ ] Remote MySQL access enabled in Hostinger
- [ ] Database `u897936987_magical` exists
- [ ] User `u897936987_magical` has permissions
- [ ] Tested with `test_db_simple.php` to see exact error
- [ ] Checked Hostinger error logs

---

## 🔍 Next Steps

1. **Upload `test_db_simple.php`** to `public_html/backend/api/`
2. **Visit the test URL** to see exact error
3. **Share the error details** so we can fix the specific issue

The test file will show exactly what's wrong with the connection!
