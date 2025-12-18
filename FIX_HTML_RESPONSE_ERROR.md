# Fix: "Server returned HTML instead of JSON" Error

## Problem

The server is returning HTML (likely a PHP error page or 404 page) instead of JSON. This happens when:
1. PHP fatal errors occur before try-catch blocks
2. Files don't exist (404 HTML page)
3. PHP errors are being displayed as HTML
4. Server configuration issues

## Fixes Applied

### 1. ✅ **Global Error Handlers** (FIXED)
- Added `set_error_handler()` in `config.php` to catch all PHP errors
- Added `set_exception_handler()` to catch uncaught exceptions
- All errors now return JSON instead of HTML

### 2. ✅ **Improved Output Buffering** (FIXED)
- Check if output buffering is already started
- Clear buffer before every JSON response
- Set Content-Type header explicitly

### 3. ✅ **Error Suppression** (FIXED)
- Added `ini_set('display_errors', 0)` in all API files
- Added `error_reporting(E_ALL)` but suppress display
- Errors are logged but not shown

### 4. ✅ **.htaccess Configuration** (FIXED)
- Created `backend/api/.htaccess` to suppress PHP errors
- Updated main `.htaccess` with proper PHP settings
- Ensures errors are logged, not displayed

## Files Updated

- ✅ `backend/config.php` - Added global error handlers
- ✅ `backend/api/staff.php` - Improved error handling
- ✅ `backend/api/customers.php` - Improved error handling
- ✅ `backend/api/services.php` - Improved error handling
- ✅ `backend/api/expenses.php` - Improved error handling
- ✅ `backend/api/appointments.php` - Improved error handling
- ✅ `backend/api/transactions.php` - Improved error handling
- ✅ `backend/api/dashboard.php` - Improved error handling
- ✅ `backend/api/auth.php` - Improved error handling
- ✅ `backend/.htaccess` - Updated PHP error settings
- ✅ `backend/api/.htaccess` - NEW - API-specific error handling

## How to Fix on Server

### Step 1: Upload All Files
Upload all the updated files to your server, especially:
- All `backend/api/*.php` files
- `backend/config.php`
- `backend/.htaccess`
- `backend/api/.htaccess` (NEW FILE - important!)

### Step 2: Verify File Structure
Make sure your server has this structure:
```
public_html/
  backend/
    api/
      staff.php
      customers.php
      services.php
      expenses.php
      appointments.php
      transactions.php
      dashboard.php
      auth.php
    config.php
    database.php
    .htaccess
    api/
      .htaccess  ← NEW FILE
```

### Step 3: Check File Permissions
On Hostinger, make sure:
- PHP files: `644` or `755`
- `.htaccess` files: `644`

### Step 4: Test Directly
Visit in browser:
```
https://magical.logozodev.com/backend/test_api.php
```

This should return JSON. If it returns HTML, there's still a configuration issue.

### Step 5: Check Server Logs
On Hostinger:
1. Go to Control Panel → Error Logs
2. Or check: `backend/logs/error.log`
3. Look for PHP errors

## Common Causes

### Cause 1: File Not Found (404)
**Symptom:** HTML 404 page
**Solution:** 
- Verify all files are uploaded
- Check file paths are correct
- Make sure `backend/api/.htaccess` exists

### Cause 2: PHP Fatal Error
**Symptom:** HTML error page with PHP error
**Solution:**
- Check error logs
- Verify database connection works
- Make sure all required files exist

### Cause 3: Missing .htaccess
**Symptom:** PHP errors showing as HTML
**Solution:**
- Upload `backend/api/.htaccess`
- Make sure `.htaccess` files are in correct locations

### Cause 4: Wrong File Paths
**Symptom:** "File not found" errors
**Solution:**
- Verify `require_once` paths are correct
- Check if files exist on server

## Quick Test

After uploading, test this URL directly:
```
https://magical.logozodev.com/backend/api/staff.php
```

**Expected:** JSON response (even if error, should be JSON)
**If HTML:** The `.htaccess` files aren't working or files aren't uploaded

## Debugging Steps

1. **Open Browser DevTools (F12)**
2. **Go to Network tab**
3. **Try to add staff/customer**
4. **Click on the request**
5. **Check Response tab** - See what HTML is being returned
6. **Look for:**
   - PHP error messages
   - 404 Not Found
   - File path errors
   - Database connection errors

## If Still Getting HTML

1. **Check if files exist on server**
2. **Verify `.htaccess` files are uploaded**
3. **Check Hostinger error logs**
4. **Test `test_api.php` directly**
5. **Share the actual HTML response** from Network tab

The key fix is the `backend/api/.htaccess` file - make sure it's uploaded!

