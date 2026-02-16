# 🚀 START HERE - Quick Setup

## Follow These Steps in Order

### 1️⃣ Database (5 min)
```bash
mysql -u root -p
CREATE DATABASE neurotrackr;
EXIT;
```

### 2️⃣ Backend (15 min)
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
# Edit .env with your MySQL password
python manage.py migrate
python manage.py runserver
```

### 3️⃣ Frontend (10 min) - NEW TERMINAL
```bash
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1" > .env.local
npm run dev
```

### 4️⃣ Test
- Open http://localhost:3000
- Register → Onboard → Test modules

**See COMPLETE_SETUP_GUIDE.md for detailed instructions!**

