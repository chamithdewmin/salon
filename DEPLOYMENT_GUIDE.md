# Complete Deployment Guide for Hostinger

## 📦 Files to Upload to Hostinger

### 1. **Backend API Files** (Required - Upload to `/public_html/backend/api/`)

Upload these files to: `public_html/backend/api/`

```
backend/api/
├── .htaccess                    ✅ REQUIRED - API security & CORS
├── bootstrap.php                ✅ REQUIRED - Global error handler
├── auth.php                     ✅ REQUIRED - Authentication
├── customers.php                ✅ REQUIRED - Customer management
├── staff.php                    ✅ REQUIRED - Staff management
├── services.php                 ✅ REQUIRED - Services management
├── expenses.php                 ✅ REQUIRED - Expenses tracking
├── appointments.php              ✅ REQUIRED - Appointments
├── transactions.php              ✅ REQUIRED - Transactions
├── dashboard.php                ✅ REQUIRED - Dashboard stats
├── settings.php                 ✅ REQUIRED - Settings
└── test_connection.php          ⚠️ OPTIONAL - For testing DB connection
```

**Total: 12 files** (11 required + 1 optional test file)

---

### 2. **Backend Configuration Files** (Required - Upload to `/public_html/backend/`)

Upload these files to: `public_html/backend/`

```
backend/
├── .htaccess                    ✅ REQUIRED - CORS & PHP settings
└── config.php                   ⚠️ OPTIONAL - May not be used (API files have direct DB config)
```

**Total: 2 files** (1 required + 1 optional)

---

### 3. **Frontend Build Files** (Required - Upload to `/public_html/`)

**First, build the React app:**
```bash
npm run build
```

This creates a `dist/` folder. Upload **ALL contents** of `dist/` to: `public_html/`

```
dist/
├── index.html                   ✅ REQUIRED - Main HTML file
├── assets/
│   ├── index-*.css              ✅ REQUIRED - Styles
│   ├── index-*.js               ✅ REQUIRED - Main JavaScript
│   ├── react-vendor-*.js        ✅ REQUIRED - React libraries
│   └── *.png                    ✅ REQUIRED - Images/assets
└── ... (all other files)        ✅ REQUIRED - All build files
```

**Upload the ENTIRE `dist/` folder contents** to `public_html/`

---

### 4. **Root .htaccess** (Optional - Upload to `/public_html/`)

If you have a root `.htaccess` file, upload it to: `public_html/`

```
.htaccess                        ⚠️ OPTIONAL - Root rewrite rules
```

---

### 5. **Database SQL File** (Required - Import via phpMyAdmin)

**DO NOT upload to web server.** Import via Hostinger phpMyAdmin:

```
backend/database.sql              ✅ REQUIRED - Database schema
```

**Import via:** Hostinger Control Panel → phpMyAdmin → Import SQL file

---

## 📋 Complete Upload Checklist

### Step 1: Upload Backend API Files

**Location:** `public_html/backend/api/`

- [ ] `backend/api/.htaccess`
- [ ] `backend/api/bootstrap.php` ⭐ **CRITICAL - Must be uploaded first**
- [ ] `backend/api/auth.php`
- [ ] `backend/api/customers.php`
- [ ] `backend/api/staff.php`
- [ ] `backend/api/services.php`
- [ ] `backend/api/expenses.php`
- [ ] `backend/api/appointments.php`
- [ ] `backend/api/transactions.php`
- [ ] `backend/api/dashboard.php`
- [ ] `backend/api/settings.php`
- [ ] `backend/api/test_connection.php` (optional, for testing)

### Step 2: Upload Backend Configuration

**Location:** `public_html/backend/`

- [ ] `backend/.htaccess`

### Step 3: Build and Upload Frontend

**Build React app:**
```bash
cd D:\salon
npm run build
```

**Location:** `public_html/` (root)

- [ ] Upload **ALL contents** of `dist/` folder
- [ ] `index.html`
- [ ] `assets/` folder (all files)

### Step 4: Import Database

**Via phpMyAdmin:**
- [ ] Import `backend/database.sql`
- [ ] Verify tables are created
- [ ] Verify admin user exists (username: `admin`, password: `admin123`)

---

## 🔧 File Permissions

Set these permissions on Hostinger:

- **PHP files:** `644` (readable by web server)
- **Directories:** `755` (executable by web server)
- **.htaccess files:** `644`

---

## ✅ Post-Upload Verification

### 1. Test Database Connection

Visit: `https://magical.logozodev.com/backend/api/test_connection.php`

**Expected:** JSON response (not HTML)

### 2. Test API Endpoints

Visit each endpoint:
- `https://magical.logozodev.com/backend/api/dashboard.php`
- `https://magical.logozodev.com/backend/api/customers.php`
- `https://magical.logozodev.com/backend/api/staff.php`

**Expected:** JSON response (even if empty data)

### 3. Test Frontend

Visit: `https://magical.logozodev.com/`

**Expected:**
- React app loads
- No console errors
- Login works (username: `admin`, password: `admin123`)

---

## 📁 Complete File Structure on Hostinger

After upload, your Hostinger structure should look like:

```
public_html/
├── index.html                    (from dist/)
├── assets/                        (from dist/)
│   ├── *.css
│   ├── *.js
│   └── *.png
├── .htaccess                      (optional root .htaccess)
└── backend/
    ├── .htaccess                  (backend .htaccess)
    └── api/
        ├── .htaccess              (API .htaccess)
        ├── bootstrap.php          ⭐ CRITICAL
        ├── auth.php
        ├── customers.php
        ├── staff.php
        ├── services.php
        ├── expenses.php
        ├── appointments.php
        ├── transactions.php
        ├── dashboard.php
        ├── settings.php
        └── test_connection.php    (optional)
```

---

## 🚨 Critical Notes

1. **bootstrap.php MUST be uploaded** - All API files depend on it
2. **File encoding:** All PHP files must be UTF-8 without BOM
3. **No whitespace before `<?php`** - Check all PHP files
4. **Upload .htaccess files** - They're critical for CORS and error handling
5. **Build frontend first** - Run `npm run build` before uploading
6. **Database credentials** - Already configured in API files (no need to change)

---

## 🔍 Quick Verification Commands

After upload, test these URLs:

```bash
# Test database connection
curl https://magical.logozodev.com/backend/api/test_connection.php

# Test dashboard API
curl https://magical.logozodev.com/backend/api/dashboard.php

# Test customers API
curl https://magical.logozodev.com/backend/api/customers.php
```

All should return JSON (not HTML).

---

## 📝 Summary

**Files to Upload:**
- ✅ 11 API PHP files + bootstrap.php (12 files total)
- ✅ 2 .htaccess files (backend and api)
- ✅ Entire `dist/` folder contents (frontend build)
- ✅ Database SQL (import via phpMyAdmin, not upload)

**Total Upload Size:** ~2-5 MB (depending on frontend build)

**Upload Method:** Use FTP/SFTP or Hostinger File Manager

---

## 🎯 Deployment Order

1. **Upload backend files first** (API + .htaccess)
2. **Test API endpoints** (verify JSON responses)
3. **Build frontend** (`npm run build`)
4. **Upload frontend** (dist/ contents)
5. **Test complete application**

---

**All files are ready for deployment!** 🚀
