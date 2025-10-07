# Manager-Employee Relationship in Database

## 📋 Database Schema Definition

### **Prisma Schema** (`backend/prisma/schema.prisma`)

```prisma
model User {
  id                String      @id @default(uuid())
  email             String      @unique
  role              Role        @default(EMPLOYEE)
  
  // ... other fields ...
  
  // 🔑 KEY FIELD: Stores the manager's UUID
  reportingManagerId String?
  
  // 🔗 SELF-REFERENTIAL RELATIONS
  reportingManager  User?       @relation("ManagerEmployee", fields: [reportingManagerId], references: [id])
  subordinates      User[]      @relation("ManagerEmployee")
  
  // ... other relations ...
}
```

---

## 🎯 How It Works

### 1. **The Foreign Key: `reportingManagerId`**

This field stores the **manager's user ID** (UUID):

| Employee      | reportingManagerId (stores manager's ID) |
|---------------|------------------------------------------|
| Jane Smith    | `a191359f-3e7f-4348-94d2-8f8e2f00faa0`  |
| Aa Bb         | `a191359f-3e7f-4348-94d2-8f8e2f00faa0`  |
| Cc Dd         | `a191359f-3e7f-4348-94d2-8f8e2f00faa0`  |
| Dd Ee         | `a191359f-3e7f-4348-94d2-8f8e2f00faa0`  |
| Bb Cc (MGR)   | `null` (managers have no manager)        |
| John Doe (MGR)| `null` (managers have no manager)        |

---

### 2. **The Relations: Bi-directional Access**

#### **From Employee → Get Manager** (Many-to-One)
```prisma
reportingManager User? @relation("ManagerEmployee")
```

**Example Usage:**
```typescript
// Get employee with their manager
const employee = await prisma.user.findUnique({
  where: { id: "employee-id" },
  include: { reportingManager: true }
});

console.log(employee.reportingManager.firstName); // "Bb"
console.log(employee.reportingManager.lastName);  // "Cc"
```

#### **From Manager → Get Team** (One-to-Many)
```prisma
subordinates User[] @relation("ManagerEmployee")
```

**Example Usage:**
```typescript
// Get manager with their team
const manager = await prisma.user.findUnique({
  where: { id: "manager-id" },
  include: { subordinates: true }
});

console.log(manager.subordinates.length); // 4
manager.subordinates.forEach(emp => {
  console.log(emp.firstName, emp.lastName);
});
```

---

## 🏢 Your Current Organizational Structure

```
COMPANY ROOT
│
├── 👤 Manager: Bb Cc (EMP004)
│   └── b@company.com
│   └── Team of 4:
│       ├── Jane Smith (EMP001) - jane.smith@company.com
│       ├── Aa Bb (EMP003) - a@company.com
│       ├── Cc Dd (EMP005) - c@company.com
│       └── Dd Ee (EMP006) - d@company.com
│
└── 👤 Manager: John Doe (EMP002)
    └── john@company.com
    └── Team of 0:
        └── (No employees assigned)
```

---

## 🔍 Database Field Mapping

### **In the Database Table:**

| id (UUID)          | firstName | lastName | role     | reportingManagerId      |
|--------------------|-----------|----------|----------|-------------------------|
| 9f479097-b512...   | Jane      | Smith    | EMPLOYEE | a191359f-3e7f-4348...   |
| a42b0856-57f3...   | John      | Doe      | MANAGER  | **NULL**                |
| c5ed35f9-e0b7...   | Aa        | Bb       | EMPLOYEE | a191359f-3e7f-4348...   |
| **a191359f-3e7f...**| **Bb**   | **Cc**   | **MANAGER** | **NULL**              |
| 25f184fd-3d55...   | Cc        | Dd       | EMPLOYEE | a191359f-3e7f-4348...   |
| 2ac2c3c0-9d52...   | Dd        | Ee       | EMPLOYEE | a191359f-3e7f-4348...   |

**Note:** The `reportingManagerId` of employees points to **Bb Cc's** user ID (`a191359f-3e7f-4348...`)

---

## 🔧 How It's Used in the Application

### 1. **During Sign-Up** (`backend/src/routes/auth.routes.ts`)

```typescript
router.post("/signup", async (req, res) => {
  const data = SignUpSchema.parse(req.body);
  
  const user = await prisma.user.create({
    data: {
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role,
      reportingManagerId: data.reportingManagerId, // 👈 Assigned here!
      // ... other fields
    }
  });
});
```

### 2. **Fetching Team Members** (`backend/src/routes/user.routes.ts`)

```typescript
router.get("/team/members", authenticate, async (req, res) => {
  const userId = req.user.userId;
  
  // Find all users where reportingManagerId = current user's ID
  const teamMembers = await prisma.user.findMany({
    where: {
      reportingManagerId: userId, // 👈 Filter by manager
    }
  });
  
  res.json({ teamMembers });
});
```

### 3. **Filtering Leave Approvals** (`backend/src/routes/leave.routes.ts`)

```typescript
router.get("/pending-approvals", authenticate, async (req, res) => {
  const userId = req.user.userId;
  
  const leaves = await prisma.leave.findMany({
    where: {
      status: "PENDING",
      user: {
        reportingManagerId: userId, // 👈 Only show team's leaves
      }
    },
    include: { user: true }
  });
  
  res.json({ success: true, data: leaves });
});
```

---

## 🎯 Key Benefits of This Design

✅ **Self-Referential Relationship**: Clean, normalized design  
✅ **Bi-directional Access**: Easy to query both ways (manager→team, employee→manager)  
✅ **Scalable**: Supports multiple managers and teams  
✅ **Flexible**: Can easily change reporting relationships  
✅ **Efficient**: Single table, simple joins  

---

## 📊 How to Check Manager Assignments

### **Via Prisma Studio** (GUI)
```bash
cd backend
npx prisma studio
# Visit http://localhost:5555
# Click on "User" table
# Look at "reportingManagerId" column
```

### **Via Terminal** (SQL)
```bash
cd backend
sqlite3 dev.db "
  SELECT 
    e.firstName as Employee,
    e.employeeId as EmpID,
    m.firstName as Manager,
    m.employeeId as MgrID
  FROM User e
  LEFT JOIN User m ON e.reportingManagerId = m.id
  ORDER BY m.firstName, e.firstName;
"
```

### **Via Prisma Client** (Node.js)
```javascript
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get all managers with their teams
const managers = await prisma.user.findMany({
  where: { role: 'MANAGER' },
  include: {
    subordinates: {
      select: { firstName: true, lastName: true, employeeId: true }
    }
  }
});
```

---

## 🔐 Security Note

The backend **automatically filters** data based on manager relationships:

- Managers can only see **their team's** leave requests
- Managers can only view **their direct reports**
- HR and ADMIN can see **everything**

This is enforced at the **API route level** using `reportingManagerId` filters.

---

## 🎓 Summary

**Question**: How do we know which manager is assigned to which employee?

**Answer**: The `reportingManagerId` field in the `User` table stores the manager's UUID. This creates a self-referential relationship where:
- **Employees** have a `reportingManagerId` pointing to their manager
- **Managers** have `reportingManagerId = NULL`
- Prisma relations `reportingManager` and `subordinates` provide easy access in both directions

**In Your Database**:
- **Bb Cc** (EMP004, ID: `a191359f...`) is the manager of 4 employees
- **John Doe** (EMP002) is a manager with 0 employees
- All relationships are stored in the single `User` table via the `reportingManagerId` field

---

## 🚀 Next Steps

Want to test the relationship?

1. **Sign up a new employee** and assign Bb Cc as their manager
2. **Check Prisma Studio** to see the `reportingManagerId` populated
3. **Log in as Bb Cc** and see the new team member appear
4. **Apply for leave** as the new employee
5. **Log in as Bb Cc** and approve the leave request!

The system is fully functional! 🎉
