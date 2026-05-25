# Getting Started - Active Directory Management Application

Welcome! This is a complete, production-ready Active Directory management dashboard.

## 🚀 START HERE

### 1️⃣ First Time Setup (Choose One)

#### Option A: Local Development (Recommended for Development)

```bash
# Terminal 1: Backend
cd server
npm install
cp .env.example .env
# ← Edit .env with your LDAP settings
npm run dev

# Terminal 2: Frontend  
cd client
npm install
npm start

# Terminal 3: Database
mongod
# OR: docker run -d -p 27017:27017 mongo
```

#### Option B: Docker (Recommended for Production)

```bash
docker-compose -f docker/docker-compose.yml up -d
```

### 2️⃣ Configure LDAP

Edit `server/.env`:
```env
LDAP_URL=ldap://your-ad-server.com
LDAP_BIND_DN=cn=admin,dc=example,dc=com
LDAP_BIND_PASSWORD=your-password
LDAP_BASE_DN=dc=example,dc=com
JWT_SECRET=change-this-to-random-secret
```

### 3️⃣ Access Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api
- **Health Check:** http://localhost:5000/health

### 4️⃣ Login

Use your LDAP credentials:
- Username: `your-ldap-username`
- Password: `your-ldap-password`

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| **README.md** | Full documentation & features |
| **SETUP.md** | Detailed setup & troubleshooting |
| **QUICK_REFERENCE.md** | Commands & API examples |
| **PROJECT_SUMMARY.md** | What was built & overview |

---

## 🎯 What You Can Do

### 👥 User Management
- View all users
- Search users by name/email
- Create new users
- Update user information
- Delete users
- Reset passwords

### 📊 Dashboard
- View user statistics
- See active/inactive counts
- View charts and trends
- Real-time analytics

### 📝 Audit Logs
- Track all admin actions
- View change history
- Export logs to CSV
- Filter by admin/action/resource

### 👨‍💼 Groups
- View all groups
- Add/remove users from groups
- Manage group membership

### 🗂️ Organizational Units
- Browse OU structure
- View users in OUs
- Navigate hierarchy

---

## 🔧 Project Structure

```
├── server/          ← Backend API (Node.js/Express)
├── client/          ← Frontend UI (React)
├── docker/          ← Docker configuration
├── README.md        ← Full documentation
├── SETUP.md         ← Setup guide
└── .env.example     ← Configuration template
```

---

## 💡 Common Tasks

### Start Development
```bash
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm start

# Terminal 3
mongod
```

### Deploy with Docker
```bash
docker-compose -f docker/docker-compose.yml up -d
```

### View Logs
```bash
docker-compose -f docker/docker-compose.yml logs -f backend
```

### Export Audit Logs
```bash
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/audit/export/csv > logs.csv
```

### Stop Docker Services
```bash
docker-compose -f docker/docker-compose.yml down
```

---

## 🆘 Need Help?

### Can't login?
- Verify LDAP server is accessible
- Check LDAP_URL in server/.env
- Verify your LDAP credentials
- Check firewall allows LDAP port (389)

### Backend won't start?
- Ensure MongoDB is running
- Check .env has all required variables
- Verify port 5000 is not in use
- Check logs: `docker logs ad-backend`

### Frontend shows errors?
- Check browser console (F12)
- Verify API_URL in client .env
- Ensure backend is running
- Check Network tab in DevTools

### Can't find files?
- All code is in `server/` and `client/` folders
- Configuration is in `.env` files
- Documentation is in `.md` files
- Docker files are in `docker/` folder

---

## 📋 Quick Checklist

- [ ] Cloned/downloaded the project
- [ ] Installed Node.js 18+
- [ ] Installed MongoDB locally or have Docker
- [ ] Configured LDAP in `server/.env`
- [ ] Started MongoDB
- [ ] Started backend (`npm run dev` in server/)
- [ ] Started frontend (`npm start` in client/)
- [ ] Logged in with LDAP credentials
- [ ] Explored the dashboard

---

## 🎓 Learn More

**Frontend Tech:**
- React 18 - https://react.dev
- Tailwind CSS - https://tailwindcss.com
- Axios - https://axios-http.com

**Backend Tech:**
- Express.js - https://expressjs.com
- LDAP.js - https://ldapjs.org
- MongoDB - https://docs.mongodb.com

**DevOps:**
- Docker - https://docs.docker.com
- Docker Compose - https://docs.docker.com/compose

---

## 🚀 Next Steps

1. ✅ Start the application (local or Docker)
2. ✅ Login with your credentials
3. ✅ Explore all pages
4. ✅ Create a test user
5. ✅ Check audit logs
6. ✅ Read full documentation (README.md)
7. ✅ Deploy to production (see SETUP.md)

---

## 📞 Support

For detailed instructions, see:
- **Setup:** SETUP.md
- **Features:** README.md  
- **Quick Ref:** QUICK_REFERENCE.md
- **Overview:** PROJECT_SUMMARY.md

---

**🎉 You're all set! Start the application and enjoy!**

Version 1.0.0 | May 25, 2026

