# Car Rental API — Django Backend

## Stack
- **Django 4.2** + **Django REST Framework**
- **SQLite** (local dev)
- **django-cors-headers** (CORS open for local Vite dev)

## Setup
 
```bash
# 1. Activate the virtual environment
.\venv\Scripts\activate          # Windows
source venv/bin/activate         # macOS/Linux

# 2. Install dependencies
pip install -r requirements.txt

# 3. Run migrations
python manage.py migrate

# 4. Seed sample cars (run once)
python seed.py

# 5. Start the dev server
python manage.py runserver 8000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/healthz` | Health check |
| GET | `/api/cars` | List cars (`?fuelType`, `?available`, `?minPrice`, `?maxPrice`) |
| POST | `/api/cars` | Create car |
| GET | `/api/cars/featured` | Featured cars (homepage) |
| GET | `/api/cars/stats` | Inventory stats |
| GET | `/api/cars/{id}` | Car detail |
| PATCH | `/api/cars/{id}` | Update car |
| DELETE | `/api/cars/{id}` | Delete car |
| GET | `/api/reservations` | List reservations (`?status`, `?userEmail`) |
| POST | `/api/reservations` | Create reservation |
| GET | `/api/reservations/stats` | Reservation stats |
| GET | `/api/reservations/{id}` | Reservation detail |
| PATCH | `/api/reservations/{id}/status` | Update reservation status |

All responses use **camelCase** field names to match the frontend OpenAPI client.

## Frontend Integration
The Vite dev server (port 3000) proxies all `/api/*` requests to this server (`http://localhost:8000`).
Start both servers simultaneously:
- **Backend**: `python manage.py runserver 8000` (this directory)
- **Frontend**: `pnpm run dev` (from `artifacts/car-rental`)
