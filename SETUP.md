# SETUP GUIDE

## Quick Start - Local Development

### Step 1: Install Dependencies

#### Backend
```bash
cd server
npm install
```

#### Frontend
```bash
cd ../client
npm install
```

### Step 2: Configure Environment

Copy `.env.example` to `.env` in the server folder:

```bash
cd server
cp .env.example .env
```

Edit `server/.env` with your LDAP configuration:

```env
LDAP_URL=ldap://your-active-directory-server.com
LDAP_BIND_DN=cn=admin,dc=example,dc=com
LDAP_BIND_PASSWORD=your-ldap-password
LDAP_BASE_DN=dc=example,dc=com
JWT_SECRET=generate-a-random-secret-key-here
```

### Step 3: Start MongoDB

**Windows (using WSL or Chocolatey):**
```bash
mongod
```

**Docker:**
```bash
docker run -d -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=password mongo
```

### Step 4: Start Backend Server

```bash
cd server
npm run dev
```

Expected output:
```
🚀 Server running on port 5000
✅ MongoDB connected
✅ LDAP Connected
```

### Step 5: Start Frontend (new terminal)

```bash
cd client
npm start
```

Expected output:
```
Compiled successfully!
You can now view ad-management-client in the browser.
  Local:            http://localhost:3000
```

### Step 6: Login

Visit http://localhost:3000 and login with your LDAP credentials

---

## Docker Deployment

### Quick Deploy

```bash
# From project root
docker-compose -f docker/docker-compose.yml up -d

# Check status
docker-compose -f docker/docker-compose.yml ps

# View logs
docker-compose -f docker/docker-compose.yml logs -f backend

# Stop
docker-compose -f docker/docker-compose.yml down
```

### Production Deploy

Update `docker/docker-compose.yml` environment variables before deploying:

```yaml
environment:
  LDAP_URL: ldap://your-production-ad-server.com
  LDAP_BIND_DN: cn=service-account,dc=company,dc=com
  LDAP_BIND_PASSWORD: ${LDAP_PASSWORD}  # Set via -e flag
  JWT_SECRET: ${JWT_SECRET}              # Set via -e flag
  NODE_ENV: production
```

Deploy with secrets:

```bash
docker-compose -f docker/docker-compose.yml up -d \
  -e LDAP_PASSWORD="password123" \
  -e JWT_SECRET="random-secret-key"
```

---

## Troubleshooting

### Issue: LDAP Connection Refused
```
Error: connect ECONNREFUSED
```

**Fix:**
1. Verify LDAP server URL is correct
2. Check firewall allows LDAP port (389 or 636)
3. Verify credentials in .env

```bash
# Test LDAP connectivity
telnet your-ad-server.com 389
```

### Issue: MongoDB Connection Error
```
Error: connect ENOTFOUND
```

**Fix:**
1. Ensure MongoDB is running
2. Check MongoDB connection string in .env
3. Verify MongoDB credentials

```bash
# Test MongoDB
mongo "mongodb://localhost:27017"
```

### Issue: CORS Error
```
Access to XMLHttpRequest blocked by CORS
```

**Fix:**
- Update `CORS_ORIGIN` in server `.env` to match frontend URL
- For local dev: `http://localhost:3000`

### Issue: Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Fix:**
- Windows: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`
- Linux/Mac: `lsof -ti:5000 | xargs kill -9`

---

## Additional Commands

### Backend

```bash
# Development with auto-restart
npm run dev

# Production
NODE_ENV=production npm start

# Run tests
npm test

# Lint code
npm run lint
```

### Frontend

```bash
# Start dev server
npm start

# Build for production
npm run build

# Run tests
npm test

# Eject (one-way operation)
npm run eject
```

### Docker

```bash
# Build custom images
docker build -t ad-backend:latest -f docker/Dockerfile server/
docker build -t ad-frontend:latest -f docker/Dockerfile.client client/

# Run containers
docker run -d -p 5000:5000 --name ad-backend ad-backend:latest
docker run -d -p 3000:3000 --name ad-frontend ad-frontend:latest

# View logs
docker logs -f ad-backend

# Remove containers
docker rm ad-backend ad-frontend
```

---

## Database Setup

### Initialize MongoDB Collections

Collections are auto-created on first use. To manually initialize:

```javascript
// In MongoDB shell
use ad-management;
db.createCollection("auditLogs");
db.auditLogs.createIndex({ "timestamp": -1 });
db.auditLogs.createIndex({ "adminId": 1 });
db.auditLogs.createIndex({ "resourceType": 1 });
```

---

## Security Checklist

- [ ] Change `JWT_SECRET` to a strong random value
- [ ] Use HTTPS in production
- [ ] Set strong LDAP bind password
- [ ] Configure firewall rules
- [ ] Enable MongoDB authentication
- [ ] Set up CORS for production domain
- [ ] Regular database backups
- [ ] Monitor audit logs regularly
- [ ] Update dependencies: `npm audit fix`
- [ ] Enable rate limiting (future feature)

---

## Support

For issues:
1. Check logs: `docker logs <container>`
2. Verify .env configuration
3. Test connectivity to LDAP and MongoDB
4. Check browser console for frontend errors (F12)

