# NeuroTrackr Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### 1. Database Setup

```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE neurotrackr CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### 2. Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment (edit .env file)
# Update DB_PASSWORD and other settings

# Test database connection
python connect_db.py

# Run migrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Start server
python start_server.py
# OR
python manage.py runserver
```

Backend runs on: `http://localhost:8000`

### 3. Frontend Setup

```bash
# From project root
# Install dependencies
npm install
# or
pnpm install

# Create .env.local file
echo "NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1" > .env.local

# Start frontend
npm run dev
# or
pnpm dev
```

Frontend runs on: `http://localhost:3000`

## ✅ Verify Connection

1. Open `http://localhost:3000`
2. Try to register/login
3. Check browser console for errors
4. Check backend terminal for API requests

## 🔧 Troubleshooting

### CORS Errors
- Check `CORS_ALLOWED_ORIGINS` in `backend/.env`
- Ensure it includes `http://localhost:3000`

### Database Connection
- Run: `python backend/connect_db.py`
- Verify MySQL is running
- Check database credentials in `.env`

### 401 Unauthorized
- Check if user is logged in
- Verify JWT tokens in localStorage
- Try logging in again

## 📚 Full Documentation

See `CONNECTION_GUIDE.md` for detailed setup instructions.

