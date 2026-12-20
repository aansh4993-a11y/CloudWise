# ☁️ CloudWise

### Cloud Service Model and Cost Advisor

CloudWise is a full-stack cloud advisory platform that helps
users select suitable cloud service models, estimate
infrastructure costs, and compare major cloud providers.

## Problem Statement

Selecting the appropriate cloud service model and estimating
infrastructure costs can be challenging for students,
developers, startups, and businesses.

CloudWise simplifies this process through a rule-based
recommendation engine and an illustrative cost calculator.

## Features

- User registration and authentication
- Protected dashboard
- Personalized cloud service recommendations
- IaaS, PaaS and SaaS assessment
- Dynamic cloud cost calculator
- AWS, Azure and GCP comparison
- Saved cost estimates
- Recommendation history
- CSV export
- Dynamic dashboard analytics
- User profile management
- Cloud preference management
- Password management
- User-specific database access using RLS

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Charts | Recharts |
| Icons | Lucide React |
| API Communication | Axios |
| Version Control | Git and GitHub |
| Frontend Hosting | Vercel (Planned) |
| Backend Hosting | Render (Planned) |

## System Architecture

```text
User Browser
     |
React Frontend
     |
     +------ Supabase Authentication
     |
     +------ Supabase PostgreSQL
     |
     +------ FastAPI Backend
                  |
                  +-- Recommendation Engine
                  +-- Cost Calculator
                  +-- Provider Comparison
```

## Project Structure

```text
CloudWise/
├── backend/
│   ├── main.py
│   ├── advisor.py
│   ├── calculator.py
│   ├── comparison.py
│   └── requirements.txt
├── database/
│   └── schema.sql
├── designs/
├── docs/
├── frontend/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | API information |
| GET | /health | Backend health status |
| POST | /api/recommend | Cloud model recommendation |
| POST | /api/calculate | Cloud cost estimation |
| POST | /api/compare | Cloud provider comparison |
| GET | /docs | Interactive API documentation |

## Local Installation

### Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
python -m uvicorn main:app --host 127.0.0.1 --port 8001
```

### Database

1. Create a Supabase project.
2. Open the SQL Editor.
3. Execute database/schema.sql in the fresh project.
4. Enable email authentication.
5. Configure the authentication redirect URLs.

### Frontend

```bash
cd frontend
npm install
```

Create a .env.local file using .env.example as a template.

Configure the Supabase project URL, publishable key,
and backend API URL.

```bash
npm run dev
```

Open the local URL displayed by Vite.

## Security

- Supabase email authentication
- Protected frontend routes
- PostgreSQL Row Level Security
- User-specific database policies
- Environment variable configuration
- Backend input validation
- Cross-user read isolation testing
- Cross-user profile update testing

## Recommendation Engine

CloudWise uses a weighted rule-based recommendation
algorithm based on:

- Project type
- Technical expertise
- Infrastructure control requirements
- Expected traffic
- Monthly budget

The engine evaluates IaaS, PaaS and SaaS and returns
the highest-scoring service model.

The suitability score represents relative weighted
agreement, not measured prediction accuracy.

## Cost Estimation

The calculator considers:

- Cloud provider
- Deployment region
- Virtual CPU
- RAM
- Storage
- Network bandwidth
- Monthly usage hours

All prices are illustrative estimates and do not
represent official real-time provider pricing.

## Database Tables

- profiles
- cost_estimates
- advisor_history
- user_settings

## Deployment

- Frontend URL: Pending deployment
- Backend Health URL: Pending deployment
- Architecture Diagram: Pending
- Demo Video: Pending

## Limitations

- Pricing is illustrative rather than live.
- Recommendations are rule-based.
- Automated notification delivery is not implemented.
- Saved cloud preferences are not automatically applied
  to the calculator.
- Provider comparison sessions are not stored in history.
- Cloud resources are not actually provisioned.

## AI Tools Disclosure

ChatGPT was used for development assistance, code
generation, debugging, documentation and explanations.

Google Stitch was used for initial UI design concepts.

## Developer

**Ansh Agarwal**

B.Tech CSE (Artificial Intelligence and Machine Learning)

Roll Number: 2500321530028

## Version

CloudWise v1.0.0