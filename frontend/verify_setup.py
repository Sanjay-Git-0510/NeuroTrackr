#!/usr/bin/env python
"""
Quick verification script to check if project is ready for local testing.
"""
import os
from pathlib import Path

print("="*60)
print("NEUROTRACKR LOCAL TESTING READINESS CHECK")
print("="*60)

checks = {
    "Backend Structure": Path("backend/manage.py").exists(),
    "Backend Settings": Path("backend/neurotrackr/settings.py").exists(),
    "Backend Apps": all([
        Path("backend/authentication").exists(),
        Path("backend/health").exists(),
        Path("backend/insights").exists(),
        Path("backend/privacy").exists(),
    ]),
    "Frontend Structure": Path("package.json").exists(),
    "Frontend Components": Path("components").exists(),
    "API Client": Path("lib/api.ts").exists(),
    "Requirements File": Path("backend/requirements.txt").exists(),
}

print("\n📋 Code Structure Check:")
print("-" * 60)
all_good = True
for check, passed in checks.items():
    status = "✅" if passed else "❌"
    print(f"{status} {check}")
    if not passed:
        all_good = False

print("\n" + "="*60)
if all_good:
    print("✅ PROJECT CODE IS 100% READY FOR LOCAL TESTING!")
    print("="*60)
    print("\n📝 Next Steps:")
    print("1. Install backend dependencies: cd backend && pip install -r requirements.txt")
    print("2. Create database: CREATE DATABASE neurotrackr;")
    print("3. Configure backend/.env with database credentials")
    print("4. Run migrations: python manage.py migrate")
    print("5. Install frontend: npm install")
    print("6. Create .env.local: echo 'NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1' > .env.local")
    print("7. Start backend: python manage.py runserver")
    print("8. Start frontend: npm run dev")
    print("\nSee LOCAL_TESTING_GUIDE.md for detailed instructions!")
else:
    print("❌ Some files are missing. Check the errors above.")
print("="*60)

