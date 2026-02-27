# Deployment Guide

## Prerequisites

- Docker and Docker Compose installed
- MySQL 8.0+ (if not using Docker)
- Python 3.9+ (for local backend development)
- Node.js 16+ (for local frontend development)

## Quick Start with Docker

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd omni_tool
   ```

2. **Set up environment variables**
   ```bash
   # Backend
   cp backend/.env.example backend/.env
   # Edit backend/.env with your configuration
   
   # Frontend
   # No .env needed for basic setup
   ```

3. **Start services**
   ```bash
   docker-compose up -d
   ```

4. **Initialize database**
   ```bash
   # Database will be initialized automatically from schema.sql
   # Or manually:
   docker exec -i lead_management_db mysql -uroot -prootpassword < database/schema.sql
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

## Local Development Setup

### Backend Setup

1. **Create virtual environment**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your settings
   ```

4. **Set up database**
   ```bash
   mysql -u root -p < ../database/schema.sql
   ```

5. **Run backend**
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend Setup

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Run frontend**
   ```bash
   npm run dev
   ```

## OAuth Integration Setup

### Facebook & Instagram

1. **Create Facebook App**
   - Go to https://developers.facebook.com/
   - Create a new app
   - Add "Facebook Login" and "Marketing API" products
   - Get App ID and App Secret
   - Set redirect URI: `http://localhost:8000/api/v1/integrations/facebook/callback`

2. **Configure in backend/.env**
   ```
   FACEBOOK_APP_ID=your-app-id
   FACEBOOK_APP_SECRET=your-app-secret
   FACEBOOK_REDIRECT_URI=http://localhost:8000/api/v1/integrations/facebook/callback
   ```

### Google Ads

1. **Create Google Cloud Project**
   - Go to https://console.cloud.google.com/
   - Create a new project
   - Enable Google Ads API
   - Create OAuth 2.0 credentials
   - Get Client ID and Client Secret

2. **Get Developer Token**
   - Apply for Google Ads API access
   - Get developer token from Google Ads account

3. **Configure in backend/.env**
   ```
   GOOGLE_CLIENT_ID=your-client-id
   GOOGLE_CLIENT_SECRET=your-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:8000/api/v1/integrations/google/callback
   GOOGLE_DEVELOPER_TOKEN=your-developer-token
   ```

## Production Deployment

### Backend Deployment

1. **Update environment variables**
   - Set strong `SECRET_KEY`
   - Configure production database URL
   - Set up proper CORS origins
   - Configure OAuth credentials

2. **Build Docker image**
   ```bash
   docker build -t lead-management-backend ./backend
   ```

3. **Run container**
   ```bash
   docker run -d \
     -p 8000:8000 \
     --env-file backend/.env \
     --name lead-management-backend \
     lead-management-backend
   ```

### Frontend Deployment

1. **Build for production**
   ```bash
   cd frontend
   npm run build
   ```

2. **Serve with nginx**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       root /path/to/frontend/dist;
       index index.html;
       
       location / {
           try_files $uri $uri/ /index.html;
       }
       
       location /api {
           proxy_pass http://localhost:8000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

## Database Migrations

For production, use Alembic for migrations:

```bash
# Install Alembic
pip install alembic

# Initialize (if not already done)
alembic init alembic

# Create migration
alembic revision --autogenerate -m "Description"

# Apply migration
alembic upgrade head
```

## Security Checklist

- [ ] Change default SECRET_KEY
- [ ] Use strong database passwords
- [ ] Enable HTTPS in production
- [ ] Configure proper CORS origins
- [ ] Set up rate limiting
- [ ] Enable database backups
- [ ] Use environment variables for secrets
- [ ] Set up monitoring and logging
- [ ] Configure firewall rules
- [ ] Regular security updates

## Monitoring

### Health Checks

- Backend: `GET /health`
- Database: Check connection status
- Redis: Check connection status

### Logging

Backend logs are available via Docker:
```bash
docker logs lead_management_backend
```

## Troubleshooting

### Database Connection Issues

1. Check MySQL is running
2. Verify DATABASE_URL in .env
3. Check network connectivity

### OAuth Issues

1. Verify redirect URIs match exactly
2. Check OAuth credentials
3. Review API permissions

### Frontend API Errors

1. Check backend is running
2. Verify CORS configuration
3. Check API base URL in frontend

## Support

For issues or questions, please refer to the project documentation or create an issue in the repository.
