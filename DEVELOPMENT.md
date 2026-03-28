# Development Guide

## Prerequisites

- Docker & Docker Compose
- Python 3.11+ (for local backend dev)
- Node.js 20+ (for local frontend dev)

## Quick Start (Docker)

The easiest way to start the entire stack is using Docker Compose:

```bash
docker-compose up --build
```

- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Frontend**: http://localhost:3000
- **Database**: localhost:5432 (User: postgres, Pass: postgres, DB: pocket_arsenal)

## Project Structure

```
mecha-core/
├── apps/
│   ├── backend/          # FastAPI application
│   │   ├── app/
│   │   │   ├── core/     # Config, Database
│   │   │   ├── models/   # ORM Models
│   │   │   ├── services/
│   │   │   │   └── strategies/ # Manufacturer Strategies (Core Logic)
│   │   │   └── main.py
│   │   ├── alembic/      # Database Migrations
│   │   └── Dockerfile
│   └── frontend/         # Next.js application
│       ├── src/
│       │   ├── app/
│       │   ├── components/
│       │   └── lib/      # API Client, utils
│       └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Strategy Pattern Usage

The core of the backend logic lies in the **Strategy Pattern** implementation for handling different manufacturer data structures.

### Directory
`apps/backend/app/services/strategies/`

### Key Components

1.  **BaseStrategy (`base.py`)**: Abstract base class defining the interface.
    - `get_specific_fields(kit_model)`: Extracts manufacturer-specific data.
    - `get_match_compatibility(kit_model)`: Determines compatibility.

2.  **Concrete Strategies**:
    - `BandaiStrategy`: Handles Bandai kits (Grade, Version, Skeleton).
    - `MotorNuclearStrategy`: Handles Motor Nuclear (Alloy Ratio, Batch QC).
    - `GKStrategy`: Handles Garage Kits (Host Kit ID, Difficulty).

3.  **StrategyFactory**:
    - Creates the correct strategy instance based on the manufacturer name.

### Example Usage

```python
from app.services.strategies import StrategyFactory

# 1. Get the strategy for a manufacturer
manufacturer = "bandai"
strategy = StrategyFactory.get_strategy(manufacturer)

# 2. Process raw data
raw_data = {
    "name": "RX-78-2",
    "grade": "RG",
    "version": "2.0",
    "skeleton_type": "advanced_ms_joint"
}

# 3. Get specific fields
specifics = strategy.get_specific_fields(raw_data)
# Result: {'skeleton_type': 'advanced_ms_joint', 'version': '2.0', 'grade': 'RG'}

# 4. Check compatibility
compatibility = strategy.get_match_compatibility(raw_data)
```

## Database Migrations

To create a new migration after changing models:

```bash
cd apps/backend
alembic revision --autogenerate -m "description_of_change"
alembic upgrade head
```

## Frontend Development

To run the frontend locally:

```bash
cd apps/frontend
npm install
npm run dev
```
