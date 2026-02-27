# Development Setup Guide (Without Docker)

This guide will help you set up and run the Lead Management Application locally without Docker.

## Prerequisites

- **Python 3.9+** (Python 3.11 recommended)
- **Node.js 16+** and npm
- **MySQL 8.0+** installed and running locally
- **Git** (optional, for cloning)

## Step 1: Database Setup

### Install MySQL

**Windows:**
- Download MySQL Installer from https://dev.mysql.com/downloads/installer/
- Install MySQL Server 8.0+
- Remember your root password

**macOS:**
```bash
brew install mysql
brew services start mysql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install mysql-server
sudo systemctl start mysql
sudo systemctl enable mysql
```

### Create Database

1. **Login to MySQL:**
   ```bash
   mysql -u root -p
   ```

2. **Create database and user:**
   ```sql
   CREATE DATABASE lead_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'leaduser'@'localhost' IDENTIFIED BY 'leadpass123';
   GRANT ALL PRIVILEGES ON lead_management.* TO 'leaduser'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

3. **Run schema:**
   ```bash
   mysql -u leaduser -pleadpass123 lead_management < database/schema.sql
   ```

   Or if using root:
   ```bash
   mysql -u root -p lead_management < database/schema.sql
   ```

## Step 2: Backend Setup

### 1. Navigate to backend directory
```bash
cd backend
```

### 2. Create virtual environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create `.env` file from example:
```bash
# Windows
copy .env.example .env

# macOS/Linux
cp .env.example .env
```

Edit `.env` file with your settings:
```env
# Database Configuration
DATABASE_URL=mysql+pymysql://leaduser:leadpass123@localhost:3306/lead_management

# JWT Configuration
SECRET_KEY=your-secret-key-change-in-production-min-32-chars-random-string-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Facebook OAuth (Optional for development)
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret
FACEBOOK_REDIRECT_URI=http://localhost:8000/api/v1/integrations/facebook/callback

# Instagram OAuth (Optional for development)
INSTAGRAM_APP_ID=your-instagram-app-id
INSTAGRAM_APP_SECRET=your-instagram-app-secret
INSTAGRAM_REDIRECT_URI=http://localhost:8000/api/v1/integrations/instagram/callback

# Google Ads OAuth (Optional for development)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/v1/integrations/google/callback
GOOGLE_DEVELOPER_TOKEN=your-google-developer-token

# Redis (Optional - only needed if using Celery)
REDIS_URL=redis://localhost:6379/0

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# Environment
ENVIRONMENT=development
```

**Important:** 
- Update `DATABASE_URL` with your MySQL credentials
- Generate a strong `SECRET_KEY` (you can use: `python -c "import secrets; print(secrets.token_urlsafe(32))"`)
- OAuth credentials are optional for basic development (you can add them later)

### 5. Run backend server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at: **http://localhost:8000**
- API: http://localhost:8000/api/v1
- Docs: http://localhost:8000/docs
- Health: http://localhost:8000/health

## Step 3: Frontend Setup

### 1. Open a new terminal and navigate to frontend directory
```bash
cd frontend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure frontend (if needed)

The frontend is already configured to proxy API requests to `http://localhost:8000` via Vite proxy (see `vite.config.js`).

If you need to change the API URL, edit `frontend/vite.config.js`:
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:8000',  // Change if backend runs on different port
    changeOrigin: true
  }
}
```

### 4. Run frontend development server
```bash
npm run dev
```

The frontend will be available at: **http://localhost:3000**

## Step 4: Verify Setup

1. **Check backend:**
   - Visit http://localhost:8000/docs
   - You should see Swagger UI documentation

2. **Check frontend:**
   - Visit http://localhost:3000
   - You should see the login page

3. **Test signup:**
   - Go to http://localhost:3000/signup
   - Create a test account
   - Login and explore the dashboard

## Development Workflow

### Running Both Services

You'll need **two terminal windows**:

**Terminal 1 - Backend:**
```bash
cd backend
venv\Scripts\activate  # Windows
# or
source venv/bin/activate  # macOS/Linux
uvicorn app.main:app --reload
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Hot Reload

Both services support hot reload:
- **Backend**: Automatically reloads on code changes (thanks to `--reload` flag)
- **Frontend**: Vite automatically reloads on code changes

## Troubleshooting

### Database Connection Issues

**Error: `Can't connect to MySQL server`**
- Make sure MySQL is running:
  ```bash
  # Windows
  # Check Services app for MySQL service
  
  # macOS
  brew services list
  
  # Linux
  sudo systemctl status mysql
  ```

- Verify credentials in `.env` file
- Test connection:
  ```bash
  mysql -u leaduser -pleadpass123 -h localhost
  ```

### Port Already in Use

**Backend port 8000:**
```bash
# Find process using port 8000
# Windows
netstat -ano | findstr :8000

# macOS/Linux
lsof -i :8000

# Kill the process or change port in uvicorn command
uvicorn app.main:app --reload --port 8001
```

**Frontend port 3000:**
- Vite will automatically try the next available port (3001, 3002, etc.)

### Python Package Issues

**Error installing packages:**
```bash
# Upgrade pip
pip install --upgrade pip

# Install packages one by one to identify issue
pip install fastapi
pip install uvicorn
# etc.
```

**MySQL client library issues (Windows):**
- Install MySQL Connector/C or use pre-compiled wheel:
  ```bash
  pip install mysqlclient
  ```
- If that fails, use PyMySQL (already in requirements.txt)

### Frontend Build Issues

**npm install fails:**
```bash
# Clear cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Module not found errors:**
- Make sure you're in the `frontend` directory
- Run `npm install` again

## Default Credentials

After running the schema, you can use the default super admin:
- **Email:** admin@leadmanagement.com
- **Password:** Admin@123

**⚠️ IMPORTANT:** Change this password in production!

## Next Steps

1. **Set up OAuth integrations** (optional):
   - See `OAUTH_FLOW.md` for detailed instructions
   - You can develop without OAuth initially

2. **Explore the API:**
   - Visit http://localhost:8000/docs
   - Try the endpoints interactively

3. **Start developing:**
   - Backend code: `backend/app/`
   - Frontend code: `frontend/src/`

## Useful Commands

### Backend
```bash
# Run with auto-reload
uvicorn app.main:app --reload

# Run on specific port
uvicorn app.main:app --reload --port 8001

# Run with debug logging
uvicorn app.main:app --reload --log-level debug
```

### Frontend
```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Database
```bash
# Connect to MySQL
mysql -u leaduser -pleadpass123 lead_management

# View tables
SHOW TABLES;

# Check users
SELECT * FROM users;

# Reset database (WARNING: deletes all data)
mysql -u leaduser -pleadpass123 lead_management < database/schema.sql
```

## Development Tips

1. **Use API docs:** http://localhost:8000/docs is your best friend for testing APIs
2. **Check browser console:** For frontend errors
3. **Check terminal:** For backend errors
4. **Database tools:** Use MySQL Workbench, DBeaver, or phpMyAdmin for easier DB management
5. **Environment variables:** Never commit `.env` file (already in .gitignore)

## Need Help?

- Check `README.md` for project overview
- Check `API_DOCUMENTATION.md` for API details
- Check `DEPLOYMENT.md` for production deployment
- Review error messages in terminal/browser console
