# Herlytics

**Your cycle. Your health. Your insights.**

Herlytics is a menstrual health and reproductive wellness web application designed to help users track menstrual cycles, record symptoms, understand personal patterns, and access health education through an interactive dashboard and AI-powered educational companion.

Built with React, TypeScript, FastAPI, and PostgreSQL, Herlytics combines data-driven tracking, personalized insights, and accessible health education in one platform.

## Features

### Authentication & Account Management
- User registration and login
- Secure password hashing using Argon2
- JWT-based authentication
- Google authentication integration
- Email verification workflow
- Forgot password and password reset
- Profile management
- Profile picture upload and removal

### Cycle Tracking
- Log and manage menstrual period records
- Calendar-based cycle visualization
- Cycle history tracking
- Average cycle length calculation
- Estimated upcoming period
- Cycle phase information
- Educational cycle insights

### Symptom Tracking
- Log symptoms with severity levels
- Record and review symptom history
- Track common symptoms, including cramps, headaches, fatigue, bloating, nausea, and mood changes
- Monitor symptom patterns over time

### Analytics & Insights
- Cycle history visualization
- Average cycle length analysis
- Symptom frequency and severity tracking
- Interactive charts and analytics
- Insights derived from logged user data

### Her AI
- AI-powered menstrual health education companion
- Answers general menstrual and reproductive health questions
- Provides educational explanations and wellness guidance
- Designed for health education rather than medical diagnosis

### Health Library
- Menstrual and reproductive health educational content
- Searchable health information
- Accessible educational resources

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript |
| Styling | CSS |
| Icons | Lucide React |
| Charts | Recharts |
| Build Tool | Vite |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Validation | Pydantic |
| Authentication | JWT, Google OAuth |
| Password Security | Argon2 |
| AI Integration | OpenAI API |
| Testing | Pytest, HTTPX |

## Architecture

```text
Frontend (React + TypeScript)
        │
        │ REST API / HTTP
        ▼
Backend (FastAPI)
        │
        ├── Authentication & Authorization
        ├── User & Profile Management
        ├── Cycle Tracking
        ├── Symptom Tracking
        ├── Analytics & Insights
        ├── AI Health Education
        └── API Validation
        │
        ▼
PostgreSQL Database
```

## Project Structure

```text
Herlytics-V2/
├── apps/
│   └── web/
│       ├── public/
│       └── src/
│           ├── components/
│           ├── pages/
│           ├── services/
│           ├── hooks/
│           └── types/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── database/
│   │   ├── models/
│   │   ├── predictions/
│   │   ├── schemas/
│   │   └── services/
│   ├── tests/
│   ├── uploads/
│   └── requirements.txt
├── docs/
├── README.md
```

## Getting Started

### Prerequisites

- Python 3.13
- Node.js and npm
- PostgreSQL

### 1. Clone the repository

```bash
git clone https://github.com/meghabiradar-tech/herlytics.git
cd Herlytics-V2
```

### 2. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a Python virtual environment:

**Windows PowerShell**

```powershell
py -3.13 -m venv venv
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the `backend` directory and configure the required environment variables for your local database, authentication, email, and AI services.

> Never commit credentials, API keys, tokens, or secrets to GitHub.

### 3. Configure PostgreSQL

Create a PostgreSQL database for Herlytics and update the database connection configuration in your backend environment file.

Ensure PostgreSQL is running before starting the backend.

### 4. Start the Backend

From the `backend` directory, run:

```bash
python -m uvicorn app.main:app --reload
```

Backend server:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Start the Frontend

Open another terminal and navigate to:

```bash
cd apps/web
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL provided by Vite in your terminal.

## Health & Privacy Disclaimer

Cycle lengths, period estimates, and cycle-phase information are approximations derived from logged data and may not accurately reflect an individual's cycle.

Herlytics is designed for tracking and educational purposes. It does not diagnose medical conditions, confirm ovulation, or provide reliable contraception. Her AI provides educational information and is not a substitute for a qualified healthcare professional.

The application handles sensitive health-related information and requires appropriate security, privacy, and testing measures before production use. Herlytics is a student-developed project and is not a medically certified platform.

## Development Status

Herlytics is an actively developed full-stack web application. Its core modules include authentication, profile management, menstrual cycle tracking, symptom tracking, analytics, and AI-assisted health education.

Future improvements include:

- Expanded automated testing
- Improved prediction accuracy and uncertainty communication
- More personalized analytics
- Enhanced privacy and security controls
- Further UI/UX refinements

---

**Built with the goal of making menstrual health easier to understand through technology.**