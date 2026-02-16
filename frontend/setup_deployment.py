#!/usr/bin/env python
"""
Deployment setup script for NeuroTrackr.

Automates the setup process for deployment readiness.
"""
import os
import sys
import subprocess
from pathlib import Path

def run_command(cmd, description, check=True):
    """Run a shell command."""
    print(f"\n{'='*60}")
    print(f"{description}")
    print(f"{'='*60}")
    print(f"Running: {cmd}")
    
    try:
        result = subprocess.run(cmd, shell=True, check=check, capture_output=True, text=True)
        if result.stdout:
            print(result.stdout)
        if result.returncode == 0:
            print(f"✅ {description} - SUCCESS")
            return True
        else:
            print(f"⚠️  {description} - Completed with warnings")
            if result.stderr:
                print(result.stderr)
            return False
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} - FAILED")
        print(f"Error: {e.stderr}")
        return False

def setup_backend():
    """Setup backend for deployment."""
    print("\n" + "="*60)
    print("SETTING UP BACKEND")
    print("="*60)
    
    backend_dir = Path("backend")
    
    if not backend_dir.exists():
        print("❌ Backend directory not found!")
        return False
    
    os.chdir(backend_dir)
    
    # Check/create virtual environment
    venv_path = Path("venv")
    if not venv_path.exists():
        print("Creating virtual environment...")
        run_command("python -m venv venv", "Create virtual environment")
    
    # Activate venv and install dependencies
    if sys.platform == "win32":
        pip_cmd = "venv\\Scripts\\pip"
        python_cmd = "venv\\Scripts\\python"
    else:
        pip_cmd = "venv/bin/pip"
        python_cmd = "venv/bin/python"
    
    run_command(f"{pip_cmd} install --upgrade pip", "Upgrade pip")
    run_command(f"{pip_cmd} install -r requirements.txt", "Install backend dependencies")
    
    # Check/create .env file
    env_file = Path(".env")
    env_example = Path(".env.example")
    
    if not env_file.exists() and env_example.exists():
        print("\n⚠️  .env file not found. Creating from .env.example...")
        run_command(f"copy .env.example .env" if sys.platform == "win32" else "cp .env.example .env", 
                   "Create .env file")
        print("\n⚠️  IMPORTANT: Edit backend/.env with your database credentials!")
    
    # Run migrations
    run_command(f"{python_cmd} manage.py makemigrations", "Create migrations", check=False)
    run_command(f"{python_cmd} manage.py migrate", "Run migrations", check=False)
    
    os.chdir("..")
    return True

def setup_frontend():
    """Setup frontend for deployment."""
    print("\n" + "="*60)
    print("SETTING UP FRONTEND")
    print("="*60)
    
    # Check/create .env.local
    env_local = Path(".env.local")
    if not env_local.exists():
        print("Creating .env.local file...")
        env_content = "NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1\n"
        env_local.write_text(env_content)
        print("✅ Created .env.local")
        print("⚠️  Update .env.local with production API URL for deployment")
    
    # Install dependencies
    if not Path("node_modules").exists():
        run_command("npm install", "Install frontend dependencies")
    else:
        print("✅ node_modules already exists")
    
    return True

def create_production_env():
    """Create production environment template."""
    print("\n" + "="*60)
    print("CREATING PRODUCTION ENV TEMPLATE")
    print("="*60)
    
    prod_env_content = """# Production Environment Variables
# Copy this to your production server and configure

# Django Settings
DEBUG=False
SECRET_KEY=CHANGE-THIS-TO-A-SECURE-RANDOM-STRING
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com

# Database Configuration
DB_NAME=neurotrackr_prod
DB_USER=neurotrackr_user
DB_PASSWORD=CHANGE-THIS-SECURE-PASSWORD
DB_HOST=localhost
DB_PORT=3306

# CORS Settings
CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Email Configuration
EMAIL_HOST=smtp.your-email-provider.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email@domain.com
EMAIL_HOST_PASSWORD=your-email-password
DEFAULT_FROM_EMAIL=noreply@yourdomain.com

# Frontend URL
FRONTEND_URL=https://yourdomain.com

# AI Service (Optional)
AI_SERVICE_URL=https://your-ai-service.com
AI_SERVICE_API_KEY=your-api-key
AI_SERVICE_TIMEOUT=30

# Blockchain (Optional)
BLOCKCHAIN_ENABLED=False
BLOCKCHAIN_NODE_URL=
"""
    
    prod_env_file = Path("backend/.env.production.example")
    prod_env_file.write_text(prod_env_content)
    print(f"✅ Created {prod_env_file}")
    
    return True

def main():
    """Main setup function."""
    print("\n" + "="*60)
    print("NEUROTRACKR DEPLOYMENT SETUP")
    print("="*60)
    
    # Ensure we're in project root
    script_dir = Path(__file__).parent
    os.chdir(script_dir)
    
    print(f"\nWorking directory: {os.getcwd()}")
    
    # Setup steps
    steps = [
        ("Backend", setup_backend),
        ("Frontend", setup_frontend),
        ("Production Config", create_production_env),
    ]
    
    results = {}
    for name, func in steps:
        try:
            results[name] = func()
        except Exception as e:
            print(f"\n❌ Error in {name} setup: {str(e)}")
            results[name] = False
    
    # Summary
    print("\n" + "="*60)
    print("SETUP SUMMARY")
    print("="*60)
    
    for name, success in results.items():
        status = "✅ COMPLETE" if success else "❌ FAILED"
        print(f"{status}: {name}")
    
    all_success = all(results.values())
    
    if all_success:
        print("\n✅ Setup complete! Next steps:")
        print("1. Configure backend/.env with database credentials")
        print("2. Run: python test_connections.py to verify")
        print("3. Start backend: cd backend && python manage.py runserver")
        print("4. Start frontend: npm run dev")
    else:
        print("\n⚠️  Some setup steps failed. Review errors above.")
    
    return all_success

if __name__ == "__main__":
    try:
        success = main()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\n⚠️  Setup interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n\n❌ Setup error: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

