# Existing Test Users

## Current Users in Database

### 1. Jane Smith (Employee)
- **Email**: jane.smith@company.com
- **Employee ID**: EMP001
- **Role**: EMPLOYEE
- **Password**: password123 (default test password)
- **Dashboard**: http://localhost:3000/dashboard/employee

### 2. John Doe (Manager)
- **Email**: john@company.com
- **Employee ID**: EMP002
- **Role**: MANAGER
- **Password**: password123 (default test password)
- **Dashboard**: http://localhost:3000/dashboard/manager

---

## Creating New Test Users

To create a new user, use **unique** values:

### Example: New Employee
```
First Name: Alice
Last Name: Johnson
Email: alice@company.com
Employee ID: EMP003
Role: Employee
Department: Engineering
Designation: Senior Developer
Password: password123
```

### Example: New HR User
```
First Name: Bob
Last Name: Williams
Email: bob@company.com
Employee ID: EMP004
Role: HR
Department: Human Resources
Designation: HR Manager
Password: password123
```

---

## Quick Sign-Up Tips

✅ **DO**:
- Use a unique email address
- Use a unique Employee ID (EMP003, EMP004, etc.)
- Use at least 8 characters for password

❌ **DON'T**:
- Reuse existing emails (jane.smith@company.com, john@company.com)
- Reuse existing Employee IDs (EMP001, EMP002)
- Use passwords shorter than 8 characters

---

## Testing Multi-Role Workflows

1. **Chrome/Safari**: Sign in as Employee (jane.smith@company.com)
2. **Firefox/Incognito**: Sign in as Manager (john@company.com)
3. Create leave request as Employee
4. Approve as Manager

