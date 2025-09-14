# RehearsalMate

A tool to help arts directors plan and coordinate rehearsals and gatherings for their respective programs.

## Architecture

- **Backend**: Node.js/Express REST API with PostgreSQL database
- **Frontend**: React Progressive Web App (PWA)
- **Deployment**: Docker Compose

## Features

### For Directors
- Schedule rehearsals with specific participants
- Define rehearsal details (time, location, subject matter)
- View attendance status for all participants
- Manage programs and participants

### For Participants
- View upcoming rehearsals
- Mark attendance status (confirmed/conflict)
- Receive rehearsal information and updates

## Getting Started

### Prerequisites
- Docker and Docker Compose
- Node.js (for development)

### Development Setup

1. Clone the repository
2. Start the database:
   ```bash
   docker-compose up database
   ```

3. Set up the API:
   ```bash
   cd api
   npm install
   npm run migrate
   npm run dev
   ```

4. Set up the web client:
   ```bash
   cd web
   npm install
   npm start
   ```

### Production Deployment

1. Build and run with Docker Compose:
   ```bash
   docker-compose up --build
   ```

2. Run database migrations:
   ```bash
   docker-compose exec api npm run migrate
   ```

The application will be available at:
- Web client: http://localhost:3000
- API: http://localhost:3001

## Database Schema

The application uses PostgreSQL with the following main entities:
- Users (directors, participants, crew, admin)
- Programs (productions/shows)
- Rehearsals
- Attendance tracking

## API Endpoints

### Authentication
- `POST /api/users/register` - User registration
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile

### Rehearsals
- `GET /api/rehearsals` - List rehearsals (filtered by user role)
- `POST /api/rehearsals` - Create rehearsal (directors only)
- `GET /api/rehearsals/:id/attendance` - Get attendance list
- `PUT /api/rehearsals/:id/attendance/:userId` - Update attendance status

## Environment Variables

### API (.env in api directory)
```
NODE_ENV=development
PORT=3001
DATABASE_URL=postgres://rehearsalmate:rehearsalmate_password@localhost:5432/rehearsalmate
JWT_SECRET=your-secret-key
```

### Web (.env in web directory)
```
REACT_APP_API_URL=http://localhost:3001/api
```