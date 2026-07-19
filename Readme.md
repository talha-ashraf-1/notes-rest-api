# 📝 Notes REST API

A simple RESTful API for managing notes, built with **Node.js**, **Express**, and **Prisma ORM** connected to a **Neon Postgres** database. Supports full CRUD (Create, Read, Update, Delete) with persistent storage.

## Features

- 📋 Get all notes
- 🔍 Get a single note by ID
- ➕ Create a new note
- ✏️ Update an existing note (partial updates supported)
- 🗑️ Delete a note
- ✅ Input validation (missing fields, invalid IDs)
- 🔁 Consistent JSON response shape across every endpoint
- 🚫 404 handler for unknown routes
- 🗄️ Persistent storage via Prisma + Neon Postgres (serverless)
- 🔐 User signup with bcrypt password hashing
- 🔑 JWT-based login (via username or email)
- 🔄 Refresh token rotation (access token 15m, refresh token 7d)
- 🛡️ Auth middleware protecting all /notes routes
- 🚪 Logout invalidates the stored refresh token

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm
- A [Neon](https://neon.tech) Postgres database (free tier works fine)

## Installation

```bash
git clone https://github.com/talha-ashraf-1/notes-rest-api.git
cd notes-rest-api
npm install
```

### Environment setup

Create a `.env` file in the project root with your Neon connection string:

> Use the **direct** (non-pooler) connection string — required for running migrations.

### Database setup

Generate the Prisma Client and run migrations:

```bash
npx prisma generate
npx prisma migrate dev
```

## Usage

Start the server:

```bash
npx tsx index.js
```


The server runs on:
http://localhost:3000/

## Project Structure

```
notes-rest-api/
├── index.js
├── auth/
    ├── route.js
├── middleware/
    ├── auth.js
├── prisma.js
├── prisma.config.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── routes/
│   └── notes.js
└── README.md
```

## API Reference

All responses follow this shape:

```json
{
  "success": true,
  "message": "Description of what happened",
  "data": { }
}
```

> ⚠️ All `/notes` routes require `Authorization: Bearer <accessToken>` — requests without a valid token return `401`.

### Get all notes

GET /notes

**Response — 200**
```json
{
  "success": true,
  "message": "Here are all Notes",
  "data": [
    { "id": 1, "title": "9Th Dimention", "content": "..." },
    { "id": 2, "title": "7Th Dimention", "content": "..." }
  ]
}
```

### Get a single note
GET /notes/:id

| Response | Status |
|---|---|
| Note found | `200` |
| Invalid (non-numeric) ID | `400` |
| No note with that ID | `404` |

### Create a note
POST /notes

**Body**
```json
{
  "title": "My Note",
  "content": "Note content here"
}
```

| Response | Status |
|---|---|
| Note created | `201` |
| Missing `title` or `content` | `400` |

### Update a note
PUT /notes/:id

**Body** *(either field is optional — only provided fields are updated)*
```json
{
  "title": "Updated title",
  "content": "Updated content"
}
```

| Response | Status |
|---|---|
| Note updated | `200` |
| Invalid ID | `400` |
| No note with that ID | `404` |

### Delete a note
DELETE /notes/:id

| Response | Status |
|---|---|
| Note deleted (returns the deleted note) | `200` |
| Invalid ID | `400` |
| No note with that ID | `404` |

## Example (curl)

```bash
# Get all notes
curl http://localhost:3000/notes -H "Authorization: Bearer YOUR_ACCESS_TOKEN" | jq

# Get a single note
curl http://localhost:3000/notes/1 -H "Authorization: Bearer YOUR_ACCESS_TOKEN" | jq

# Create a note
curl -X POST http://localhost:3000/notes -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
  -H "Content-Type: application/json"
  -d '{"title":"Groceries","content":"Milk, eggs"}' | jq

# Update a note
curl -X PUT http://localhost:3000/notes/1 -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
  -H "Content-Type: application/json" 
  -d '{"title":"Updated title"}' | jq

# Delete a note
curl -X DELETE http://localhost:3000/notes/1 -H "Authorization: Bearer YOUR_ACCESS_TOKEN" | jq
```

### Sign up

POST /auth/signUp

**Body**
```json
{
  "username": "talha",
  "email": "talha@example.com",
  "password": "yourpassword"
}
```

| Response | Status |
|---|---|
| User created | `201` |
| Missing `username`, `email`, or `password` | `400` |
| Username or email already exists | `409` |

### Login

POST /auth/login

**Body** *(login with either `username` or `email`, plus `password`)*
```json
{
  "username": "talha",
  "password": "yourpassword"
}
```

**Response — 200**
```json
{
  "success": true,
  "message": "Login SuccessFull",
  "data": {
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

| Response | Status |
|---|---|
| Login successful, returns access + refresh tokens | `200` |
| Missing username/email or password | `400` |
| Invalid credentials | `401` |

### Refresh token

POST /auth/refresh

**Body**
```json
{ "refreshToken": "your_refresh_token" }
```

| Response | Status |
|---|---|
| New access + refresh token pair issued | `200` |
| Missing refresh token | `401` |
| Invalid, expired, or already-rotated refresh token | `403` |

### Logout

POST /auth/logout

| Response | Status |
|---|---|
| Logged out, refresh token nulled in DB | `200` |

## Notes

- Data is stored persistently in a **Neon Postgres** database via **Prisma ORM**.
- Uses Prisma's `driver adapter` pattern (`@prisma/adapter-pg`) for connecting to Postgres.
- Built with plain JavaScript, run through `tsx` to resolve the TypeScript-generated Prisma Client.

## Built With

- [Node.js](https://nodejs.org/)
- [Express](https://expressjs.com/)
- [Prisma ORM](https://www.prisma.io/)
- [Neon](https://neon.tech) (Serverless Postgres)

## Author

**Muhammad Talha**
[GitHub](https://github.com/talha-ashraf-1)

## License

This project is open source and available under the [MIT License](LICENSE).
