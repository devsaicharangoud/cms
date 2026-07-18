# Antigravity CMS - Content Management System

A complete, high-performance Content Management System (CMS) web application featuring role-based access control, interactive analytics charts, file upload capability, client project management portals, and data export reports.

---

## Technical Stack

- **Backend**: Node.js, Express, Sequelize ORM (configured for SQLite by default, easily swappable to MySQL via `.env` adjustments)
- **Frontend**: React (Vite-scaffolded), React Router, Lucide Icons, and a custom responsive **Vanilla CSS** design system supporting light/dark theme variables.

---

## Getting Started

Follow these steps to run the application locally on your machine:

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed (version 18+ recommended).

### Installation & Setup

1. **Clone/Open the Workspace**:
   Ensure you are in the project root directory: `c:\Users\SRI VARSHINI\Desktop\content management system`.

2. **Configure Backend Environment**:
   A local database file `database.sqlite` will be created automatically inside the `backend` folder on startup. If you wish to customize port settings or point the ORM to a MySQL database instead, review the `backend/.env` file:
   ```env
   PORT=5000
   JWT_SECRET=super_secret_key_for_cms_system_auth
   DB_DIALECT=sqlite
   DB_STORAGE=./database.sqlite
   ```

3. **Install Dependencies & Launch Services**:
   Open a terminal and run the backend:
   ```bash
   # Go to backend, install, and run development server
   cd backend
   npm install
   npm run dev
   ```

   Open a second terminal window and run the frontend:
   ```bash
   # Go to frontend, install, and run Vite local server
   cd frontend
   npm install
   npm run dev
   ```

4. **Access the Application**:
   - Frontend runs on: [http://localhost:5173](http://localhost:5173)
   - Backend REST API runs on: [http://localhost:5000](http://localhost:5000)

---

## 💡 Demo Login Credentials

The database initializes and seeds itself with mock client projects, tasks, and discussion comments if it starts fresh. Use these accounts to evaluate the role-based dashboard UIs:

| Role | Email Address | Password | Privileges |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@cms.com` | `admin123` | Full control over system users, metadata, analytics, and reports. |
| **Manager** | `manager@cms.com` | `manager123` | Can create projects, add content tasks, assign tasks to users, and export reports. |
| **User (Developer)** | `user@cms.com` | `user123` | View assigned content tasks, adjust progress status, and add comment replies. |
| **User (Sri Varshini)** | `varshini@cms.com` | `user123` | Custom collaborator user template to check progress alerts. |

---

## Main REST API Endpoints

All requests require a JWT bearer token attached to the `Authorization` header (`Bearer <token>`), except for authentication endpoints.

### Authentication
- `POST /api/auth/register` - Create user profile
- `POST /api/auth/login` - Verify user password and receive JWT token
- `GET /api/auth/me` - Retrieve current active user session profile

### Users Control (Admin only)
- `GET /api/users` - List all users (available to Managers for assignments too)
- `POST /api/users` - Register a user profile
- `PUT /api/users/:id` - Modify username, role, or active status
- `DELETE /api/users/:id` - Revoke user access

### Client Projects (Admin & Managers)
- `GET /api/projects` - View all active projects
- `POST /api/projects` - Add a client project
- `PUT /api/projects/:id` - Change completion status, start/end dates
- `DELETE /api/projects/:id` - Delete project

### Content Tasks
- `GET /api/content` - View content publications (Users only retrieve assigned items if `?assignedOnly=true` is set)
- `POST /api/content` - Add a text task or upload files (supports `multipart/form-data`)
- `PUT /api/content/:id` - Modify text/status (Collaborators can only update progress status and body text)
- `DELETE /api/content/:id` - Remove task

### Comments & Alerts
- `GET /api/comments/content/:contentId` - Fetch discussion comments
- `POST /api/comments/content/:contentId` - Post comment (dispatches assignments author alerts)
- `GET /api/notifications` - Retrieve list of alerts
- `PUT /api/notifications/read/:id` - Mark alert as read

### Reports & Metrics
- `GET /api/analytics` - Dashboard compilation details
- `GET /api/reports/export?type=projects` - Download Project CSV report (Managers/Admins only)
- `GET /api/reports/export?type=content` - Download Content CSV report (Managers/Admins only)
