# Linklytics – Smart URL Shortener with Analytics

Linklytics is a full-stack URL shortening application built using the MERN stack. It allows users to create short URLs, manage their links, customize short URL aliases, set expiration dates, and monitor link performance through an analytics dashboard.

**Live Demo:** https://linklytics-eight.vercel.app  
**Backend API:** https://linklytics-0hqx.onrender.com  
**GitHub Repository:** https://github.com/Srija0801/linklytics

## Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **URL Shortening:** Convert long URLs into short, shareable links.
- **Custom Aliases:** Create personalized short URL aliases.
- **URL Expiration:** Set expiration dates for shortened URLs.
- **URL Management:** View and manage created short links.
- **Click Tracking:** Record clicks on shortened URLs.
- **Analytics Dashboard:** View total clicks and link performance.
- **Analytics Breakdown:** Analyze clicks by device, browser, operating system, referrer, and timeline.
- **Input Validation:** Validate user input and handle invalid requests.
- **Error Handling:** Handle duplicate aliases, expired URLs, and other errors.

## Technology Stack

### Frontend
- React.js
- JavaScript
- Axios
- React Router
- Recharts
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Zod
- Nano ID
- Helmet
- Express Rate Limit
- UA Parser

### Testing
- Jest
- Supertest
- MongoDB Memory Server

### Deployment
- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database

## Project Architecture

The project follows a modular architecture with separate frontend and backend applications.

### Backend Structure

```text
backend/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── services/
├── tests/
├── utils/
├── validators/
├── app.js
├── server.js
└── package.json
```

**Backend responsibilities:**
- `config/` – Database and application configuration.
- `controllers/` – Handle incoming requests and responses.
- `middleware/` – Authentication and request-processing middleware.
- `models/` – MongoDB data models.
- `routes/` – API endpoint definitions.
- `services/` – Business logic for authentication, URLs, clicks, and analytics.
- `tests/` – Backend automated tests.
- `utils/` – Reusable helper functions.
- `validators/` – Request validation.

### Frontend Structure

```text
frontend/src/
├── api/
├── assets/
├── components/
├── context/
├── pages/
├── styles/
├── App.jsx
├── App.css
└── main.jsx
```

**Frontend responsibilities:**
- `api/` – API communication using Axios.
- `assets/` – Static assets.
- `components/` – Reusable UI components.
- `context/` – Authentication state management.
- `pages/` – Login, registration, dashboard, and analytics pages.
- `styles/` – Organized application stylesheets.

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Srija0801/linklytics.git
cd linklytics
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
BASE_URL=http://localhost:5000
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`.

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Running Tests

Navigate to the backend directory:

```bash
cd backend
npm test
```

**Test results:** 32 tests passed across 5 test suites.

The tests cover authentication, URL creation, URL redirection, URL management, and analytics.

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

Live application: https://linklytics-eight.vercel.app

## Application Screenshots

### Login Page
![Linklytics Login Page](./screenshots/login.png)

### Dashboard
![Linklytics Dashboard](./screenshots/dashboard1.png)
![Linklytics Dashboard](./screenshots/dashboard2.png)

### Analytics Dashboard
![Linklytics Analytics](./screenshots/analytics1.png)
![Linklytics Analytics](./screenshots/analytics2.png)

## AI-Assisted Development Experience – Code0

Code0 was used as an AI coding assistant during the development of Linklytics. It helped with implementation guidance, code reviews, debugging suggestions, and improving code organization.

The following are examples of development activities where Code0 assisted:

1. **Backend Architecture:** Used Code0 prompts to review and organize the backend into routes, controllers, services, models, middleware, and validators.

2. **URL Shortening Functionality:** Used AI guidance while implementing URL creation, custom aliases, short-code generation, URL validation, and duplicate-alias handling.

3. **Debugging and Error Handling:** Used Code0 suggestions to investigate backend issues and improve handling of database errors, URL collisions, and request failures.

4. **Testing and Verification:** Used AI assistance to improve test coverage for authentication, URL creation, redirection, URL management, and analytics. Independently executed the tests and verified the results.

5. **Frontend Code Organization:** Used AI guidance to organize React components and stylesheets into a more maintainable structure.

**Independent verification:** AI-generated suggestions were reviewed and tested during development. API behavior, frontend builds, linting, and backend test results were independently verified.

## Future Improvements

- QR code generation for shortened URLs.
- Advanced analytics and filtering.
- Additional link-management features.
- Improved dashboard visualizations.

## Author

**Srija Thodenga**  
B.Tech – Computer Science and Engineering  
IIIT Kottayam

GitHub: https://github.com/Srija0801