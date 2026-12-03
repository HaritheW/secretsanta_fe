# Secret Santa Frontend

React + Vite + TypeScript admin portal (employee experience next).

## Stack

- React 19 + Vite + TypeScript
- Tailwind CSS v4
- React Router
- Axios (HTTP-only cookie auth)
- React Hook Form
- Zustand
- Motion
- Lucide React

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

App: http://localhost:5173  
API: set `VITE_API_URL` (default `http://localhost:5000/api`)

## Roles

- Admin → `/admin/*`
- Employee → `/app` (placeholder until employee UI is built)
- Temporary password → `/change-password` before continuing

## Admin pages

- Dashboard
- Employees (create, bulk, activate, reset password, exclusions)
- Event (settings, draw controls, reset)
- Assignments (generate, override, confirm)
- Questionnaires
- Activity logs
