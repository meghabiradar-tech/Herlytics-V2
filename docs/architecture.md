# Herlytics – System Architecture

## 1. Overview

Herlytics follows a client-server architecture. The web application communicates with a shared backend through REST APIs.

The backend processes requests, applies business logic, validates user data, and communicates with the PostgreSQL database.

## 2. Architecture Components

### Frontend

**Technologies:** React, TypeScript, Vite.

Responsibilities:
- Display the user interface.
- Collect user input.
- Display cycle information and health insights.
- Communicate with backend APIs.
- Handle loading states and errors.
- Manage client-side navigation and interactions.

### Backend

**Technologies:** Python, FastAPI, SQLAlchemy, Pydantic.

Responsibilities:
- Handle API requests.
- Authenticate and authorize users.
- Validate incoming data.
- Process cycle and symptom information.
- Generate cycle estimates.
- Generate health insights.
- Integrate health education assistant functionality.
- Communicate with the database.

### Database

**Technology:** PostgreSQL.

Responsibilities:
- Store user account information.
- Store menstrual cycle records.
- Store symptom logs.
- Store password-reset and email-verification records.
- Maintain relationships and data integrity.

## 3. Request Flow

Example: Recording a period start date.

1. User selects a period start date.
2. Frontend sends an authenticated API request.
3. FastAPI receives the request.
4. Backend validates the submitted data.
5. Authentication and ownership are checked.
6. SQLAlchemy interacts with PostgreSQL.
7. Database stores the record.
8. Backend returns the response.
9. Frontend refreshes the calendar and related information.

## 4. High-Level Architecture

```text
┌──────────────────────────────┐
│     WEB APPLICATION        │
│      React + TypeScript    │
│           Vite             │
└──────────────┬──────────────┘
               │
               │ HTTPS / REST API
               ▼
┌──────────────────────────────┐
│       PYTHON BACKEND       │
│          FastAPI           │
│                            │
│ Authentication & Validation │
│ Business Logic & Insights   │
│ Cycle Prediction Engine     │
│ Her AI Integration         │
└──────────────┬──────────────┘
               │
               ▼
┌──────────────────────────────┐
│        SQLAlchemy          │
│       ORM / Database       │
└──────────────┬──────────────┘
               │
               ▼
┌──────────────────────────────┐
│       PostgreSQL           │
│        Database            │
└──────────────────────────────┘
```

## 5. Design Principles

- Modular and maintainable code.
- Secure handling of sensitive health information.
- Reusable backend services.
- Clear separation of frontend and backend responsibilities.
- Reliable data validation.
- Testable architecture.
- User-specific data access and isolation.

## 6. Health Data Considerations

- Collect only necessary information.
- Protect personal health information.
- Provide transparent privacy controls.
- Treat cycle predictions as estimates.
- Do not present tracking results as medical diagnoses.
- Ensure health education content is appropriately bounded.

## 7. Development Status

The web application and backend are actively under development. Core functionality includes authentication, cycle and symptom tracking, profile management, analytics, cycle estimates, and health education features.

Future work includes expanded automated testing, security hardening, improved prediction and insight functionality, and further privacy improvements.
