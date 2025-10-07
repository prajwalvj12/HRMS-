# ⚠️ IMPORTANT: Session & Database Issues

## Issue 1: No Leave Requests Showing

**Cause**: Database is EMPTY - no users or leave requests exist

**Solution**: 
1. Sign up for new accounts (database was recreated)
2. Apply for leave as Employee
3. Then check Manager dashboard

---

## Issue 2: Tab Refresh Changes Account

**Cause**: localStorage is SHARED across all tabs in same browser

**This is NOT a bug - it's how browsers work!**

When you login:
- Auth token → localStorage
- ALL tabs in same browser → same localStorage
- Refresh any tab → uses current token

---

## ✅ SOLUTION: Test with Different Sessions

### Option 1: Two Different Browsers (BEST)
```
Browser 1 (Chrome):     Employee Account
Browser 2 (Firefox):    Manager Account
```
✅ Completely separate sessions
✅ Can use both simultaneously

### Option 2: Normal + Incognito
```
Normal Chrome:          Employee Account  
Incognito Chrome:       Manager Account
```
✅ Separate localStorage
✅ Works perfectly

### Option 3: Chrome Profiles
```
Chrome Profile 1:       Employee Account
Chrome Profile 2:       Manager Account
```
✅ Like having two different browsers

---

## 🚀 Quick Test Steps

### Step 1: Set Up Browsers
- Open Chrome (for Employee)
- Open Firefox or Chrome Incognito (for Manager)

### Step 2: Create Accounts
**In Chrome:**
1. Go to http://localhost:3000/auth/signup
2. Create Employee account

**In Firefox/Incognito:**
1. Go to http://localhost:3000/auth/signup  
2. Create Manager account

### Step 3: Test Leave Flow
**In Chrome (Employee):**
1. Apply for leave
2. See it in "My Leaves"

**In Firefox/Incognito (Manager):**
1. Go to Manager Dashboard
2. See pending approval with employee name!

---

## ❌ What NOT to Do

- Don't use multiple tabs in same browser
- Don't expect different sessions in same browser
- Don't refresh and expect to stay in different account

---

## 📝 Remember

**Same Browser = Same Session**

If you MUST use same browser:
1. Logout first
2. Login with other account
3. But you lose first session

---

**This is standard web behavior, not a bug!**
