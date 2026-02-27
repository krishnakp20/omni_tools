# Multi-Tenant Lead Management Application

A scalable SaaS-ready Lead Management System that allows multiple clients to integrate Facebook Ads, Instagram Ads, and Google PPC accounts to fetch and manage leads in a unified dashboard.

## Tech Stack

- **Backend**: FastAPI (Python)
- **Frontend**: React (JavaScript, functional components, hooks)
- **Database**: MySQL
- **Auth**: JWT-based authentication
- **ORM**: SQLAlchemy
- **UI**: Tailwind CSS
- **API Style**: REST (versioned APIs)

## Project Structure

```
omni_tool/
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── api/          # API routes
│   │   ├── core/         # Core utilities (auth, security)
│   │   ├── services/     # Business logic
│   │   └── integrations/ # OAuth integrations
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/             # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── utils/
│   │   └── App.js
│   ├── package.json
│   └── Dockerfile
├── database/             # Database migrations and schema
│   └── schema.sql
├── docker-compose.yml
└── README.md
```

## Quick Start

### Option 1: Development Setup (Without Docker) ⭐ Recommended for Development

**See [DEVELOPMENT.md](DEVELOPMENT.md) for detailed step-by-step instructions.**

Quick steps:
1. **Setup MySQL database** (see DEVELOPMENT.md)
2. **Backend:**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   cp .env.example .env  # Edit .env with your settings
   uvicorn app.main:app --reload
   ```
3. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Option 2: Docker Setup (For Production-like Environment)

```bash
# Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env

# Start all services
docker-compose up -d

# Access:
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Prerequisites

- **Python 3.9+** (3.11 recommended)
- **Node.js 16+** and npm
- **MySQL 8.0+** (for local development)
- **Docker** (optional, only if using Docker setup)

## Features

- ✅ Multi-tenant architecture with data isolation
- ✅ JWT-based authentication
- ✅ Facebook & Instagram Ads integration
- ✅ Google PPC integration
- ✅ Custom field mapping system
- ✅ Unified lead dashboard
- ✅ Real-time lead sync
- ✅ Role-based access control

## API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation.

## License

MIT
