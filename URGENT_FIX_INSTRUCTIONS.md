# 🚨 URGENT: Fix HTML Error - Step by Step

## The Problem
Multiple API endpoints are returning **HTML instead of JSON**. This means the PHP files on your server are outputting error pages.

## 🔍 Step 1: Diagnose the Issue

**Visit this URL in your browser:**
```
https://magical.logozodev.com/backend/diagnose_html_error.php
```

This will show you:
- Which endpoints are returning HTML
- What error messages are in the HTML
- Exact error details (Fatal error, Parse error, etc.)

## ✅ Step 2: Check What the Error Says

The diagnostic page will show you one of these errors:

### Error Type 1: "Headers already sent"
**Cause:** Whitespace or BOM before `<?php`  
**Fix:** 
1. Open the file in a text editor
2. Make sure line 1, column 1 is exactly `<?php` (no spaces, no BOM)
3. Save as UTF-8 without BOM
4. Re-upload to server

### Error Type 2: "Fatal error" or "Parse error"
**Cause:** PHP syntax error in the file  
**Fix:**
1. Check the error message - it will tell you which file and line
2. Fix the syntax error
3. Re-upload to server

### Error Type 3: "File not found" or 404
**Cause:** File not uploaded or wrong path  
**Fix:**
1. Verify file exists on server at: `public_html/backend/api/[filename].php`
2. Check file permissions (should be 644)

## 📤 Step 3: Upload ALL Updated Files

Upload these files to `public_html/backend/api/` on Hostinger:

**CRITICAL - Upload ALL of these:**
- ✅ `backend/api/auth.php`
- ✅ `backend/api/customers.php`
- ✅ `backend/api/staff.php`
- ✅ `backend/api/services.php`
- ✅ `backend/api/expenses.php`
- ✅ `backend/api/appointments.php`
- ✅ `backend/api/transactions.php`
- ✅ `backend/api/dashboard.php`
- ✅ `backend/api/settings.php`

## 🔧 Step 4: Verify File Format

**For each file, check:**

1. **File starts with `<?php`** (no spaces, no BOM)
2. **Encoding is UTF-8 without BOM**
3. **File permissions are 644**

**How to check encoding:**
- VS Code: Bottom right shows encoding
- Notepad++: Encoding menu → Convert to UTF-8 (without BOM)

## 🧪 Step 5: Test After Upload

1. **Visit diagnostic page again:**
   ```
   https://magical.logozodev.com/backend/diagnose_html_error.php
   ```

2. **All endpoints should show ✓ JSON** (not ✗ HTML)

3. **Test in your app** - errors should be gone

## 🐛 If Still Getting HTML

### Check 1: File Encoding
```bash
# On server, check file encoding
file -bi backend/api/customers.php
# Should show: text/x-php; charset=utf-8
```

### Check 2: Whitespace Before <?php
```bash
# On server, check first bytes
head -c 10 backend/api/customers.php | od -An -tx1
# Should show: 3c 3f 70 68 70 (which is "<?php")
# If you see EF BB BF before that = BOM problem
```

### Check 3: PHP Syntax
```bash
# On server, check PHP syntax
php -l backend/api/customers.php
# Should show: No syntax errors detected
```

## 📋 Quick Checklist

- [ ] Visited `diagnose_html_error.php` to see errors
- [ ] Identified which endpoints are failing
- [ ] Fixed file encoding (UTF-8 without BOM)
- [ ] Removed whitespace before `<?php`
- [ ] Uploaded ALL updated API files
- [ ] Verified file permissions (644)
- [ ] Tested diagnostic page again
- [ ] All endpoints now show ✓ JSON

## 🎯 Most Common Issue

**90% of the time, the issue is:**
- File has BOM (Byte Order Mark) before `<?php`
- OR whitespace/newline before `<?php`

**Solution:**
1. Open file in VS Code or Notepad++
2. Remove any content before `<?php`
3. Save as UTF-8 without BOM
4. Re-upload

## 💡 Pro Tip

Use the diagnostic page (`diagnose_html_error.php`) - it will tell you EXACTLY what's wrong with each endpoint!
