# Testing Guide - CoreShift HRMS

## ✅ Database Fixed!

The database tables have been created and are now ready to use.

---

## 🔐 Multi-Account Testing

### Problem: Can't test Employee and Manager simultaneously

**Why this happens:**
- Browser localStorage is **shared across all tabs**
- When you login, the auth token is stored in localStorage
- Opening a new tab uses the same localStorage, so you're still logged in

**Solution: Use Different Methods**

### Method 1: Use Different Browsers (RECOMMENDED)
- **Browser 1 (Chrome)**: Login as Employee
- **Browser 2 (Firefox/Safari)**: Login as Manager
- ✅ Each browser has separate localStorage
- ✅ Can test both roles simultaneously

### Method 2: Use Incognito/Private Windows
- **Normal Window**: Login as Employee
- **Incognito Window**: Login as Manager
- ✅ Incognito has separate localStorage
- ✅ Can test both roles simultaneously

### Method 3: Manual Logout (Same Browser)
1. Login as Employee in Tab 1
2. Open Tab 2, go to signin page
3. Click **"Logout & Sign in as Different User"** (yellow warning box)
4. Now login as Manager
5. Switch between tabs
- ⚠️ Only one session active at a time

---

## 🧪 How to Test Leave Requests Flow

### Step 1: Create Accounts

**Account 1 - Employee:**
1. Go to: http://localhost:3000/auth/signup
2. Fill in details:
   - Email: employee@test.com
   - Password: Test1234
   - First Name: John
   - Last Name: Doe
   - Employee ID: EMP001
   - Department: Engineering
   - **Role: EMPLOYEE**

**Account 2 - Manager:**
1. Go to: http://localhost:3000/auth/signup
2. Fill in details:
   - Email: manager@test.com
   - Password: Test1234
   - First Name: Jane
   - Last Name: Smith
   - Employee ID: MGR001
   - Department: Engineering
   - **Role: MANAGER**

### Step 2: Apply for Leave (As Employee)

**Use Browser 1 or Normal Window:**
1. Login with employee@test.com
2. Go to: http://localhost:3000/dashboard/employee/leaves
3. Click "Apply Leave"
4. Fill in:
   - Leave Type: CASUAL
   - Start Date: Tomorrow
   - End Date: 3 days from now
   - Reason: "Family vacation"
5. Click "Submit Request"
6. ✅ You should see "Leave request submitted successfully"

### Step 3: View Request (As Manager)

**Use Browser 2 or Incognito Window:**
1. Login with manager@test.com
2. Go to: http://localhost:3000/dashboard/manager
3. **You should see:**
   - "Pending Approvals" count: 1
   - In the "Pending Approvals" card:
     - Employee name: John Doe
     - Leave type: CASUAL
     - Days: 3 days
     - Dates: (your selected dates)
     - Reason: "Family vacation"
   - Approve/Reject buttons

### Step 4: Approve Leave (As Manager)
1. Click "Approve" button
2. ✅ Leave status changes to APPROVED

### Step 5: Verify (As Employee)
1. Switch to Browser 1/Normal Window
2. Refresh the page
3. Go to "Leave History" tab
4. ✅ Your leave should show status: APPROVED

---

## 🎯 Quick Test Checklist

- [ ] Can create Employee account
- [ ] Can create Manager account  
- [ ] Employee can apply for leave
- [ ] Leave appears in Manager dashboard
- [ ] Manager dashboard shows correct count
- [ ] Manager dashboard shows employee name
- [ ] Manager dashboard shows real dates
- [ ] Manager can approve leave
- [ ] Employee sees approved status

---

## 🔍 Troubleshooting

### Issue: "Leave not showing in Manager dashboard"
**Solutions:**
1. Make sure both accounts are created
2. Refresh the Manager dashboard page
3. Check browser console for errors (F12)
4. Verify backend is running: http://localhost:5000/health

### Issue: "Can't login with second account"
**Solutions:**
1. Use different browser/incognito window
2. OR click "Logout & Sign in as Different User" on signin page
3. Clear browser localStorage (F12 > Application > Local Storage > Clear)

### Issue: "Database error"
**Solutions:**
1. Check backend logs for errors
2. Verify database exists: `ls backend/dev.db`
3. Check tables exist: `sqlite3 backend/dev.db ".tables"`

---

## 📱 Browser Recommendations

**Best for Multi-Account Testing:**
1. Chrome + Firefox
2. Chrome + Safari  
3. Chrome + Chrome Incognito
4. Firefox + Firefox Private

**Not Recommended:**
- Multiple tabs in same browser (same localStorage)
- Multiple windows in same browser (same localStorage)

---

## 🎉 Expected Behavior

✅ **Employee Dashboard:**
- Can apply for leave
- Can see leave status (Pending/Approved/Rejected)
- Can see leave balance
- Can chat with AI assistant

✅ **Manager Dashboard:**
- Can see all pending leave requests
- Shows actual employee names from database
- Shows real dates and reasons
- Can approve/reject requests
- Dynamic count updates

✅ **Real-time:**
- Leave requests appear immediately
- No hardcoded mock data
- All data from SQLite database

---

**Happy Testing! 🚀**
