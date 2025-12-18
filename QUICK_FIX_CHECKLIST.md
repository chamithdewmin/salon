# Quick Fix Checklist - HTML Error

## ✅ Immediate Actions

### Step 1: Upload All Updated Files
Upload these files to `public_html/backend/api/` on Hostinger:

- ✅ `backend/api/auth.php`
- ✅ `backend/api/customers.php`
- ✅ `backend/api/staff.php`
- ✅ `backend/api/services.php`
- ✅ `backend/api/expenses.php`
- ✅ `backend/api/appointments.php`
- ✅ `backend/api/transactions.php`
- ✅ `backend/api/dashboard.php`
- ✅ `backend/api/settings.php` ← **CRITICAL - Just updated!**

### Step 2: Verify File Encoding
**IMPORTANT:** All files must be:
- UTF-8 encoding
- NO BOM (Byte Order Mark)
- NO whitespace before `<?php`

**How to check:**
1. Open file in text editor (VS Code, Notepad++)
2. Check encoding: Should be "UTF-8" (NOT "UTF-8 with BOM")
3. First line must be exactly: `<?php` (no spaces, no newlines before)

### Step 3: Test Endpoints
Visit: `https://magical.logozodev.com/backend/test_endpoints.php`

This will show which endpoints return HTML vs JSON.

### Step 4: Check Specific Endpoint
If you know which endpoint is failing, test it directly:

**Example - Test Customers API:**
```
https://magical.logozodev.com/backend/api/customers.php
```

**Expected:** JSON response
**If HTML:** Check the HTML content for error messages

## 🔍 Common Issues

### Issue 1: Whitespace Before `<?php`
**Symptom:** "Headers already sent" error
**Fix:** File must start with `<?php` on line 1, column 1

### Issue 2: BOM (Byte Order Mark)
**Symptom:** JSON parsing fails
**Fix:** Save file as UTF-8 without BOM

### Issue 3: Old File Not Uploaded
**Symptom:** Still using old `require_once` pattern
**Fix:** Upload the new version with direct PDO

### Issue 4: File Permissions
**Symptom:** 403 Forbidden or 500 errors
**Fix:** Set file permissions to 644

## 🧪 Debug Steps

1. **Open Browser DevTools (F12)**
2. **Go to Network tab**
3. **Try the action that fails** (e.g., add customer)
4. **Click on the failed request**
5. **Check Response tab** - See what HTML is returned
6. **Look for:**
   - PHP error messages
   - "Headers already sent"
   - "Fatal error"
   - "Parse error"
   - File path errors

## ✅ Verification

After uploading, verify:

1. ✅ All files uploaded to correct location
2. ✅ File encoding is UTF-8 without BOM
3. ✅ No whitespace before `<?php`
4. ✅ File permissions are 644
5. ✅ Test endpoint returns JSON (not HTML)

## 🚨 If Still Failing

1. **Check Hostinger Error Logs**
   - Control Panel → Error Logs
   - Look for PHP errors

2. **Test File Directly**
   - Visit the PHP file URL
   - See what it returns

3. **Check `.htaccess`**
   - Make sure `backend/api/.htaccess` exists
   - Should suppress PHP errors

4. **Share Error Details**
   - Copy the HTML response from Network tab
   - Share the error message

All files now use the **exact same pattern** as your working contact form!
