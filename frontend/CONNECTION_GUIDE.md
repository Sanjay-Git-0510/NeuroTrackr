# NeuroTrackr Connection Guide

Complete guide to connect the frontend to the backend and database.

## Prerequisites

1. **MySQL Database** - Install and run MySQL server
2. **Python 3.10+** - For Django backend
3. **Node.js 18+** - For Next.js frontend

## Step 1: Database Setup

### 1.1 Create MySQL Database

```sql
CREATE DATABASE neurotrackr CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 1.2 Create Database User (Optional but Recommended)

```sql
CREATE USER 'neurotrackr_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON neurotrackr.* TO 'neurotrackr_user'@'localhost';
FLUSH PRIVILEGES;
```

## Step 2: Backend Configuration

### 2.1 Navigate to Backend Directory

```bash
cd backend
```

### 2.2 Create Virtual Environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

### 2.3 Install Dependencies

```bash
pip install -r requirements.txt
```

### 2.4 Configure Environment Variables

Create `.env` file in `backend/` directory:

```env
# Django Settings
DEBUG=True
SECRET_KEY=your-secret-key-here-change-in-production
ALLOWED_HOSTS=localhost,127.0.0.1

# Database Configuration
DB_NAME=neurotrackr
DB_USER=root
DB_PASSWORD=your-db-password
DB_HOST=localhost
DB_PORT=3306

# CORS Settings (Frontend URL)
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# Email Configuration (for password reset)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-email-password
DEFAULT_FROM_EMAIL=noreply@neurotrackr.com

# Frontend URL (for password reset links)
FRONTEND_URL=http://localhost:3000

# Blockchain Settings (optional)
BLOCKCHAIN_ENABLED=False
BLOCKCHAIN_NODE_URL=

# AI Service Settings (optional)
AI_SERVICE_URL=
AI_SERVICE_API_KEY=
AI_SERVICE_TIMEOUT=30
```

### 2.5 Test Database Connection

```bash
python connect_db.py
```

This will:
- Test database connection
- Verify database exists
- Optionally run migrations

### 2.6 Run Database Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 2.7 Create Superuser (Optional)

```bash
python manage.py createsuperuser
```

### 2.8 Start Backend Server

```bash
# Option 1: Use the start script (recommended)
python start_server.py

# Option 2: Use Django directly
python manage.py runserver
```

Backend will be available at: `http://localhost:8000`

## Step 3: Frontend Configuration

### 3.1 Navigate to Project Root

```bash
cd ..  # If you're in backend directory
```

### 3.2 Install Frontend Dependencies

```bash
npm install
# or
pnpm install
# or
yarn install
```

### 3.3 Configure Environment Variables

Create `.env.local` file in project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 3.4 Start Frontend Development Server

```bash
npm run dev
# or
pnpm dev
# or
yarn dev
```

Frontend will be available at: `http://localhost:3000`

## Step 4: Verify Connection

### 4.1 Test Backend API

Open browser and visit:
- `http://localhost:8000/api/v1/` - Should show API structure (or 404 if no root endpoint)
- `http://localhost:8000/admin/` - Django admin (if superuser created)

### 4.2 Test Frontend Connection

1. Open `http://localhost:3000`
2. Try to register a new account
3. Check browser console for any CORS errors
4. Check backend logs for API requests

### 4.3 Common Issues

#### CORS Errors

If you see CORS errors in browser console:
1. Check `CORS_ALLOWED_ORIGINS` in backend `.env`
2. Ensure frontend URL matches exactly (including port)
3. Restart backend server after changing CORS settings

#### Database Connection Errors

If database connection fails:
1. Verify MySQL server is running
2. Check database credentials in `.env`
3. Ensure database exists: `CREATE DATABASE neurotrackr;`
4. Test connection: `python backend/connect_db.py`

#### 401 Unauthorized Errors

If you see 401 errors:
1. Check if user is logged in
2. Verify JWT token is being sent in requests
3. Check token expiration (default: 1 hour)
4. Try logging in again to get new tokens

## Step 5: First User Flow

### 5.1 Register Account

1. Go to `http://localhost:3000`
2. Click "Register" (if available) or use login form
3. Fill in username, email, and password
4. Submit registration

### 5.2 Complete Onboarding

After registration/login, you'll be prompted to complete onboarding:
- Name/alias
- Age
- Gender (optional)
- Height (cm)
- Weight (kg)
- Lifestyle level
- Health preferences
- Consent acknowledgment

**Important**: You cannot access health modules until onboarding is complete!

### 5.3 Set Up Goals

After onboarding:
1. Define initial goals (Fitness, Sleep, Nutrition, Habits, Wellness)
2. Goals are mandatory before accessing dashboard

### 5.4 Use Health Modules

Once onboarding and goals are complete:
- Stress Tracker
- Sleep Tracker
- Nutrition Tracker
- Women's Health
- Body Composition
- Goals & Streaks
- Health Insights (requires 2+ modules with data)

## API Endpoints Reference

### Authentication
- `POST /api/v1/auth/register/` - Register new user
- `POST /api/v1/auth/login/` - Login
- `POST /api/v1/auth/logout/` - Logout
- `POST /api/v1/auth/token/refresh/` - Refresh JWT token
- `POST /api/v1/auth/onboarding/` - Complete onboarding
- `GET /api/v1/auth/profile/` - Get user profile
- `POST /api/v1/auth/forgot-password/` - Request password reset
- `POST /api/v1/auth/reset-password/` - Reset password

### Health Modules
- `GET /api/v1/health/stress/` - List stress logs
- `POST /api/v1/health/stress/` - Create stress log
- `GET /api/v1/health/sleep/` - List sleep logs
- `POST /api/v1/health/sleep/` - Create sleep log
- `GET /api/v1/health/nutrition/` - List nutrition logs
- `POST /api/v1/health/nutrition/` - Create nutrition log
- `GET /api/v1/health/goals/` - List goals
- `POST /api/v1/health/goals/` - Create goal
- `GET /api/v1/health/streak/` - Get streak info

### Insights
- `GET /api/v1/insights/` - List insights
- `POST /api/v1/insights/` - Generate insights (requires 2+ modules)

## Troubleshooting

### Backend Won't Start

1. Check Python version: `python --version` (need 3.10+)
2. Verify virtual environment is activated
3. Check all dependencies installed: `pip list`
4. Verify `.env` file exists and has correct values
5. Check database connection: `python connect_db.py`

### Frontend Won't Connect

1. Verify backend is running on port 8000
2. Check `NEXT_PUBLIC_API_URL` in `.env.local`
3. Check browser console for errors
4. Verify CORS settings in backend
5. Check network tab in browser dev tools

### Database Errors

1. Ensure MySQL is running
2. Verify database exists
3. Check user permissions
4. Verify connection credentials
5. Check MySQL logs for errors

### Migration Errors

1. Check for pending migrations: `python manage.py showmigrations`
2. Try fake migration: `python manage.py migrate --fake`
3. Reset database (development only): Drop and recreate database
4. Check for model conflicts

## Development Tips

1. **Use Django Admin**: Create superuser to access admin panel at `/admin/`
2. **Check Logs**: Backend logs are in `backend/logs/neurotrackr.log`
3. **API Testing**: Use Postman or curl to test API endpoints
4. **Database Browser**: Use MySQL Workbench or phpMyAdmin to view data
5. **Hot Reload**: Both frontend and backend support hot reload during development

## Production Deployment

For production:
1. Set `DEBUG=False` in backend `.env`
2. Generate new `SECRET_KEY`
3. Configure proper `ALLOWED_HOSTS`
4. Set up proper database (not SQLite)
5. Configure HTTPS
6. Set up proper email service
7. Configure AI service URL
8. Set up blockchain node (if using)
9. Configure proper CORS origins
10. Set up monitoring and logging

## Support

For issues:
1. Check logs: `backend/logs/neurotrackr.log`
2. Check browser console for frontend errors
3. Verify all environment variables are set
4. Ensure all services are running
5. Check network connectivity

