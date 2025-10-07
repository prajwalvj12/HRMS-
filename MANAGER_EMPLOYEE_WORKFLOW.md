# Manager-Employee Workflow Guide

## ✅ What's Been Fixed

### 1. Manager-Employee Relationship
- **Database**: Added proper manager-employee relationships using `reportingManagerId`
- **Backend API**: Managers now only see leave requests from their direct reports
- **Signup Flow**: Employees can now select their reporting manager during signup

### 2. Real Data Flow
- Leave requests from employees are now properly linked to their managers
- No more dummy data - everything is pulled from the database
- Managers see only their team's pending approvals

---

## 🧪 Test the Complete Flow

### Step 1: Create a Manager Account

1. Go to: `http://localhost:3000/auth/signup`
2. Fill in the form:
   - **First Name**: Michael
   - **Last Name**: Scott
   - **Email**: michael@company.com
   - **Employee ID**: MGR001
   - **Role**: **Manager** ← Important!
   - **Department**: Sales
   - **Designation**: Regional Manager
   - **Password**: password123
   - **Confirm Password**: password123
3. Click "Create Account"
4. You'll be redirected to the Manager Dashboard

### Step 2: Create an Employee Account

1. **Open a different browser** (or incognito window)
2. Go to: `http://localhost:3000/auth/signup`
3. Fill in the form:
   - **First Name**: Jim
   - **Last Name**: Halpert
   - **Email**: jim@company.com
   - **Employee ID**: EMP005
   - **Role**: **Employee** ← Important!
   - **Department**: Sales
   - **Designation**: Sales Representative
   - **Reporting Manager**: **Select "Michael Scott (MGR001)"** ← This links them!
   - **Password**: password123
   - **Confirm Password**: password123
4. Click "Create Account"
5. You'll be redirected to the Employee Dashboard

### Step 3: Submit a Leave Request (as Employee)

1. In the Employee browser, go to "Leave Management" or `/dashboard/employee/leaves`
2. Click "Apply for Leave"
3. Fill in:
   - **Leave Type**: Sick Leave
   - **Start Date**: Tomorrow
   - **End Date**: Day after tomorrow
   - **Reason**: "Medical appointment"
4. Click "Submit"

### Step 4: Approve Leave Request (as Manager)

1. Switch to the Manager browser
2. Refresh the Manager Dashboard (`/dashboard/manager`)
3. **You should now see**:
   - **Pending Approvals**: 1 (showing Jim's leave request)
   - The request will show:
     - Employee: Jim Halpert
     - Type: SICK - 2 days
     - Dates: (the dates you selected)
     - Reason: Medical appointment
4. Click "View All" or "Approve" to process the request

---

## 📊 Current Test Data

### Managers
1. **John Doe** (john@company.com) - EMP002
2. **Bb Cc** (b@company.com) - EMP004

### Employees (Assigned to Bb Cc)
1. **Jane Smith** (jane.smith@company.com) - EMP001
2. **Aa Bb** (a@company.com) - EMP003

### Existing Leave Requests
- 4 pending leave requests from Jane Smith and Aa Bb
- Manager Bb Cc (b@company.com) can see all of them in their dashboard

---

## 🔍 How It Works Now

### Before (Broken):
```
Employee submits leave → Saved to database
                      → NO manager link
                      → ALL managers see ALL leaves
```

### After (Fixed):
```
Employee submits leave → Saved to database
                      → Linked to their reportingManagerId
                      → ONLY their manager sees it in pending approvals
```

### Database Structure:
```
User Table:
├── id
├── reportingManagerId → Links to manager's id
├── subordinates → List of employees reporting to this manager

Leave Table:
├── id
├── userId → Links to the employee who created it
└── When fetching, backend filters by userId.reportingManagerId
```

---

## 🎯 Quick Test Right Now

Want to see it working immediately?

### Option A: Test with Existing Data

1. **Sign in as Manager**: `b@company.com` / `password123`
   - Go to: `http://localhost:3000/auth/signin`
   - You should see **4 pending approvals** from Jane Smith and Aa Bb

2. **Sign in as Employee** (different browser): `a@company.com` / `password123`
   - Submit a new leave request
   - Switch back to manager browser and refresh
   - You should see the new request appear!

### Option B: Create Fresh Test Accounts

Follow Steps 1-4 above to create completely new manager and employee accounts with a proper relationship.

---

## ✨ Key Features Now Working

1. ✅ **Manager Selection During Signup**: Employees can choose their manager
2. ✅ **Filtered Approvals**: Managers only see their team's leave requests
3. ✅ **Real-time Updates**: Refresh the dashboard to see new requests
4. ✅ **No More Dummy Data**: All data comes from the database
5. ✅ **Proper Relationships**: Database maintains manager-employee hierarchy

---

## 🔧 Technical Changes Made

### Backend (`/backend/src/routes/leave.routes.ts`)
```typescript
// Old: Show all pending leaves
where: { status: "PENDING" }

// New: Filter by manager's team
if (userRole === "MANAGER") {
  whereClause.user = {
    reportingManagerId: userId, // Only show this manager's team
  };
}
```

### Frontend (`/frontend/app/auth/signup/page.tsx`)
- Added manager dropdown for employees
- Fetches available managers from `/api/auth/managers`
- Sends `reportingManagerId` during signup

### Backend (`/backend/src/routes/auth.routes.ts`)
- Added public `/api/auth/managers` endpoint
- Updated signup to accept and save `reportingManagerId`

---

## 🎓 Understanding the Flow

```
┌─────────────┐
│   Manager   │
│  (Michael)  │
└──────┬──────┘
       │ reportingManagerId
       ├─────────────┬─────────────┐
       ▼             ▼             ▼
  ┌────────┐   ┌────────┐   ┌────────┐
  │Employee│   │Employee│   │Employee│
  │  (Jim) │   │ (Pam)  │   │(Dwight)│
  └────────┘   └────────┘   └────────┘

When Jim submits a leave:
1. Leave.userId = Jim's ID
2. Jim.reportingManagerId = Michael's ID
3. Michael's dashboard queries:
   "Show me leaves where user.reportingManagerId = Michael's ID"
4. Result: Michael sees Jim's (and Pam's and Dwight's) leaves only!
```

---

## 🚀 Next Steps

1. Test the complete flow with new accounts
2. Verify managers only see their team's requests
3. Test approval/rejection functionality
4. Add more team members to test scalability

The system is now fully connected and working as expected! 🎉
