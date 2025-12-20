# Standalone PHP Files - Quick Reference

## 📦 Created Files (9 Total)

```
backend/
├── customers_standalone.php        [✅ Ready]
├── staff_standalone.php            [✅ Ready]
├── services_standalone.php         [✅ Ready]
├── appointments_standalone.php     [✅ Ready]
├── expenses_standalone.php         [✅ Ready]
├── transactions_standalone.php     [✅ Ready]
├── auth_standalone.php             [✅ Ready]
├── dashboard_standalone.php        [✅ Ready]
├── settings_standalone.php         [✅ Ready]
└── .htaccess_standalone_migration  [✅ Ready - for URL rewriting]
```

## 🚀 Quick Start (3 Steps)

### Step 1: Choose Your Approach

**Option A: Keep Old URLs (No React Changes Needed)**
```bash
# Copy .htaccess to enable rewrites
cp backend/.htaccess_standalone_migration backend/.htaccess

# Your React code will continue to work as-is:
fetch('/api/customers.php')  ✅ Will work
```

**Option B: Use New Direct URLs (Requires React Changes)**
```javascript
// Update React API calls:
fetch('/backend/customers_standalone.php')  ✅ Direct link
```

### Step 2: Upload Files to Hostinger
Upload all 9 `*_standalone.php` files to your `/backend/` folder

### Step 3: Test
```bash
curl http://yoursite.com/api/customers.php    # If using .htaccess
# OR
curl http://yoursite.com/backend/customers_standalone.php  # Direct
```

## 📋 File Breakdown

| File | Methods | Purpose |
|------|---------|---------|
| `customers_standalone.php` | GET, POST, PUT, DELETE | Customer management |
| `staff_standalone.php` | GET, POST, PUT, DELETE | Staff management |
| `services_standalone.php` | GET, POST, PUT, DELETE | Service management |
| `appointments_standalone.php` | GET, POST, PUT, DELETE | Appointment booking |
| `expenses_standalone.php` | GET, POST, PUT, DELETE | Expense tracking |
| `transactions_standalone.php` | GET, POST, PUT, DELETE | Transaction history |
| `auth_standalone.php` | POST, GET | Login, Logout, Verify |
| `dashboard_standalone.php` | GET | Statistics & analytics |
| `settings_standalone.php` | GET, POST, PUT | App configuration |

## 🔄 HTTP Methods

```php
// GET - Retrieve data
GET /customers_standalone.php
GET /customers_standalone.php?id=1
GET /customers_standalone.php?search=john

// POST - Create new record
POST /customers_standalone.php
Body: {"name":"John","phone":"1234567890"}

// PUT - Update record
PUT /customers_standalone.php?id=1
Body: {"name":"Jane"}

// DELETE - Remove record
DELETE /customers_standalone.php?id=1
```

## 📊 JSON Response Format

### Success
```json
{
    "success": true,
    "data": [...],
    "message": "Operation successful"
}
```

### Error
```json
{
    "success": false,
    "message": "Error description"
}
```

## 🔐 Features

✅ No framework dependencies  
✅ Direct SQL queries  
✅ PDO database access  
✅ Prepared statements (SQL injection safe)  
✅ JSON-only responses  
✅ Error handling  
✅ React compatible  
✅ Hostinger ready  
✅ Production grade  

## 📝 Key Parameters

### Customers
```
GET: ?search=text, ?id=1
POST: name*, phone*, email, address, loyalty_points, total_visits, total_spent
PUT: ?id=1 with any updateable fields
```

### Staff
```
GET: ?search=text, ?id=1
POST: name*, phone*, email, role, nic, address, commission, is_active
PUT: ?id=1 with any updateable fields
```

### Services
```
GET: ?search=text, ?category=text, ?id=1
POST: name*, price*, category, duration, description, is_active
PUT: ?id=1 with any updateable fields
```

### Appointments
```
GET: ?date=YYYY-MM-DD, ?filter=today|upcoming|completed, ?status=pending, ?id=1
POST: clientName*, phone*, date*, time*, service*, staff*, status*
PUT: ?id=1 with any updateable fields
```

### Expenses
```
GET: ?start_date, ?end_date, ?category, ?id=1
POST: date*, description*, amount*, category, notes
PUT: ?id=1 with any updateable fields
```

### Transactions
```
GET: ?type=income|expense, ?start_date, ?end_date, ?search=text, ?id=1
POST: type*, amount*, customer_id, staff_id, service_id, description, payment_method
PUT: ?id=1 (description, amount, payment_method only)
```

### Auth
```
POST: ?action=login  Body: {username*, password*}
POST: ?action=logout
GET:  ?action=verify
```

### Dashboard
```
GET: Returns monthlyRevenue, monthlyExpenses, netIncome, todayAppointments, 
     totalCustomers, totalStaff, weeklyRevenue, serviceDistribution
```

### Settings
```
GET: ?key=setting_name (optional)
POST/PUT: {key*, value*} or multiple {key1: val1, key2: val2}
```

## 🛠️ Installation Options

### Option 1: Zero Changes (Recommended)
```bash
# 1. Copy .htaccess
cp backend/.htaccess_standalone_migration backend/.htaccess

# 2. Upload all *_standalone.php files
# 3. Done! Your React code works as-is
```

### Option 2: Direct URLs
```bash
# 1. Upload all *_standalone.php files
# 2. Update React API calls to use new paths
# 3. Example change:
#    OLD: fetch('/api/customers.php')
#    NEW: fetch('/customers_standalone.php')
```

### Option 3: Replace Old Files
```bash
# 1. Backup old files
cp -r backend/api backend/api_backup

# 2. Copy standalone files over old ones
cp backend/customers_standalone.php backend/api/customers.php
cp backend/staff_standalone.php backend/api/staff.php
# ... etc for all files

# 3. Done! Old URLs still work
```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| 404 Not Found | Check .htaccess is in `/backend/`, not root |
| 405 Method Not Allowed | Verify HTTP method (GET/POST/PUT/DELETE) |
| Database Error | Check credentials in file, MySQL running |
| CORS Error | Add CORS headers to standalone file if cross-origin |
| File Not Found | Ensure all *_standalone.php files uploaded |

## 📞 Support

All files are production-ready and include:
- Error logging
- SQL injection protection
- Proper HTTP status codes
- JSON error messages
- Comment documentation

## ✨ Summary

9 standalone PHP files that:
- Work independently
- Return same JSON format
- Compatible with React
- Ready for Hostinger
- No framework needed
- Pure PHP + PDO
- Production grade
