# Debugging Database Insert Issues

## Common Issues and Solutions

### 1. **Authentication/Session Issues**

**Problem:** Backend requires authentication but session isn't being maintained.

**Check:**
- Open browser DevTools (F12) → Network tab
- Try to add a customer/service/appointment
- Look at the API request:
  - Status code: If it's `401 Unauthorized`, the session expired
  - Check if cookies are being sent (Application tab → Cookies)

**Solution:**
- Make sure you're logged in first
- Check if `PHPSESSID` cookie is being set after login
- Verify session is working: Visit `https://magical.logozodev.com/backend/api/auth.php?action=verify`

### 2. **CORS Issues**

**Problem:** Browser blocking requests due to CORS policy.

**Check:**
- Open DevTools → Console
- Look for CORS errors like: "Access to fetch at '...' from origin '...' has been blocked by CORS policy"

**Solution:**
- CORS headers are configured in `backend/config.php` and `backend/.htaccess`
- Make sure both files are uploaded to the server
- Clear browser cache and try again

### 3. **Database Connection Issues**

**Problem:** Database credentials are incorrect or database doesn't exist.

**Check:**
- Verify database credentials in `backend/config.php`:
  - `DB_NAME`: `u897936987_magical`
  - `DB_USER`: `u897936987_salonmagic`
  - `DB_PASS`: `Salon-magical@#!132`
- Check if database exists in phpMyAdmin
- Check if tables exist (customers, services, appointments, etc.)

**Solution:**
- Import `backend/database.sql` in phpMyAdmin
- Verify all tables are created

### 4. **API Endpoint Issues**

**Problem:** Wrong API endpoint or missing `.php` extension.

**Check:**
- Open DevTools → Network tab
- Check the request URL:
  - Should be: `https://magical.logozodev.com/backend/api/customers.php`
  - NOT: `https://magical.logozodev.com/backend/api/customers`

**Solution:**
- All API endpoints should have `.php` extension
- Check `src/services/api.js` - all endpoints should end with `.php`

### 5. **Data Format Issues**

**Problem:** Frontend sending data in wrong format.

**Check:**
- Open DevTools → Network tab → Click on the failed request
- Go to "Payload" or "Request" tab
- Verify the JSON structure matches what backend expects

**Example for Customer:**
```json
{
  "name": "John Doe",
  "phone": "0771234567",
  "email": "john@example.com"
}
```

**Example for Service:**
```json
{
  "name": "Haircut",
  "price": 500,
  "category": "Hair"
}
```

### 6. **Error Messages Not Showing**

**Problem:** Errors are being caught but not displayed to user.

**Check:**
- Open DevTools → Console tab
- Look for error messages starting with "API Call Error:"
- Check the error message for details

**Solution:**
- Errors should now be logged in console
- Check browser console for detailed error messages

## Step-by-Step Debugging

1. **Test Login First:**
   ```
   POST https://magical.logozodev.com/backend/api/auth.php?action=login
   Body: {"username":"admin","password":"admin123"}
   ```
   - Should return `{"success": true, "user": {...}}`
   - Check if `PHPSESSID` cookie is set

2. **Test API Endpoint Directly:**
   - Open browser and visit: `https://magical.logozodev.com/backend/api/customers.php`
   - Should return JSON (may show 401 if not logged in, but connection should work)

3. **Check Database:**
   - Go to phpMyAdmin
   - Select database `u897936987_magical`
   - Check if tables exist
   - Try inserting a row manually to test database connection

4. **Check Server Logs:**
   - On Hostinger, check error logs
   - Path: `backend/logs/error.log` (if configured)

5. **Test with Postman/curl:**
   ```bash
   # First login
   curl -X POST https://magical.logozodev.com/backend/api/auth.php?action=login \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"admin123"}' \
     -c cookies.txt
   
   # Then create customer (use cookie from login)
   curl -X POST https://magical.logozodev.com/backend/api/customers.php \
     -H "Content-Type: application/json" \
     -d '{"name":"Test User","phone":"0771234567"}' \
     -b cookies.txt
   ```

## Quick Fixes

### If nothing is working:

1. **Clear browser cache and cookies**
2. **Logout and login again**
3. **Check browser console for errors**
4. **Verify backend files are uploaded correctly**
5. **Verify database is imported**
6. **Check file permissions on server (should be 644 for PHP files)**

### If you see "Unauthorized" errors:

1. Make sure you're logged in
2. Check if session cookie is being sent
3. Try logging out and logging in again
4. Check if `session_start()` is being called in backend files

### If you see "Method not allowed":

1. Check if the HTTP method matches (GET, POST, PUT, DELETE)
2. Verify the endpoint URL is correct
3. Check `.htaccess` file is in the backend directory

## Testing Checklist

- [ ] Database imported successfully
- [ ] Backend files uploaded to `public_html/backend/`
- [ ] Can login successfully
- [ ] Session cookie is set after login
- [ ] API endpoints return JSON (even if error)
- [ ] No CORS errors in console
- [ ] Network requests show correct status codes
- [ ] Error messages are visible in console

