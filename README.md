# Lustra Backend API

Node.js/Express backend for the Lustra mobile app with MongoDB Atlas integration.

## Features

- User authentication (signup/login with JWT)
- User profile management (age, skin type, preferences)
- Routine tracking (create, update, delete daily routines)
- Sleep data logging
- Sensor readings storage
- Secure API with JWT authentication

## Prerequisites

- Node.js (16+ recommended)
- npm
- MongoDB Atlas account (free tier available)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure MongoDB Atlas

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Setup Database Access (create a user with password)
4. Setup Network Access (allow your IP or 0.0.0.0/0 for development)
5. Click "Connect" → "Connect your application" → Copy the connection string

### 3. Create Environment File

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and update with your MongoDB Atlas credentials:

```env
MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/lustra?retryWrites=true&w=majority
JWT_SECRET=your_random_secret_key_here
PORT=3000
NODE_ENV=development
```

**Generate a secure JWT secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Run the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Create new user
  ```json
  { "name": "John Doe", "email": "john@example.com", "password": "secure123" }
  ```

- `POST /api/auth/login` - Login user
  ```json
  { "email": "john@example.com", "password": "secure123" }
  ```

### User Profile (requires authentication)

- `GET /api/user/profile` - Get current user profile
- `PUT /api/user/profile` - Update user profile
- `POST /api/user/routines` - Add routine
- `PUT /api/user/routines/:id` - Update routine
- `DELETE /api/user/routines/:id` - Delete routine
- `POST /api/user/sleep` - Log sleep data
- `GET /api/user/sleep` - Get sleep history

### Sensor Readings (requires authentication)

- `POST /api/readings` - Create reading
- `GET /api/readings` - Get readings
- `GET /api/readings/:id` - Get single reading
- `DELETE /api/readings/:id` - Delete reading

## Authentication

Protected routes require JWT token in Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

## Project Structure

```
server/
├── models/
│   ├── User.js         # User schema with profile, routines, sleep data
│   └── Reading.js      # Sensor reading schema
├── routes/
│   ├── auth.js         # Authentication routes
│   └── user.js         # User profile routes
├── middleware/
│   └── auth.js         # JWT middleware
├── index.js            # Main server
├── package.json
├── .env.example
└── README.md
```

## Troubleshooting

**Connection refused:**
- Verify MongoDB Atlas Network Access whitelist
- Check connection string in .env
- Ensure cluster is active

**Authentication errors:**
- Verify JWT_SECRET in .env
- Check Authorization header format: `Bearer <token>`

For more details, see the full setup guide in the project documentation.

Or run normally:

   npm start

API

- GET /api/readings?limit=50&sensorType=heart_rate
- POST /api/readings  (body: { sensorType, value, unit, timestamp? })
- GET /api/readings/:id
- DELETE /api/readings/:id

Auth endpoints
- POST /api/auth/signup  (body: { name, email, password })
- POST /api/auth/login   (body: { email, password })

Example flow
1. Start MongoDB locally (e.g. `mongod`).
2. Copy `.env.example` to `.env` and adjust `MONGO_URI` and `JWT_SECRET` if desired.
3. Run `npm install` then `npm run dev`.
4. Use the mobile app or a tool like curl/Postman to create an account and login.

Example curl (signup):

```bash
curl -X POST http://localhost:3000/api/auth/signup -H "Content-Type: application/json" -d '{"name":"Test","email":"test@example.com","password":"password123"}'
```

Example curl (login):

```bash
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"password123"}'
```

When running the Flutter app on a physical device, ensure the app uses your machine's LAN IP as the `ApiService.baseUrl` (see `lib/services/api_service.dart`).

Notes about running with the Flutter app
- If you're running the Flutter app on a physical device, use your PC's LAN IP address in the app when connecting to the backend (for example `http://192.168.1.10:3000`). `localhost` inside the device refers to the device itself.
- Make sure your firewall allows incoming TCP connections to the port (default 3000) if you want the phone to reach the server.
