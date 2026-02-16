#!/usr/bin/env python
"""
Comprehensive connection testing script for NeuroTrackr.

Tests:
1. Database connection
2. Backend API endpoints
3. Frontend-backend connectivity
4. All required configurations
"""
import os
import sys
import subprocess
import requests
import json
from pathlib import Path

# Colors for output
GREEN = '\033[92m'
RED = '\033[91m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RESET = '\033[0m'

def print_status(message, status="INFO"):
    """Print colored status message."""
    colors = {
        "SUCCESS": GREEN,
        "ERROR": RED,
        "WARNING": YELLOW,
        "INFO": BLUE
    }
    color = colors.get(status, RESET)
    print(f"{color}[{status}]{RESET} {message}")

def check_file_exists(filepath, description):
    """Check if a file exists."""
    if os.path.exists(filepath):
        print_status(f"{description}: Found", "SUCCESS")
        return True
    else:
        print_status(f"{description}: NOT FOUND at {filepath}", "ERROR")
        return False

def check_env_file():
    """Check environment configuration files."""
    print("\n" + "="*60)
    print("CHECKING ENVIRONMENT FILES")
    print("="*60)
    
    backend_env = Path("backend/.env")
    frontend_env = Path(".env.local")
    
    backend_ok = check_file_exists(backend_env, "Backend .env file")
    frontend_ok = check_file_exists(frontend_env, "Frontend .env.local file")
    
    if not backend_ok:
        print_status("Create backend/.env from backend/.env.example", "WARNING")
    
    if not frontend_ok:
        print_status("Create .env.local with NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1", "WARNING")
    
    return backend_ok and frontend_ok

def check_database_connection():
    """Test database connection."""
    print("\n" + "="*60)
    print("TESTING DATABASE CONNECTION")
    print("="*60)
    
    try:
        # Change to backend directory
        os.chdir("backend")
        
        # Setup Django
        os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'neurotrackr.settings')
        
        import django
        django.setup()
        
        from django.db import connection
        from django.conf import settings
        
        # Test connection
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            result = cursor.fetchone()
            
        db_info = settings.DATABASES['default']
        print_status(f"Database: {db_info['NAME']}", "SUCCESS")
        print_status(f"Host: {db_info['HOST']}", "SUCCESS")
        print_status(f"User: {db_info['USER']}", "SUCCESS")
        print_status("Connection: SUCCESSFUL", "SUCCESS")
        
        # Check if migrations are needed
        from django.core.management import call_command
        from io import StringIO
        
        output = StringIO()
        call_command('showmigrations', '--list', stdout=output)
        migrations = output.getvalue()
        
        if '[ ]' in migrations:
            print_status("Some migrations are pending. Run: python manage.py migrate", "WARNING")
        else:
            print_status("All migrations applied", "SUCCESS")
        
        os.chdir("..")
        return True
        
    except Exception as e:
        print_status(f"Database connection failed: {str(e)}", "ERROR")
        print_status("Check your database credentials in backend/.env", "WARNING")
        os.chdir("..")
        return False

def check_backend_api():
    """Test backend API endpoints."""
    print("\n" + "="*60)
    print("TESTING BACKEND API")
    print("="*60)
    
    base_url = "http://localhost:8000"
    endpoints = [
        ("/api/v1/auth/register/", "POST"),
        ("/api/v1/auth/login/", "POST"),
        ("/api/v1/health/stress/", "GET"),
    ]
    
    try:
        # Test if server is running
        response = requests.get(f"{base_url}/admin/", timeout=2)
        print_status("Backend server: RUNNING", "SUCCESS")
        print_status(f"Server URL: {base_url}", "SUCCESS")
        
        # Test API endpoints (expect 401/403 for protected endpoints)
        for endpoint, method in endpoints:
            try:
                if method == "GET":
                    resp = requests.get(f"{base_url}{endpoint}", timeout=2)
                else:
                    resp = requests.post(f"{base_url}{endpoint}", json={}, timeout=2)
                
                if resp.status_code in [200, 201, 400, 401, 403]:
                    print_status(f"{endpoint}: Accessible (Status: {resp.status_code})", "SUCCESS")
                else:
                    print_status(f"{endpoint}: Unexpected status {resp.status_code}", "WARNING")
            except requests.exceptions.RequestException as e:
                print_status(f"{endpoint}: Not accessible - {str(e)}", "ERROR")
        
        return True
        
    except requests.exceptions.ConnectionError:
        print_status("Backend server: NOT RUNNING", "ERROR")
        print_status("Start backend with: cd backend && python manage.py runserver", "WARNING")
        return False
    except Exception as e:
        print_status(f"Backend test error: {str(e)}", "ERROR")
        return False

def check_frontend():
    """Check frontend setup."""
    print("\n" + "="*60)
    print("CHECKING FRONTEND")
    print("="*60)
    
    # Check if node_modules exists
    if os.path.exists("node_modules"):
        print_status("Node modules: Installed", "SUCCESS")
    else:
        print_status("Node modules: NOT INSTALLED", "ERROR")
        print_status("Run: npm install", "WARNING")
        return False
    
    # Check package.json
    if os.path.exists("package.json"):
        print_status("package.json: Found", "SUCCESS")
    else:
        print_status("package.json: NOT FOUND", "ERROR")
        return False
    
    # Check if .next exists (build directory)
    if os.path.exists(".next"):
        print_status("Next.js build: Found", "SUCCESS")
    else:
        print_status("Next.js build: Not found (run 'npm run build' for production)", "WARNING")
    
    return True

def check_api_client():
    """Check if API client is properly configured."""
    print("\n" + "="*60)
    print("CHECKING API CLIENT")
    print("="*60)
    
    api_file = Path("lib/api.ts")
    if api_file.exists():
        print_status("API client file: Found", "SUCCESS")
        
        # Check if API_URL is configured
        content = api_file.read_text()
        if "NEXT_PUBLIC_API_URL" in content or "localhost:8000" in content:
            print_status("API URL configuration: Found", "SUCCESS")
        else:
            print_status("API URL configuration: Check .env.local", "WARNING")
    else:
        print_status("API client file: NOT FOUND", "ERROR")
        return False
    
    return True

def generate_status_report():
    """Generate comprehensive status report."""
    print("\n" + "="*60)
    print("COMPREHENSIVE STATUS REPORT")
    print("="*60)
    
    results = {
        "Environment Files": check_env_file(),
        "Database Connection": check_database_connection(),
        "Backend API": check_backend_api(),
        "Frontend Setup": check_frontend(),
        "API Client": check_api_client(),
    }
    
    print("\n" + "="*60)
    print("SUMMARY")
    print("="*60)
    
    all_passed = all(results.values())
    
    for check, passed in results.items():
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status}: {check}")
    
    print("\n" + "="*60)
    if all_passed:
        print_status("ALL CHECKS PASSED - Project is ready!", "SUCCESS")
    else:
        print_status("SOME CHECKS FAILED - Review warnings above", "WARNING")
    print("="*60)
    
    return all_passed

if __name__ == "__main__":
    print("\n" + "="*60)
    print("NEUROTRACKR CONNECTION TEST")
    print("="*60)
    
    # Change to project root
    script_dir = Path(__file__).parent
    os.chdir(script_dir)
    
    try:
        generate_status_report()
    except KeyboardInterrupt:
        print_status("\nTest interrupted by user", "WARNING")
    except Exception as e:
        print_status(f"\nTest error: {str(e)}", "ERROR")
        import traceback
        traceback.print_exc()

