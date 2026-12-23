# Photo Sharing Application

A full-stack photo sharing application developed as a collaborative software engineering project at the University of North Carolina at Charlotte.

The application allows users to register, log in, browse user profiles, upload photos, and interact with photos through comments.

## Features

- User registration and authentication
- Session-based authentication
- Password hashing and verification
- User profiles and photo galleries
- Photo uploads
- Photo comments
- MongoDB database integration
- REST API endpoints
- Automated API and authentication tests

## Technologies

- **Frontend:** React, JavaScript, Material UI, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** Express Session, Node.js Crypto
- **Build Tools:** Webpack, Babel
- **Testing:** Mocha
- **Development Tools:** Docker, Git, GitHub
- **Methodology:** Agile/Scrum

## My Contributions

As a member of the development team, my primary contributions focused on user authentication, frontend development, and API integration.

- Implemented backend endpoints for user login and registration using Express.js.
- Developed React components and interfaces for user authentication.
- Implemented salted password hashing and password verification.
- Updated backend user retrieval logic and frontend API integration.
- Enhanced user profile components using Material UI.
- Collaborated with team members using Git and a Scrum-based development workflow.

## Project Structure

```text
photo-sharing-app/
├── components/       # React UI components
├── images/           # Photo assets
├── lib/              # Data retrieval utilities
├── modelData/        # Sample application data
├── schema/           # Mongoose database schemas
├── styles/           # Application stylesheets
├── test/             # Automated tests
├── docker-compose.yml
├── loadDatabase.js
├── password.js
├── photoShare.jsx
├── webServer.js
└── webpack.config.js
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/admin/login` | Authenticate a user |
| POST | `/admin/logout` | End a user session |
| POST | `/user` | Register a new user |
| GET | `/user/list` | Retrieve users |
| GET | `/user/:id` | Retrieve user details |
| GET | `/photosOfUser/:id` | Retrieve a user's photos |
| POST | `/photos/new` | Upload a photo |
| POST | `/commentsOfPhoto/:photo_id` | Add a photo comment |

## Getting Started

### Prerequisites

- Node.js
- npm
- Docker with Docker Compose

### Installation

Clone the repository:

```bash
git clone https://github.com/richiejarboe/photo-sharing-app.git
cd photo-sharing-app
```

Install dependencies:

```bash
npm ci
```

Create a local environment configuration:

```bash
cp .env.example .env
```

Replace the example credentials and session secret in `.env` with your own values.

Start MongoDB:

```bash
docker compose up -d
```

Initialize the development database:

```bash
npm run db:init
```

Note: Database initialization replaces existing sample application data. Use a dedicated development database.

Build the frontend:

```bash
npm run build
```

Start the application:

```bash
npm run dev
```

Open the application at:

http://localhost:3000/photo-share.html

## Testing

With the application running against a dedicated development database:

```bash
cd test
npm ci
npm test
```

## Development Team

- Hudson Grieser
- John Kim
- Zaeya Debenedetti
- Richie Jarboe

**Scrum Master:** Justin Brooks

**Product Owner:** ITSC 3155 Teaching Staff

## Project Status

This repository is an academic portfolio project intended for local development and demonstration. It retains the original coursework's SHA-1-based password hashing implementation, which should be replaced with a modern password hashing algorithm before production use.

## License

See the original [LICENSE](LICENSE) for licensing information. Original coursework attribution has been preserved.
