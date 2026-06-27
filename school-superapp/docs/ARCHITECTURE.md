# School Superapp Architecture

The codebase is split by responsibility so teams can work in parallel.

## Applications

- `frontend`: Flutter app for students, parents, and teachers.
- `admin-dashboard`: React and TypeScript web dashboard for admins and management.

## Backend services

- `backend`: Python FastAPI core API for auth, student, parent, teacher, and admin modules.
- `services/chat-node`: Node.js service for DMs and communities.
- `services/realtime-go`: Go service for live bus tracking and emergency alerts.

## Data and operations

- `database/postgres`: SQL schema and seed data.
- `database/nosql`: JSON examples for chat logs and queues.
- `scripts`: Bash automation.
- `infra/docker`: Docker Compose orchestration.

## Collaboration rule

Each feature owns its own route, service, schema, screen, or component file. Avoid adding unrelated features to an existing file.
