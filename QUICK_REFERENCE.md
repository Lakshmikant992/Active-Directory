# Quick Reference Guide

## 🎯 Quick Commands

### Local Development
```bash
# Backend
cd server && npm run dev

# Frontend (new terminal)
cd client && npm start

# Access: http://localhost:3000
```

### Docker
```bash
# Start all services
docker-compose -f docker/docker-compose.yml up -d

# Stop services
docker-compose -f docker/docker-compose.yml down

# View logs
docker-compose -f docker/docker-compose.yml logs -f backend
```

### Database
```bash
# Start MongoDB
mongod

# Or Docker
docker run -d -p 27017:27017 mongo
```

---

## 🔑 Login
- **URL:** http://localhost:3000
- **Username:** Your LDAP username
- **Password:** Your LDAP password

---

## 📋 Configuration

### Edit LDAP Settings
```bash
# In server/.env
LDAP_URL=ldap://your-server.com
LDAP_BIND_DN=cn=admin,dc=example,dc=com
LDAP_BIND_PASSWORD=your-password
LDAP_BASE_DN=dc=example,dc=com
```

### Generate JWT Secret
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 🔧 API Examples

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user","password":"pass"}'
```

### Get Users
```bash
curl -X GET http://localhost:5000/api/users \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create User
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"uid":"newuser","cn":"New User","mail":"user@example.com"}'
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| LDAP Connection Error | Verify LDAP_URL and credentials in .env |
| MongoDB Connection Error | Ensure mongod is running |
| CORS Error | Check CORS_ORIGIN in .env matches frontend URL |
| Port in Use | Kill process on port: `lsof -ti:5000 \| xargs kill -9` |
| Token Expired | Clear localStorage and login again |

---

## 📊 Project Stats

- **Frontend Components:** 7+
- **Backend Routes:** 5
- **API Endpoints:** 20+
- **Database Collections:** 1 (AuditLog)
- **Authentication:** JWT + LDAP
- **Lines of Code:** 2000+

---

## 🎨 UI Pages

1. **Login** - LDAP authentication
2. **Dashboard** - Stats and charts
3. **Users** - User management
4. **Groups** - Group management
5. **OUs** - OU browsing
6. **Audit Logs** - Change history

---

## 🔐 Security Features

✅ JWT Authentication  
✅ LDAP Integration  
✅ Role-Based Access  
✅ Audit Logging  
✅ CORS Protection  
✅ Input Validation  
✅ Security Headers  
✅ Password Hashing  

---

## 📱 Responsive

✅ Mobile (< 640px)  
✅ Tablet (640-1024px)  
✅ Desktop (> 1024px)  

---

## 📝 Notes

- Default role: Viewer (set in auth route)
- Audit logs stored in MongoDB
- All sensitive data in .env
- JWT expires in 24 hours
- LDAP searches on user base DN

---

**Next:** See README.md for full documentation

