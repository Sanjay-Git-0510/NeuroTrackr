# 🚀 Complete Setup Guide - NeuroTrackr

Step-by-step instructions to set up and run everything locally.

---

## 📋 Prerequisites Check

Before starting, ensure you have:
- ✅ Python 3.10+ installed
- ✅ Node.js 18+ installed  
- ✅ MySQL installed and running
- ✅ Git (optional)

**Check versions:**
```bash
python --version
node --version
mysql --version
```

---

## 🗄️ STEP 1: Database Setup (5 minutes)

### 1.1 Start MySQL Service
```bash
# Windows: MySQL should start automatically
# Or start from Services if needed

# Linux/Mac:
sudo systemctl start mysql
# or
brew services start mysql
```

### 1.2 Create Database
```bash
# Open MySQL command line
mysql -u root -p
# Enter your MySQL root password when prompted
```

```sql
-- Create the database
CREATE DATABASE neurotrackr CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Verify it was created
SHOW DATABASES;

-- Exit MySQL
EXIT;
```

**✅ Database created!**

---

## 🔧 STEP 2: Backend Setup (15 minutes)

### 2.1 Navigate to Backend Directory
```bash
cd backend
```

### 2.2 Create Virtual Environment
```bash
# Create virtual environment
python -m venv venv

# Verify it was created (you should see venv folder)
```

### 2.3 Activate Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

**You should see `(venv)` in your terminal prompt**

### 2.4 Install Backend Dependencies
```bash
# Upgrade pip first
python -m pip install --upgrade pip

# Install all dependencies
pip install -r requirements.txt

# This will take a few minutes...
```

### 2.5 Configure Environment File
```bash
# Check if .env exists
dir .env  # Windows
# or
ls .env   # Linux/Mac

# If .env doesn't exist, create it from example
copy .env.example .env  # Windows
# or
cp .env.example .env   # Linux/Mac
```

**Edit `backend/.env` file with your text editor:**
```env
# Django Settings
DEBUG=True
SECRET_KEY=django-insecure-change-me-in-production
ALLOWED_HOSTS=localhost,127.0.0.1

# Database Configuration - UPDATE THESE!
DB_NAME=neurotrackr
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD_HERE
DB_HOST=localhost
DB_PORT=3306

# CORS Settings
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# Email Configuration (optional for now)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=
EMAIL_HOST_PASSWORD=
DEFAULT_FROM_EMAIL=noreply@neurotrackr.com

# Frontend URL
FRONTEND_URL=http://localhost:3000

# AI Service (optional - leave empty for now)
AI_SERVICE_URL=
AI_SERVICE_API_KEY=
AI_SERVICE_TIMEOUT=30

# Blockchain (optional - leave as is)
BLOCKCHAIN_ENABLED=False
BLOCKCHAIN_NODE_URL=
```

**⚠️ IMPORTANT:** Replace `YOUR_MYSQL_PASSWORD_HERE` with your actual MySQL root password!

### 2.6 Test Database Connection
```bash
python connect_db.py
```

**Expected output:**
```
✅ Database connection successful
✅ Database 'neurotrackr' is accessible
```

If you see errors, check your `.env` file credentials.

### 2.7 Run Database Migrations
```bash
# Create migrations (if needed)
python manage.py makemigrations

# Apply migrations to database
python manage.py migrate
```

**Expected output:** You should see migrations being applied for all apps.

### 2.8 Create Superuser (Optional - for admin access)
```bash
python manage.py createsuperuser
```

**Follow prompts:**
- Username: (enter a username)
- Email: (enter email or press Enter)
- Password: (enter password - it won't show)
- Password again: (confirm password)

### 2.9 Start Backend Server
```bash
python manage.py runserver
```

**Expected output:**
```
Starting development server at http://127.0.0.1:8000/
Quit the server with CTRL-BREAK.
```

**✅ Backend is running! Keep this terminal open.**

**Test it:** Open browser and go to:
- http://localhost:8000/admin/ (Django admin - use superuser credentials)
- http://localhost:8000/api/v1/ (API root)

---

## 🎨 STEP 3: Frontend Setup (10 minutes)

### 3.1 Open New Terminal
**⚠️ Keep the backend terminal running! Open a NEW terminal window.**

### 3.2 Navigate to Project Root
```bash
# Make sure you're in the project root (not backend folder)
cd C:\neurotrackr  # Windows - adjust path if needed
# or
cd ~/neurotrackr   # Linux/Mac - adjust path if needed

# Verify you're in the right place (should see package.json)
dir package.json  # Windows
# or
ls package.json   # Linux/Mac
```

### 3.3 Install Frontend Dependencies
```bash
# Install all npm packages
npm install

# This will take a few minutes...
# Alternative if you prefer pnpm:
# pnpm install
```

### 3.4 Create Frontend Environment File
```bash
# Create .env.local file
echo "NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1" > .env.local  # Windows PowerShell
# or
echo NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1 > .env.local   # Windows CMD
# or
echo "NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1" > .env.local  # Linux/Mac
```

**Or manually create `.env.local` file in project root with:**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 3.5 Start Frontend Development Server
```bash
npm run dev
# or
pnpm dev
```

**Expected output:**
```
  ▲ Next.js 16.0.10
  - Local:        http://localhost:3000
  - Ready in X seconds
```

**✅ Frontend is running! Keep this terminal open too.**

**Test it:** Open browser and go to:
- http://localhost:3000 (Your application!)

---

## ✅ STEP 4: Verify Everything Works (5 minutes)

### 4.1 Check Both Servers Are Running
- ✅ Backend terminal: Should show Django server running on :8000
- ✅ Frontend terminal: Should show Next.js server running on :3000

### 4.2 Test in Browser

1. **Open:** http://localhost:3000

2. **Register Account:**
   - Click "Register" or use login form
   - Create a new account
   - Should redirect or show success

3. **Login:**
   - Use your credentials
   - Should log in successfully

4. **Complete Onboarding:**
   - Fill in all required fields:
     - Name/Alias
     - Age
     - Height (cm)
     - Weight (kg)
     - Lifestyle level
     - Health preferences
     - Consent acknowledgment
   - Submit
   - Should calculate BMI and complete onboarding

5. **Test Health Modules:**
   - Try Stress Tracker: Enter some text, submit
   - Try Sleep Tracker: Enter sleep/wake times
   - Try Nutrition Tracker: Enter meals
   - Try Body Composition: Enter measurements

6. **Check Browser Console:**
   - Press F12
   - Go to Console tab
   - Should see no errors (warnings are okay)

---

## 🐛 Troubleshooting

### Backend Issues

**Problem: "Module not found"**
```bash
# Make sure virtual environment is activated
venv\Scripts\activate  # Windows
# Then reinstall:
pip install -r requirements.txt
```

**Problem: "Database connection failed"**
```bash
# Check MySQL is running
# Verify .env file has correct credentials
# Test connection:
python connect_db.py
```

**Problem: "Port 8000 already in use"**
```bash
# Use a different port:
python manage.py runserver 8001
# Then update .env.local: NEXT_PUBLIC_API_URL=http://localhost:8001/api/v1
```

### Frontend Issues

**Problem: "Module not found"**
```bash
# Reinstall dependencies:
npm install
```

**Problem: "CORS errors in browser"**
- Check `CORS_ALLOWED_ORIGINS` in `backend/.env`
- Ensure it includes `http://localhost:3000`
- Restart backend server

**Problem: "Port 3000 already in use"**
```bash
# Use a different port:
npm run dev -- -p 3001
```

### Database Issues

**Problem: "Access denied for user"**
- Check MySQL user and password in `.env`
- Verify user has permissions:
```sql
GRANT ALL PRIVILEGES ON neurotrackr.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
```

**Problem: "Database doesn't exist"**
- Go back to Step 1 and create database
- Verify database name in `.env` matches

---

## 📊 Quick Status Check

Run these commands to verify:

```bash
# Check backend (in backend folder with venv activated)
python manage.py check

# Check database connection
python connect_db.py

# Check frontend (in project root)
npm run build  # Should complete without errors
```

---

## 🎉 Success Checklist

You're all set when:
- [x] MySQL database `neurotrackr` exists
- [x] Backend server running on :8000
- [x] Frontend server running on :3000
- [x] Can access http://localhost:3000
- [x] Can register/login
- [x] Can complete onboarding
- [x] Can use health modules
- [x] No errors in browser console

---

## 🚀 Next Steps After Setup

1. **Explore the application:**
   - Test all health modules
   - Generate insights (need 2+ modules with data)
   - Check admin panel at http://localhost:8000/admin/

2. **Development:**
   - Make code changes
   - Both servers auto-reload on changes
   - Check logs in terminals

3. **Production Deployment:**
   - See `DEPLOYMENT_CHECKLIST.md`
   - Configure production settings
   - Build frontend: `npm run build`

---

## 📝 Summary

**Total Setup Time:** ~30 minutes

**Steps:**
1. ✅ Database: Create MySQL database (5 min)
2. ✅ Backend: Setup Django, install deps, configure, migrate (15 min)
3. ✅ Frontend: Install deps, configure, start (10 min)
4. ✅ Test: Verify everything works (5 min)

**You're ready to test locally!** 🎉

---

## 💡 Quick Reference

**Backend commands:**
```bash
cd backend
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

**Frontend commands:**
```bash
npm install
npm run dev
```

**Database:**
```sql
CREATE DATABASE neurotrackr;
```

**URLs:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api/v1
- Admin: http://localhost:8000/admin/

---

**Follow these steps and you'll have everything running!** 🚀

