# SATCOM Command Center - Satellite Live Tracking & Mission Control

An enterprise-grade, full-stack satellite tracking and mission control command center featuring real-time 3D globe visualization, orbital data streaming, and space weather monitoring.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React, Tailwind CSS v4, Framer Motion, Three.js/React Three Fiber
- **Backend**: Python FastAPI with WebSocket streaming, SGP4 orbital propagation
- **Data Sources**: CelesTrak TLE data, NOAA Space Weather, NASA Open API

## Features

- **Cinematic Preloader** with terminal logs and loading progress
- **Interactive 3D Globe** with photorealistic Earth, starfield, and atmospheric glow
- **Real-time Satellite Tracking** of thousands of orbital objects via WebSocket
- **Glassmorphism UI** with cyberpunk dark theme and neon accents
- **Search & Filter Engine** by name, NORAD ID, country, category
- **Category Filters**: Active, Debris, Starlink, Military, Weather, GPS, Science
- **Starlink Constellation Mapping** with connecting mesh lines
- **Satellite Detail Panel** with mission info, blueprints, and NASA images
- **Satellite POV Mode** (Go Orbit) - camera locks to satellite perspective
- **Space Time Machine** slider (1957-present) to explore historical orbits
- **Overhead Pass Predictor** with geolocation-based countdown
- **Space Weather Widget** with Kp index, solar flare, and risk levels
- **Collision Alert System** with proximity warnings
- **Sound Design** with sci-fi click/beep effects and master mute toggle

## Project Structure

```
satellite-command-center/
├── frontend/          # Next.js application
│   ├── src/
│   │   ├── app/             # Next.js app router pages
│   │   ├── components/      # React components
│   │   │   ├── globe/       # 3D globe engine
│   │   │   ├── preloader/   # Cinematic preloader
│   │   │   ├── panels/      # Satellite detail panel
│   │   │   ├── ui/          # Header, Sidebar
│   │   │   └── widgets/     # Weather, Collision, Pass Predictor, Time Machine
│   │   ├── hooks/           # Custom React hooks
│   │   ├── stores/          # Zustand state management
│   │   ├── lib/             # API client utilities
│   │   └── types/           # TypeScript type definitions
│   └── public/
├── backend/           # FastAPI application
│   ├── app/
│   │   ├── main.py          # FastAPI app entry point + WebSocket handler
│   │   ├── routers/         # API route handlers
│   │   └── services/        # Business logic services
│   │       ├── tle_service.py       # TLE data fetching from CelesTrak
│   │       ├── propagator.py        # SGP4 orbital propagation
│   │       ├── space_weather.py     # NOAA space weather integration
│   │       ├── nasa_service.py      # NASA image API integration
│   │       └── collision_service.py # Proximity detection
│   └── requirements.txt
└── README.md
```

## Getting Started

### Prerequisites
- Node.js >= 20.9
- Python >= 3.10

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # Edit with your API keys
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Environment Variables

### Backend (.env)
| Variable | Description |
|---|---|
| `N2YO_API_KEY` | N2YO API key (optional, uses CelesTrak by default) |
| `NASA_API_KEY` | NASA Open API key (DEMO_KEY works with rate limits) |
| `CORS_ORIGINS` | Allowed CORS origins |

### Frontend (.env.local)
| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API URL (default: http://localhost:8000) |
