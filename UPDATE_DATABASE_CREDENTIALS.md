# Update Database Credentials in All API Files

## ⚠️ IMPORTANT: Database Credentials

Based on your Hostinger setup, you need to update the database credentials in ALL API files.

## Current Credentials (Check Your Hostinger Panel)

From your image, I see:
- **Database Name:** `u897936987_magical` ✅
- **Username:** `u897936987_magical` (or `u897936987_salonmagic`?)
- **Password:** `SalonMagical2025` (or `Salon-magical@#!132`?)

## Files That Need Updating

All these files have database credentials that need to match your Hostinger setup:

1. `backend/api/auth.php`
2. `backend/api/customers.php`
3. `backend/api/staff.php`
4. `backend/api/services.php`
5. `backend/api/expenses.php`
6. `backend/api/appointments.php`
7. `backend/api/transactions.php`
8. `backend/api/dashboard.php`
9. `backend/api/settings.php`

## How to Update

In each file, find this section (around line 15-19):

```php
// Database configuration
$host = 'localhost';
$dbname = 'u897936987_magical';
$username = 'u897936987_salonmagic';  // ← UPDATE THIS
$password = 'Salon-magical@#!132';     // ← UPDATE THIS
```

**Replace with your actual Hostinger credentials:**
```php
// Database configuration
$host = 'localhost';
$dbname = 'u897936987_magical';
$username = 'u897936987_magical';      // ← Your actual username
$password = 'SalonMagical2025';        // ← Your actual password
```

## Quick Fix Script

I can update all files at once if you confirm:
1. **Database Username:** `u897936987_magical` or `u897936987_salonmagic`?
2. **Database Password:** `SalonMagical2025` or `Salon-magical@#!132`?

## After Updating Credentials

1. Upload all updated API files to Hostinger
2. Test login: `admin` / `admin123`
3. Try adding a customer/staff - should work now!
