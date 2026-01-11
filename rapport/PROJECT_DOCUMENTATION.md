# 📚 Educational Management System - Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Technologies Used](#technologies-used)
3. [System Architecture](#system-architecture)
4. [API Documentation](#api-documentation)
5. [Frontend Components](#frontend-components)
6. [User Lifecycles](#user-lifecycles)
7. [Database Schema](#database-schema)

---

## Project Overview

A comprehensive web application for managing educational institutions, including students, teachers, modules, schedules, assignments, and evaluations.

### Key Features
- 🔐 Role-based authentication (Admin, Teacher, Student)
- 👨‍🎓 Student management with status tracking
- 👨‍🏫 Teacher management with employment status
- 📚 Module management with competencies
- 📅 Schedule management
- 📝 Assignment submission and grading
- 📊 Performance analytics dashboards
- 📤 Data export functionality

---

## Technologies Used

### Backend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Java** | 17+ | Primary programming language |
| **Spring Boot** | 3.x | Application framework |
| **Spring Security** | 6.x | Authentication & Authorization |
| **Spring Data JPA** | 3.x | Data persistence layer |
| **Hibernate** | 6.x | ORM (Object-Relational Mapping) |
| **PostgreSQL** | 15+ | Database (Aiven Cloud) |
| **JWT (JSON Web Tokens)** | - | Stateless authentication |
| **Maven** | 3.9+ | Build & dependency management |
| **Lombok** | - | Reduce boilerplate code |
| **BCrypt** | - | Password hashing |

#### Backend Architecture Layers

```
┌─────────────────────────────────────────────────────────┐
│                    Controller Layer                      │
│  (REST API endpoints, request/response handling)         │
├─────────────────────────────────────────────────────────┤
│                     Service Layer                        │
│  (Business logic, transaction management)                │
├─────────────────────────────────────────────────────────┤
│                    Repository Layer                      │
│  (Data access, JPA repositories)                         │
├─────────────────────────────────────────────────────────┤
│                      Model Layer                         │
│  (JPA entities, domain objects)                          │
├─────────────────────────────────────────────────────────┤
│                    Security Layer                        │
│  (JWT filter, authentication provider)                   │
└─────────────────────────────────────────────────────────┘
```

### Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.x | UI library |
| **TypeScript** | 5.x | Type-safe JavaScript |
| **Vite** | 4.x | Build tool & dev server |
| **Material-UI (MUI)** | 5.x | UI component library |
| **React Router** | 6.x | Client-side routing |
| **Axios** | 1.x | HTTP client |
| **Recharts** | 2.x | Data visualization |
| **Framer Motion** | - | Animations |

#### Frontend Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Pages Layer                         │
│  (Route components, page layouts)                        │
├─────────────────────────────────────────────────────────┤
│                   Components Layer                       │
│  (Reusable UI components, Layout)                        │
├─────────────────────────────────────────────────────────┤
│                      API Layer                           │
│  (Axios client, API calls)                               │
├─────────────────────────────────────────────────────────┤
│                     Types Layer                          │
│  (TypeScript interfaces, type definitions)               │
└─────────────────────────────────────────────────────────┘
```

---

## System Architecture

```
┌──────────────┐     HTTP/REST      ┌──────────────────┐
│              │  ◄───────────────► │                  │
│   Frontend   │                    │     Backend      │
│   (React)    │     JWT Token      │  (Spring Boot)   │
│              │  ◄───────────────► │                  │
└──────────────┘                    └────────┬─────────┘
     Port 5173                               │
                                             │ JPA/Hibernate
                                             ▼
                                    ┌──────────────────┐
                                    │    PostgreSQL    │
                                    │  (Aiven Cloud)   │
                                    └──────────────────┘
                                         Port 18966
```

---

## API Documentation

### Base URL
```
http://localhost:8080/api/v1
```

### Authentication Endpoints

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| `POST` | `/auth/login` | User login | `{usernameOrEmail, password}` | `{accessToken, role, userId, studentId?, teacherId?}` |
| `POST` | `/auth/register` | User registration | `{username, email, password}` | `{user}` |

#### Login Request Example
```json
POST /api/v1/auth/login
{
    "usernameOrEmail": "admin",
    "password": "admin123"
}
```

#### Login Response Example
```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "accessToken": "eyJhbGciOiJIUzUxMiJ9...",
        "tokenType": "Bearer",
        "role": "ADMIN",
        "username": "admin",
        "userId": "uuid",
        "studentId": null,
        "teacherId": null
    }
}
```

---

### Student Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/students` | Get all students | Yes (ADMIN) |
| `GET` | `/students/{id}` | Get student by ID | Yes |
| `POST` | `/students` | Create new student | Yes (ADMIN) |
| `PUT` | `/students/{id}` | Update student | Yes (ADMIN) |
| `DELETE` | `/students/{id}` | Delete student | Yes (ADMIN) |
| `GET` | `/students/filiere/{filiereId}` | Get students by filiere | Yes |

#### Student Object
```json
{
    "id": "uuid",
    "nom": "Doe",
    "prenom": "John",
    "email": "john.doe@example.com",
    "filiere": { "id": "uuid", "nom": "Informatique" },
    "groupe": "A",
    "niveau": 1,
    "statut": "ACTIF",
    "dateInscription": "2025-09-01"
}
```

---

### Teacher Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/teachers` | Get all teachers | Yes (ADMIN) |
| `GET` | `/teachers/{id}` | Get teacher by ID | Yes |
| `POST` | `/teachers` | Create new teacher | Yes (ADMIN) |
| `PUT` | `/teachers/{id}` | Update teacher | Yes (ADMIN) |
| `DELETE` | `/teachers/{id}` | Delete teacher | Yes (ADMIN) |

#### Teacher Object
```json
{
    "id": "uuid",
    "nom": "Smith",
    "prenom": "Jane",
    "email": "jane.smith@example.com",
    "specialite": "Computer Science",
    "competences": ["Java", "Spring Boot", "React"],
    "employmentStatus": "ACTIF",
    "dateEmbauche": "2020-01-15"
}
```

---

### Module Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/modules` | Get all modules | Yes |
| `GET` | `/modules/{id}` | Get module by ID | Yes |
| `POST` | `/modules` | Create new module | Yes (ADMIN) |
| `PUT` | `/modules/{id}` | Update module | Yes (ADMIN) |
| `DELETE` | `/modules/{id}` | Delete module | Yes (ADMIN) |
| `GET` | `/modules/filiere/{filiereId}` | Get modules by filiere | Yes |

#### Module Object
```json
{
    "id": "uuid",
    "nom": "Programmation Java",
    "filiere": { "id": "uuid", "nom": "Informatique" },
    "semestre": 1,
    "volumeHoraire": 60,
    "competencesRequises": ["OOP", "Algorithms"],
    "enseignantResponsable": { "id": "uuid", "nom": "Smith" },
    "statut": "ACTIF"
}
```

---

### Filiere Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/filieres` | Get all filieres | Yes |
| `GET` | `/filieres/{id}` | Get filiere by ID | Yes |
| `POST` | `/filieres` | Create new filiere | Yes (ADMIN) |
| `PUT` | `/filieres/{id}` | Update filiere | Yes (ADMIN) |
| `DELETE` | `/filieres/{id}` | Delete filiere | Yes (ADMIN) |

---

### Schedule Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/schedules` | Get all schedules | Yes |
| `GET` | `/schedules/{id}` | Get schedule by ID | Yes |
| `POST` | `/schedules` | Create new schedule | Yes (ADMIN) |
| `PUT` | `/schedules/{id}` | Update schedule | Yes (ADMIN) |
| `DELETE` | `/schedules/{id}` | Delete schedule | Yes (ADMIN) |
| `GET` | `/schedules/teacher/{teacherId}` | Get teacher's schedule | Yes |
| `GET` | `/schedules/filiere/{filiereId}` | Get filiere's schedule | Yes |

#### Schedule Object
```json
{
    "id": "uuid",
    "module": { "id": "uuid", "nom": "Java" },
    "enseignant": { "id": "uuid", "nom": "Smith" },
    "salle": { "id": "uuid", "nom": "A101" },
    "jourSemaine": "LUNDI",
    "heureDebut": "08:00",
    "heureFin": "10:00",
    "typeSeance": "COURS"
}
```

---

### Room Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/rooms` | Get all rooms | Yes |
| `GET` | `/rooms/{id}` | Get room by ID | Yes |
| `POST` | `/rooms` | Create new room | Yes (ADMIN) |
| `PUT` | `/rooms/{id}` | Update room | Yes (ADMIN) |
| `DELETE` | `/rooms/{id}` | Delete room | Yes (ADMIN) |

---

### Assignment Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/assignments` | Get all assignments | Yes |
| `GET` | `/assignments/{id}` | Get assignment by ID | Yes |
| `POST` | `/assignments` | Create new assignment | Yes (ADMIN, TEACHER) |
| `PUT` | `/assignments/{id}` | Update assignment | Yes (ADMIN, TEACHER) |
| `DELETE` | `/assignments/{id}` | Delete assignment | Yes (ADMIN, TEACHER) |
| `GET` | `/assignments/teacher/{teacherId}` | Get teacher's assignments | Yes |
| `GET` | `/assignments/module/{moduleId}` | Get module's assignments | Yes |

#### Assignment Object
```json
{
    "id": "uuid",
    "title": "TP1 - Introduction Java",
    "description": "Create a simple Java application",
    "module": { "id": "uuid", "nom": "Java" },
    "teacher": { "id": "uuid", "nom": "Smith" },
    "dueDate": "2025-10-15T23:59:00",
    "maxPoints": 20,
    "filePath": "/uploads/assignments/tp1.pdf"
}
```

---

### Assignment Submission Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/assignments/submissions` | Get all submissions | Yes (ADMIN, TEACHER) |
| `GET` | `/assignments/submissions/{id}` | Get submission by ID | Yes |
| `POST` | `/assignments/submissions` | Submit assignment | Yes (STUDENT) |
| `PUT` | `/assignments/submissions/{id}/grade` | Grade submission | Yes (ADMIN, TEACHER) |
| `GET` | `/assignments/submissions/assignment/{assignmentId}` | Get submissions for assignment | Yes |
| `GET` | `/assignments/submissions/student/{studentId}` | Get student's submissions | Yes |

#### Submission Object
```json
{
    "id": "uuid",
    "assignment": { "id": "uuid", "title": "TP1" },
    "student": { "id": "uuid", "nom": "Doe" },
    "filePath": "/uploads/submissions/tp1_john.pdf",
    "submittedAt": "2025-10-14T18:30:00",
    "grade": 18,
    "feedback": "Excellent work!",
    "status": "GRADED"
}
```

---

### Evaluation Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/evaluations` | Get all evaluations | Yes |
| `GET` | `/evaluations/{id}` | Get evaluation by ID | Yes |
| `POST` | `/evaluations` | Create evaluation | Yes (ADMIN, TEACHER) |
| `PUT` | `/evaluations/{id}` | Update evaluation | Yes (ADMIN, TEACHER) |
| `DELETE` | `/evaluations/{id}` | Delete evaluation | Yes (ADMIN) |
| `GET` | `/evaluations/student/{studentId}` | Get student's evaluations | Yes |
| `GET` | `/evaluations/module/{moduleId}` | Get module's evaluations | Yes |

#### Evaluation Object
```json
{
    "id": "uuid",
    "etudiant": { "id": "uuid", "nom": "Doe" },
    "module": { "id": "uuid", "nom": "Java" },
    "noteTP": 15.5,
    "noteDS": 14.0,
    "noteProjet": 17.0,
    "participation": 3.0,
    "noteFinale": 15.25,
    "remarques": "Good progress"
}
```

---

### Affectation Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/affectations` | Get all affectations | Yes (ADMIN) |
| `GET` | `/affectations/{id}` | Get affectation by ID | Yes |
| `POST` | `/affectations` | Create affectation | Yes (ADMIN) |
| `PUT` | `/affectations/{id}` | Update affectation | Yes (ADMIN) |
| `DELETE` | `/affectations/{id}` | Delete affectation | Yes (ADMIN) |
| `GET` | `/affectations/teacher/{teacherId}` | Get teacher's affectations | Yes |

#### Affectation Object
```json
{
    "id": "uuid",
    "enseignant": { "id": "uuid", "nom": "Smith" },
    "module": { "id": "uuid", "nom": "Java" },
    "heuresAssignees": 60,
    "semestre": 1,
    "anneeAcademique": 2025
}
```

---

### Feedback Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/feedbacks` | Get all feedbacks | Yes |
| `GET` | `/feedbacks/{id}` | Get feedback by ID | Yes |
| `POST` | `/feedbacks` | Create feedback | Yes (STUDENT) |
| `DELETE` | `/feedbacks/{id}` | Delete feedback | Yes (ADMIN) |

---

### Dashboard Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/dashboard/stats` | Get dashboard statistics | Yes (ADMIN) |

#### Dashboard Stats Response
```json
{
    "totalStudents": 150,
    "totalTeachers": 25,
    "totalModules": 40,
    "totalFilieres": 5,
    "totalAssignments": 80,
    "totalSubmissions": 500,
    "gradedSubmissions": 450,
    "pendingSubmissions": 50,
    "averageGrade": 14.5,
    "filiereStats": [...],
    "studentsByStatus": {...},
    "submissionsByStatus": {...},
    "modulePerformance": [...]
}
```

---

### Portal Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/portal/teacher/{teacherId}` | Get teacher portal data | Yes (TEACHER) |
| `GET` | `/portal/student/{studentId}` | Get student portal data | Yes (STUDENT) |

#### Teacher Portal Response
```json
{
    "teacher": {...},
    "teachingModules": [
        {
            "module": {...},
            "students": [...],
            "resources": [...]
        }
    ],
    "schedules": [...]
}
```

#### Student Portal Response
```json
{
    "student": {...},
    "modules": [
        {
            "module": {...},
            "teacher": {...},
            "resources": [...]
        }
    ],
    "schedules": [...],
    "evaluations": [...]
}
```

---

### Export Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/export/students/csv` | Export students to CSV | Yes (ADMIN) |
| `GET` | `/export/teachers/csv` | Export teachers to CSV | Yes (ADMIN) |
| `GET` | `/export/modules/csv` | Export modules to CSV | Yes (ADMIN) |
| `GET` | `/export/grades/csv` | Export grades to CSV | Yes (ADMIN) |
| `GET` | `/export/schedules/csv` | Export schedules to CSV | Yes (ADMIN) |

---

## Frontend Components

### Layout Components

#### `Layout.tsx`
Main application layout with sidebar navigation.

```typescript
// Features:
- Responsive sidebar (drawer)
- Role-based menu items
- User info display
- Logout functionality
- Theme colors: Primary Blue (#0F3460), Cyan (#00D4FF)
```

**Menu Items by Role:**

| Menu Item | Admin | Teacher | Student |
|-----------|-------|---------|---------|
| Dashboard | ✅ | ✅ | ✅ |
| Students | ✅ | ❌ | ❌ |
| Teachers | ✅ | ❌ | ❌ |
| Modules | ✅ | ❌ | ❌ |
| Filieres | ✅ | ❌ | ❌ |
| Schedules | ✅ | ❌ | ❌ |
| Rooms | ✅ | ❌ | ❌ |
| Assignments | ✅ | ✅ | ❌ |
| Evaluations | ✅ | ✅ | ❌ |
| Affectations | ✅ | ❌ | ❌ |
| Teacher Portal | ❌ | ✅ | ❌ |
| Student Portal | ❌ | ❌ | ✅ |

---

### Page Components

#### `LoginPage.tsx`
User authentication page.

```typescript
// Features:
- Username/email input
- Password input
- Form validation
- JWT token storage
- Role-based redirect
- Animated UI with Framer Motion
```

#### `RegisterPage.tsx`
New user registration page.

```typescript
// Features:
- Username, email, password fields
- Password confirmation
- Form validation
- Auto-redirect to login
```

#### `Dashboard.tsx`
Main dashboard with role-specific views.

```typescript
// Sub-components:
- AdminDashboard: Full statistics, charts, analytics
- TeacherDashboard: Teaching modules, assignments, grading stats
- StudentDashboard: Courses, schedule, evaluations

// Charts (Recharts):
- BarChart: Students by filiere
- PieChart: Submissions by status
- Performance tables with completion rates
```

#### `StudentManagement.tsx`
CRUD interface for students.

```typescript
// Features:
- Data table with sorting/filtering
- Add/Edit modal forms
- Delete confirmation
- Status management (ACTIF, SUSPENDU, DIPLOME)
- Filiere/Group assignment
```

#### `TeacherManagement.tsx`
CRUD interface for teachers.

```typescript
// Features:
- Data table
- Add/Edit modals
- Competencies chips input
- Employment status (ACTIF, CONGE, RETRAITE)
- Specialty field
```

#### `ModuleManagement.tsx`
CRUD interface for modules.

```typescript
// Features:
- Module list with details
- Competencies required (dynamic add)
- Responsible teacher assignment
- Status (ACTIF, ARCHIVE)
- Filiere/Semester assignment
```

#### `FiliereManagement.tsx`
CRUD interface for filieres (study programs).

```typescript
// Features:
- Filiere list
- Add/Edit forms
- Associated students/modules count
```

#### `RoomManagement.tsx`
CRUD interface for rooms.

```typescript
// Features:
- Room list
- Capacity management
- Equipment list
- Availability status
```

#### `ScheduleManagement.tsx`
Schedule management interface.

```typescript
// Features:
- Calendar/grid view
- Time slot creation
- Session types (COURS, TD, TP, EXAMEN)
- Room/Teacher assignment
- Conflict detection
```

#### `AssignmentManagement.tsx`
Assignment and grading interface.

```typescript
// Features:
- Assignment CRUD
- File upload
- Due date setting
- Submission list view
- Grading interface
- Feedback input
```

#### `EvaluationPage.tsx`
Student evaluation management.

```typescript
// Features:
- Grade entry (TP, DS, Project, Participation)
- Automatic final grade calculation
- Module-based filtering
- Remarks field
```

#### `FeedbackPage.tsx`
Student feedback management.

```typescript
// Features:
- Feedback list
- Add new feedback
- Date tracking
```

#### `AffectationManagement.tsx`
Teacher-Module assignment management.

```typescript
// Features:
- Affectation CRUD
- Teacher workload summary cards
- Hours assigned tracking
- Semester/Year selection
```

#### `TeacherPortal.tsx`
Teacher's personal portal.

```typescript
// Features:
- Personal info display
- Teaching modules list
- Student list per module
- Schedule view
- Assignment management
- Grading interface
```

#### `StudentPortal.tsx`
Student's personal portal.

```typescript
// Features:
- Personal info display
- Enrolled courses
- Schedule view
- Assignment submissions
- Grades/evaluations view
- Resource access
```

---

### Component Hierarchy

```
App.tsx
├── Routes
│   ├── LoginPage
│   ├── RegisterPage
│   └── Layout (Protected Routes)
│       ├── Dashboard
│       │   ├── AdminDashboard
│       │   ├── TeacherDashboard
│       │   └── StudentDashboard
│       ├── StudentManagement
│       ├── TeacherManagement
│       ├── ModuleManagement
│       ├── FiliereManagement
│       ├── RoomManagement
│       ├── ScheduleManagement
│       ├── AssignmentManagement
│       ├── EvaluationPage
│       ├── FeedbackPage
│       ├── AffectationManagement
│       ├── TeacherPortal
│       └── StudentPortal
```

---

## User Lifecycles

### 👤 Admin Lifecycle

```
┌─────────────────────────────────────────────────────────────────┐
│                        ADMIN LIFECYCLE                           │
└─────────────────────────────────────────────────────────────────┘

1. LOGIN
   ┌──────────┐    POST /auth/login     ┌──────────┐
   │  Login   │ ──────────────────────► │  Server  │
   │   Page   │ ◄────────────────────── │          │
   └──────────┘    JWT + role=ADMIN     └──────────┘
        │
        ▼
2. REDIRECT TO DASHBOARD
   ┌──────────────────────────────────────────────────────────────┐
   │                     Admin Dashboard                           │
   │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐            │
   │  │Students │ │Teachers │ │ Modules │ │Filieres │            │
   │  │   150   │ │   25    │ │   40    │ │    5    │            │
   │  └─────────┘ └─────────┘ └─────────┘ └─────────┘            │
   │  ┌─────────────────────────────────────────────┐            │
   │  │         Performance Analytics               │            │
   │  │  Assignments | Submissions | Graded | Pending│            │
   │  └─────────────────────────────────────────────┘            │
   └──────────────────────────────────────────────────────────────┘
        │
        ▼
3. MANAGEMENT ACTIONS
   ┌──────────────────────────────────────────────────────────────┐
   │                    Available Actions                          │
   ├──────────────────────────────────────────────────────────────┤
   │ • Manage Students (CRUD, status changes)                      │
   │ • Manage Teachers (CRUD, employment status)                   │
   │ • Manage Modules (CRUD, competencies, status)                 │
   │ • Manage Filieres (CRUD)                                      │
   │ • Manage Rooms (CRUD, equipment)                              │
   │ • Manage Schedules (create time slots)                        │
   │ • Manage Assignments (create, view submissions)               │
   │ • Manage Evaluations (grades entry)                           │
   │ • Manage Affectations (assign teachers to modules)            │
   │ • Export Data (CSV exports)                                   │
   │ • View Analytics (dashboards, charts)                         │
   └──────────────────────────────────────────────────────────────┘
        │
        ▼
4. LOGOUT
   localStorage.clear() → Redirect to Login
```

#### Admin Workflow Examples

**Creating a New Student:**
```
1. Navigate to Students page
2. Click "Add Student" button
3. Fill form: name, email, filiere, group, level
4. Submit → POST /api/v1/students
5. Student appears in list
```

**Assigning Teacher to Module:**
```
1. Navigate to Affectations page
2. Click "Add Affectation"
3. Select Teacher (dropdown)
4. Select Module (dropdown)
5. Set hours, semester, year
6. Submit → POST /api/v1/affectations
```

---

### 👨‍🏫 Teacher Lifecycle

```
┌─────────────────────────────────────────────────────────────────┐
│                       TEACHER LIFECYCLE                          │
└─────────────────────────────────────────────────────────────────┘

1. LOGIN
   ┌──────────┐    POST /auth/login       ┌──────────┐
   │  Login   │ ────────────────────────► │  Server  │
   │   Page   │ ◄──────────────────────── │          │
   └──────────┘    JWT + role=ENSEIGNANT  └──────────┘
                   + teacherId
        │
        ▼
2. REDIRECT TO TEACHER PORTAL
   ┌──────────────────────────────────────────────────────────────┐
   │                     Teacher Dashboard                         │
   │  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐    │
   │  │  Modules  │ │  Sessions │ │  Students │ │ Specialty │    │
   │  │     3     │ │     12    │ │    45     │ │    CS     │    │
   │  └───────────┘ └───────────┘ └───────────┘ └───────────┘    │
   │                                                               │
   │  ┌─────────────────────────────────────────────┐            │
   │  │            My Teaching Modules              │            │
   │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐       │            │
   │  │  │  Java   │ │  React  │ │Database │       │            │
   │  │  │ 15 std  │ │ 20 std  │ │ 10 std  │       │            │
   │  │  └─────────┘ └─────────┘ └─────────┘       │            │
   │  └─────────────────────────────────────────────┘            │
   └──────────────────────────────────────────────────────────────┘
        │
        ▼
3. TEACHING ACTIONS
   ┌──────────────────────────────────────────────────────────────┐
   │                    Available Actions                          │
   ├──────────────────────────────────────────────────────────────┤
   │ • View Teaching Modules                                       │
   │ • View Student List per Module                                │
   │ • View Personal Schedule                                      │
   │ • Create Assignments                                          │
   │   POST /api/v1/assignments                                    │
   │ • View Assignment Submissions                                 │
   │   GET /api/v1/assignments/submissions/assignment/{id}         │
   │ • Grade Submissions                                           │
   │   PUT /api/v1/assignments/submissions/{id}/grade              │
   │ • Enter Evaluations                                           │
   │   POST /api/v1/evaluations                                    │
   │ • View Performance Analytics                                  │
   └──────────────────────────────────────────────────────────────┘
        │
        ▼
4. GRADING WORKFLOW
   ┌──────────────────────────────────────────────────────────────┐
   │                    Grading Process                            │
   │                                                               │
   │  1. Go to Assignments page                                    │
   │  2. Select assignment                                         │
   │  3. Click "View Submissions"                                  │
   │  4. For each submission:                                      │
   │     ├── Download student file                                 │
   │     ├── Enter grade (0-20)                                    │
   │     ├── Add feedback comment                                  │
   │     └── Save → PUT /submissions/{id}/grade                    │
   │  5. Status changes: SUBMITTED → GRADED                        │
   │                                                               │
   └──────────────────────────────────────────────────────────────┘
        │
        ▼
5. LOGOUT
   localStorage.clear() → Redirect to Login
```

#### Teacher Workflow Examples

**Creating an Assignment:**
```
1. Navigate to Assignments page
2. Click "Create Assignment"
3. Fill form:
   - Title: "TP1 - Java Basics"
   - Description: "..."
   - Module: Select from dropdown
   - Due Date: Select date/time
   - Max Points: 20
   - Upload file (optional)
4. Submit → POST /api/v1/assignments
5. Assignment available to students
```

**Grading a Submission:**
```
1. Navigate to Assignments → View Submissions
2. See list of student submissions
3. Click on a submission
4. Download submitted file
5. Enter grade: 17/20
6. Add feedback: "Great work on OOP concepts"
7. Submit → PUT /api/v1/assignments/submissions/{id}/grade
8. Status: SUBMITTED → GRADED
```

---

### 👨‍🎓 Student Lifecycle

```
┌─────────────────────────────────────────────────────────────────┐
│                       STUDENT LIFECYCLE                          │
└─────────────────────────────────────────────────────────────────┘

1. REGISTRATION (Optional - if self-registration enabled)
   ┌──────────┐    POST /auth/register    ┌──────────┐
   │ Register │ ────────────────────────► │  Server  │
   │   Page   │ ◄──────────────────────── │          │
   └──────────┘    User created           └──────────┘
        │
        ▼
2. LOGIN
   ┌──────────┐    POST /auth/login      ┌──────────┐
   │  Login   │ ───────────────────────► │  Server  │
   │   Page   │ ◄─────────────────────── │          │
   └──────────┘    JWT + role=ETUDIANT   └──────────┘
                   + studentId
        │
        ▼
3. REDIRECT TO STUDENT PORTAL
   ┌──────────────────────────────────────────────────────────────┐
   │                     Student Dashboard                         │
   │  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐    │
   │  │ My Courses│ │  Sessions │ │Evaluations│ │   Level   │    │
   │  │     5     │ │     15    │ │     3     │ │   Year 2  │    │
   │  └───────────┘ └───────────┘ └───────────┘ └───────────┘    │
   │                                                               │
   │  ┌─────────────────────────────────────────────┐            │
   │  │              My Information                 │            │
   │  │  Name: John Doe                             │            │
   │  │  Filiere: Informatique                      │            │
   │  │  Group: A | Year: 2                         │            │
   │  └─────────────────────────────────────────────┘            │
   │                                                               │
   │  ┌─────────────────────────────────────────────┐            │
   │  │               My Courses                    │            │
   │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐       │            │
   │  │  │  Java   │ │  React  │ │Database │       │            │
   │  │  │ Prof.X  │ │ Prof.Y  │ │ Prof.Z  │       │            │
   │  │  └─────────┘ └─────────┘ └─────────┘       │            │
   │  └─────────────────────────────────────────────┘            │
   └──────────────────────────────────────────────────────────────┘
        │
        ▼
4. STUDENT ACTIONS
   ┌──────────────────────────────────────────────────────────────┐
   │                    Available Actions                          │
   ├──────────────────────────────────────────────────────────────┤
   │ • View Enrolled Courses                                       │
   │   GET /api/v1/portal/student/{studentId}                      │
   │ • View Personal Schedule                                      │
   │ • View Available Assignments                                  │
   │ • Submit Assignments                                          │
   │   POST /api/v1/assignments/submissions                        │
   │ • View Grades & Feedback                                      │
   │   GET /api/v1/assignments/submissions/student/{studentId}     │
   │ • View Evaluations                                            │
   │   GET /api/v1/evaluations/student/{studentId}                 │
   │ • Submit Feedback                                             │
   │   POST /api/v1/feedbacks                                      │
   │ • Access Course Resources                                     │
   └──────────────────────────────────────────────────────────────┘
        │
        ▼
5. ASSIGNMENT SUBMISSION WORKFLOW
   ┌──────────────────────────────────────────────────────────────┐
   │                 Assignment Submission                         │
   │                                                               │
   │  1. View pending assignments                                  │
   │  2. Select assignment to submit                               │
   │  3. Upload file (PDF, ZIP, etc.)                              │
   │  4. Submit → POST /api/v1/assignments/submissions             │
   │  5. Status: SUBMITTED                                         │
   │  6. Wait for grading...                                       │
   │  7. View grade & feedback when available                      │
   │     Status: GRADED                                            │
   │                                                               │
   └──────────────────────────────────────────────────────────────┘
        │
        ▼
6. LOGOUT
   localStorage.clear() → Redirect to Login
```

#### Student Workflow Examples

**Submitting an Assignment:**
```
1. Navigate to Student Portal → Assignments
2. Find assignment "TP1 - Java Basics"
3. See due date: Oct 15, 2025
4. Click "Submit"
5. Upload file: tp1_solution.zip
6. Confirm submission → POST /api/v1/assignments/submissions
7. Status: SUBMITTED
8. Wait for teacher grading
```

**Viewing Grades:**
```
1. Navigate to Student Portal → My Submissions
2. See list of submitted assignments
3. For graded assignments:
   - Grade: 17/20
   - Feedback: "Great work!"
   - Status: GRADED
4. Or navigate to Evaluations for overall grades
```

---

## Database Schema

### Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    User     │       │   Filiere   │       │    Room     │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │       │ id (PK)     │       │ id (PK)     │
│ username    │       │ nom         │       │ nom         │
│ email       │       │ description │       │ capacite    │
│ password    │       └──────┬──────┘       │ equipements │
│ role        │              │              └─────────────┘
└─────────────┘              │
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   Student   │       │   Module    │       │   Teacher   │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │       │ id (PK)     │       │ id (PK)     │
│ nom         │◄──────┤ nom         │───────►│ nom         │
│ prenom      │       │ filiere(FK) │       │ prenom      │
│ email       │       │ semestre    │       │ email       │
│ filiere(FK) │       │ volumeHor.  │       │ specialite  │
│ groupe      │       │ competences │       │ competences │
│ niveau      │       │ enseignant  │       │ employStatus│
│ statut      │       │ statut      │       └──────┬──────┘
└──────┬──────┘       └──────┬──────┘              │
       │                     │                     │
       │              ┌──────┴──────┐              │
       │              │             │              │
       ▼              ▼             ▼              ▼
┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│ Evaluation  │ │  Schedule   │ │ Assignment  │ │ Affectation │
├─────────────┤ ├─────────────┤ ├─────────────┤ ├─────────────┤
│ id (PK)     │ │ id (PK)     │ │ id (PK)     │ │ id (PK)     │
│ etudiant(FK)│ │ module(FK)  │ │ title       │ │ teacher(FK) │
│ module(FK)  │ │ teacher(FK) │ │ module(FK)  │ │ module(FK)  │
│ noteTP      │ │ room(FK)    │ │ teacher(FK) │ │ heures      │
│ noteDS      │ │ jour        │ │ dueDate     │ │ semestre    │
│ noteProjet  │ │ heureDebut  │ │ maxPoints   │ │ annee       │
│ noteFinale  │ │ heureFin    │ │ filePath    │ └─────────────┘
└─────────────┘ │ typeSeance  │ └──────┬──────┘
                └─────────────┘        │
                                       ▼
                               ┌─────────────────┐
                               │   Submission    │
                               ├─────────────────┤
                               │ id (PK)         │
                               │ assignment(FK)  │
                               │ student(FK)     │
                               │ filePath        │
                               │ submittedAt     │
                               │ grade           │
                               │ feedback        │
                               │ status          │
                               └─────────────────┘
```

### Enumerations

```java
// UserRole.java
enum UserRole {
    ADMIN,
    ENSEIGNANT,
    ETUDIANT
}

// StudentStatus.java
enum StudentStatus {
    ACTIF,
    SUSPENDU,
    DIPLOME
}

// EmploymentStatus.java
enum EmploymentStatus {
    ACTIF,
    CONGE,
    RETRAITE
}

// ModuleStatus.java
enum ModuleStatus {
    ACTIF,
    ARCHIVE
}

// SessionType.java
enum SessionType {
    COURS,
    TD,
    TP,
    EXAMEN
}

// SubmissionStatus.java
enum SubmissionStatus {
    SUBMITTED,
    GRADED,
    RETURNED,
    LATE
}
```

---

## Authentication Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                    JWT Authentication Flow                        │
└──────────────────────────────────────────────────────────────────┘

1. User enters credentials
   ┌────────┐                              ┌────────┐
   │ Client │ ─── POST /auth/login ──────► │ Server │
   │        │     {username, password}     │        │
   └────────┘                              └────────┘

2. Server validates and generates JWT
   ┌────────┐                              ┌────────┐
   │ Server │ ─── Validate credentials ──► │   DB   │
   │        │ ◄── User data ────────────── │        │
   └────────┘                              └────────┘
        │
        ▼
   Generate JWT with:
   - subject: username
   - role: ADMIN/ENSEIGNANT/ETUDIANT
   - expiration: 24 hours

3. Return JWT to client
   ┌────────┐                              ┌────────┐
   │ Client │ ◄── {accessToken, role} ──── │ Server │
   │        │                              │        │
   └────────┘                              └────────┘

4. Client stores token
   localStorage.setItem('token', accessToken)
   localStorage.setItem('role', role)
   localStorage.setItem('userId', userId)

5. Subsequent requests include token
   ┌────────┐                              ┌────────┐
   │ Client │ ─── GET /api/v1/students ──► │ Server │
   │        │     Authorization: Bearer... │        │
   └────────┘                              └────────┘

6. Server validates token on each request
   JwtAuthenticationFilter:
   - Extract token from header
   - Validate signature
   - Check expiration
   - Set SecurityContext
```

---

## Project Structure

```
JavaProject/
├── src/
│   ├── main/
│   │   ├── java/com/example/javaproject/
│   │   │   ├── JavaProjectApplication.java
│   │   │   ├── config/
│   │   │   │   ├── CorsConfig.java
│   │   │   │   └── WebConfig.java
│   │   │   ├── controller/
│   │   │   │   ├── AuthController.java
│   │   │   │   ├── StudentController.java
│   │   │   │   ├── TeacherController.java
│   │   │   │   ├── ModuleController.java
│   │   │   │   ├── FiliereController.java
│   │   │   │   ├── ScheduleController.java
│   │   │   │   ├── RoomController.java
│   │   │   │   ├── AssignmentController.java
│   │   │   │   ├── AssignmentSubmissionController.java
│   │   │   │   ├── EvaluationController.java
│   │   │   │   ├── FeedbackController.java
│   │   │   │   ├── AffectationController.java
│   │   │   │   ├── DashboardController.java
│   │   │   │   ├── PortalController.java
│   │   │   │   └── ExportController.java
│   │   │   ├── dto/
│   │   │   │   ├── ApiResponse.java
│   │   │   │   ├── LoginRequest.java
│   │   │   │   ├── JwtAuthenticationResponse.java
│   │   │   │   └── DashboardStats.java
│   │   │   ├── exception/
│   │   │   │   └── GlobalExceptionHandler.java
│   │   │   ├── model/
│   │   │   │   ├── User.java
│   │   │   │   ├── Student.java
│   │   │   │   ├── Teacher.java
│   │   │   │   ├── Module.java
│   │   │   │   ├── Filiere.java
│   │   │   │   ├── Schedule.java
│   │   │   │   ├── Room.java
│   │   │   │   ├── Assignment.java
│   │   │   │   ├── AssignmentSubmission.java
│   │   │   │   ├── Evaluation.java
│   │   │   │   ├── Feedback.java
│   │   │   │   ├── Affectation.java
│   │   │   │   └── [Enums]
│   │   │   ├── repository/
│   │   │   │   └── [JPA Repositories]
│   │   │   ├── security/
│   │   │   │   ├── SecurityConfig.java
│   │   │   │   ├── JwtAuthenticationFilter.java
│   │   │   │   └── JwtTokenProvider.java
│   │   │   └── service/
│   │   │       └── [Service Classes]
│   │   ├── resources/
│   │   │   └── application.properties
│   │   └── frontend/
│   │       ├── src/
│   │       │   ├── api/
│   │       │   │   └── client.ts
│   │       │   ├── components/
│   │       │   │   └── Layout.tsx
│   │       │   ├── pages/
│   │       │   │   ├── LoginPage.tsx
│   │       │   │   ├── RegisterPage.tsx
│   │       │   │   ├── Dashboard.tsx
│   │       │   │   ├── StudentManagement.tsx
│   │       │   │   ├── TeacherManagement.tsx
│   │       │   │   ├── ModuleManagement.tsx
│   │       │   │   ├── FiliereManagement.tsx
│   │       │   │   ├── RoomManagement.tsx
│   │       │   │   ├── ScheduleManagement.tsx
│   │       │   │   ├── AssignmentManagement.tsx
│   │       │   │   ├── EvaluationPage.tsx
│   │       │   │   ├── FeedbackPage.tsx
│   │       │   │   ├── AffectationManagement.tsx
│   │       │   │   ├── TeacherPortal.tsx
│   │       │   │   └── StudentPortal.tsx
│   │       │   ├── types/
│   │       │   ├── store/
│   │       │   ├── App.tsx
│   │       │   └── main.tsx
│   │       ├── package.json
│   │       ├── vite.config.ts
│   │       └── tsconfig.json
│   └── test/
├── pom.xml
├── compose.yaml
└── uploads/
    ├── assignments/
    └── submissions/
```

---

## Running the Application

### Backend
```bash
cd JavaProject
./mvnw spring-boot:run
# Server runs on http://localhost:8080
```

### Frontend
```bash
cd JavaProject/src/main/frontend
npm install
npm run dev
# Dev server runs on http://localhost:5173
```

### Production Build
```bash
# Frontend build
cd src/main/frontend
npm run build
# Files copied to src/main/resources/static

# Full application
./mvnw clean package
java -jar target/javaproject-0.0.1-SNAPSHOT.jar
```

---

## Default Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Teacher | teacher1 | teacher123 |
| Student | student1 | student123 |

---

*Documentation generated for Educational Management System v1.0*
*Last updated: January 2026*
