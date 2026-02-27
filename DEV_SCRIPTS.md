# Quick Development Start Scripts

## Windows (PowerShell)

### Backend Start Script
Save as `backend/start-dev.ps1`:
```powershell
# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "Creating .env from .env.example..."
    Copy-Item .env.example .env
    Write-Host "Please edit .env file with your database credentials!"
    pause
}

# Start server
Write-Host "Starting FastAPI backend on http://localhost:8000"
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Start Script
Save as `frontend/start-dev.ps1`:
```powershell
# Check if node_modules exists
if (-not (Test-Path node_modules)) {
    Write-Host "Installing dependencies..."
    npm install
}

# Start dev server
Write-Host "Starting React frontend on http://localhost:3000"
npm run dev
```

## macOS/Linux (Bash)

### Backend Start Script
Save as `backend/start-dev.sh`:
```bash
#!/bin/bash

# Activate virtual environment
source venv/bin/activate

# Check if .env exists
if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo "Please edit .env file with your database credentials!"
    exit 1
fi

# Start server
echo "Starting FastAPI backend on http://localhost:8000"
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Make it executable:
```bash
chmod +x backend/start-dev.sh
```

### Frontend Start Script
Save as `frontend/start-dev.sh`:
```bash
#!/bin/bash

# Check if node_modules exists
if [ ! -d node_modules ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start dev server
echo "Starting React frontend on http://localhost:3000"
npm run dev
```

Make it executable:
```bash
chmod +x frontend/start-dev.sh
```

## Usage

### Windows
```powershell
# Terminal 1 - Backend
cd backend
.\start-dev.ps1

# Terminal 2 - Frontend
cd frontend
.\start-dev.ps1
```

### macOS/Linux
```bash
# Terminal 1 - Backend
cd backend
./start-dev.sh

# Terminal 2 - Frontend
cd frontend
./start-dev.sh
```
