# Active Directory Management Application

A full-stack, responsive web application for managing Active Directory (AD) environments with secure LDAP authentication, user/group management, and comprehensive audit logging.

## 🚀 Features

### Authentication & Security
- ✅ LDAP/Active Directory authentication
- ✅ JWT-based session management
- ✅ Role-based access control (Admin, IT Support, Viewer)
- ✅ Secure token handling with automatic refresh

### User Management
- ✅ Create, read, update, delete (CRUD) users
- ✅ Reset user passwords
- ✅ Enable/disable user accounts
- ✅ Search and filter users by multiple criteria
- ✅ Bulk operations support

### Group Management
- ✅ Create and manage AD groups
- ✅ Add/remove users from groups
- ✅ View group membership hierarchy
- ✅ Group permission assignment

### Organizational Units (OUs)
- ✅ Browse Active Directory OU structure
- ✅ Move users between OUs
- ✅ View users within specific OUs

### Dashboard & Analytics
- ✅ Real-time user statistics
- ✅ Activity charts and graphs
- ✅ User status overview
- ✅ System health monitoring

### Audit & Logging
- ✅ Track all admin actions
- ✅ Detailed change history
- ✅ Export audit logs (CSV)
- ✅ Filter logs by admin, action, resource type

### Responsive UI
- ✅ Mobile-friendly design
- ✅ Modern admin dashboard
- ✅ Sidebar navigation
- ✅ Real-time updates

## 📋 Tech Stack

### Frontend
- **React 18** - UI framework
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Axios** - HTTP client
- **React Router** - Navigation

### Backend
- **Node.js + Express** - Server framework
- **LDAP.js** - LDAP integration
- **MongoDB + Mongoose** - Database
- **JWT** - Authentication
- **Morgan** - Logging

### DevOps
- **Docker & Docker Compose** - Containerization
- **MongoDB** - Data persistence

## 📦 Project Structure

```
Active Directory/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── context/       # Auth context
│   │   ├── api.js         # API client
│   │   └── App.jsx
│   ├── package.json
│   └── tailwind.config.js
├── server/                # Express backend
│   ├── routes/            # API endpoints
│   ├── middleware/        # Auth middleware
│   ├── services/          # LDAP service
│   ├── models/            # Mongoose models
│   ├── server.js
│   └── package.json
├── docker/                # Docker files
│   ├── Dockerfile
│   ├── Dockerfile.client
│   └── docker-compose.yml
├── .env.example
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ or Docker
- MongoDB 5+
- Active Directory / LDAP server
- npm or yarn

### Option 1: Local Development

#### 1. Clone & Setup

```bash
cd "Active Directory"
cp .env.example .env
```

#### 2. Configure LDAP

Edit `.env` with your LDAP server details:

```env
LDAP_URL=ldap://your-ad-server.com
LDAP_BIND_DN=cn=admin,dc=example,dc=com
LDAP_BIND_PASSWORD=your-password
LDAP_BASE_DN=dc=example,dc=com
JWT_SECRET=change-this-to-a-strong-secret
```

#### 3. Install Dependencies

**Backend:**
```bash
cd server
npm install
```

**Frontend:**
```bash
cd ../client
npm install
```

#### 4. Start MongoDB

```bash
mongod
```

#### 5. Start the Application

**Backend (in server folder):**
```bash
npm run dev
```

**Frontend (in client folder, new terminal):**
```bash
npm start
```

**Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/health

### Option 2: Docker (Recommended)

```bash
cd "Active Directory"
cp .env.example .env

# Edit .env with your LDAP configuration
# Then:

docker-compose -f docker/docker-compose.yml up -d
```

**Access:**
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- MongoDB: localhost:27017

**Stop:**
```bash
docker-compose -f docker/docker-compose.yml down
```

## 🔐 Default Login

Use your Active Directory / LDAP credentials:
- **Username:** Your LDAP username
- **Password:** Your LDAP password

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - Login with credentials
- `POST /api/auth/logout` - Logout
- `POST /api/auth/verify` - Verify token

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:userId` - Get user by ID
- `GET /api/users/search?query=...` - Search users
- `POST /api/users` - Create user (Admin only)
- `PUT /api/users/:userId` - Update user (Admin only)
- `DELETE /api/users/:userId` - Delete user (Admin only)
- `POST /api/users/:userId/reset-password` - Reset password (Admin only)

### Groups
- `GET /api/groups` - Get all groups
- `GET /api/groups/:groupName` - Get group details
- `POST /api/groups` - Create group (Admin only)
- `POST /api/groups/:groupName/members` - Add user to group
- `DELETE /api/groups/:groupName/members/:userId` - Remove user from group

### OUs
- `GET /api/ous` - Get OU structure
- `GET /api/ous/:ouName/users` - Get users in OU

### Audit Logs
- `GET /api/audit` - Get audit logs (paginated)
- `GET /api/audit/:logId` - Get specific log
- `GET /api/audit/export/csv` - Export logs as CSV

## 🔧 Configuration

### Environment Variables

**Server (.env):**
```env
PORT=5000
NODE_ENV=development
LDAP_URL=ldap://your-ad-server.com
LDAP_BIND_DN=cn=admin,dc=example,dc=com
LDAP_BIND_PASSWORD=password
LDAP_BASE_DN=dc=example,dc=com
JWT_SECRET=super-secret-key
MONGODB_URI=mongodb://localhost:27017/ad-management
CORS_ORIGIN=http://localhost:3000
```

**Client (.env):**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 📊 Database Schema

### AuditLog
```javascript
{
  adminId: String,
  adminName: String,
  action: String,      // CREATE, UPDATE, DELETE, etc.
  resourceType: String, // USER, GROUP, OU
  resourceId: String,
  resourceName: String,
  changes: {
    before: Object,
    after: Object
  },
  status: String,       // SUCCESS, FAILED
  errorMessage: String,
  timestamp: Date
}
```

## 🛡️ Security Features

- ✅ HTTPS support (configure in production)
- ✅ JWT authentication
- ✅ Role-based access control
- ✅ Input validation (Joi)
- ✅ SQL injection protection (Mongoose)
- ✅ CORS configuration
- ✅ Helmet security headers
- ✅ Password hashing with bcrypt
- ✅ Audit logging for compliance

## 📱 Responsive Breakpoints

- **Mobile:** < 640px
- **Tablet:** 640px - 1024px
- **Desktop:** > 1024px

## 🧪 Testing

### Backend Tests
```bash
cd server
npm test
```

### Frontend Tests
```bash
cd client
npm test
```

## 🚀 Production Deployment

### Docker
```bash
docker-compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml up -d
```

### Kubernetes (future)
- Helm charts available in `k8s/` folder

### Important Production Steps:
1. Change `JWT_SECRET` to a strong random string
2. Enable HTTPS/SSL certificates
3. Set `NODE_ENV=production`
4. Configure proper LDAP SSL/TLS
5. Use environment-specific databases
6. Set up monitoring and alerting
7. Regular database backups
8. Rate limiting on API endpoints

## 📋 Roadmap

- [ ] Two-factor authentication (2FA)
- [ ] Microsoft Graph API integration
- [ ] Advanced reporting
- [ ] Single Sign-On (SSO)
- [ ] Mobile app
- [ ] API rate limiting
- [ ] Advanced search filters
- [ ] Bulk user import/export
- [ ] Password policy enforcement

## 🤝 Contributing

Contributions welcome! Please follow:
1. Create a feature branch
2. Commit changes
3. Submit pull request

## 📄 License

MIT License - feel free to use for personal and commercial projects

## 🆘 Troubleshooting

### LDAP Connection Error
```
Error: connect ECONNREFUSED
```
**Solution:** Verify LDAP_URL is correct and LDAP server is running

### JWT Invalid Token
```
Error: Invalid or expired token
```
**Solution:** Clear localStorage and login again

### MongoDB Connection Error
```
Error: connect ENOTFOUND localhost
```
**Solution:** Ensure MongoDB is running on localhost:27017

### CORS Error
```
Access to XMLHttpRequest blocked by CORS
```
**Solution:** Check CORS_ORIGIN environment variable matches frontend URL

## 📞 Support

For issues or questions:
1. Check the Troubleshooting section
2. Review API endpoints documentation
3. Check server logs: `docker logs ad-backend`
4. Check client console: Browser DevTools

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [LDAP.js Documentation](https://ldapjs.org/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)

---

**Created:** May 25, 2026  
**Last Updated:** May 25, 2026  
**Version:** 1.0.0
