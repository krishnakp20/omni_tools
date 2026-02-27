# 🚀 Quick Start - Development (No Docker)

## Prerequisites Check
```bash
python --version  # Should be 3.9+
node --version    # Should be 16+
mysql --version   # Should be 8.0+
```

## 1️⃣ Database Setup (One-time)

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE lead_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'leaduser'@'localhost' IDENTIFIED BY 'leadpass123';
GRANT ALL PRIVILEGES ON lead_management.* TO 'leaduser'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Import schema
mysql -u leaduser -pleadpass123 lead_management < database/schema.sql
```

## 2️⃣ Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env  # Windows
# or
cp .env.example .env     # macOS/Linux

# Edit .env - Update DATABASE_URL:
# DATABASE_URL=mysql+pymysql://leaduser:leadpass123@localhost:3306/lead_management
# SECRET_KEY=generate-a-random-32-char-string-here

# Run backend
uvicorn app.main:app --reload
```

✅ Backend running at: http://localhost:8000
✅ API Docs at: http://localhost:8000/docs

## 3️⃣ Frontend Setup

```bash
# Open NEW terminal
cd frontend

# Install dependencies
npm install

# Run frontend
npm run dev
```

✅ Frontend running at: http://localhost:3000

## 4️⃣ Test It!

1. Visit http://localhost:3000
2. Click "Sign up" to create account
3. Login and explore dashboard

## Default Admin (if needed)
- Email: `admin@leadmanagement.com`
- Password: `Admin@123`

## Troubleshooting

**Backend won't start?**
- Check MySQL is running
- Verify DATABASE_URL in .env
- Check port 8000 is free

**Frontend won't start?**
- Run `npm install` again
- Check port 3000 is free
- Clear cache: `rm -rf node_modules && npm install`

**Database connection error?**
- Verify MySQL is running
- Check credentials in .env
- Test: `mysql -u leaduser -pleadpass123`

## Need More Help?

See [DEVELOPMENT.md](DEVELOPMENT.md) for detailed instructions.
