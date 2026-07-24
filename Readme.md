# 📝 Notes REST API

A simple RESTful API for managing notes, built with **Node.js**, **Express**, and **Prisma ORM**, connected to a **Neon Postgres** database. Supports full CRUD, JWT authentication, ownership, roles, and note visibility.

## Features

- 🔐 Signup & login with bcrypt password hashing
- 🔑 JWT access + refresh tokens, with refresh token rotation
- 🛡️ Auth middleware protecting all `/notes` routes
- 👤 Notes are owned by the user who creates them
- 🛠️ Role-based access — admins can manage any note
- 🌍 Notes can be public (visible to everyone) or private (owner + admin only)
- ✅ Input validation, consistent JSON response shape, 404 handler

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- npm
- A [Neon](https://neon.tech) Postgres database (free tier works fine)

## Installation

```bash
git clone https://github.com/talha-ashraf-1/notes-rest-api.git
cd notes-rest-api
npm install
```

Create a `.env` file with your Neon connection string (use the **direct**, non-pooler URL for migrations).

Then set up the database:

```bash
npx prisma generate
npx prisma migrate dev
```

## Usage

```bash
npx tsx index.js
```

Runs on `http://localhost:3000`

## Project Structure

```
notes-rest-api/
├── index.js
├── auth/
│   └── route.js
├── middleware/
│   ├── verifyToken.js
│   └── roleBasedAccess.js
├── prisma.js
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
  "data": {}
}
```

> All `/notes` routes require `Authorization: Bearer <accessToken>`.

### Auth

| Route | Method | Notes |
|---|---|---|
| `/auth/signUp` | POST | `username`, `email`, `password` |
| `/auth/login` | POST | login with `username` or `email` + `password` |
| `/auth/refresh` | POST | rotates access + refresh tokens |
| `/auth/logout` | POST | invalidates stored refresh token |

### Notes

| Route | Method | Access |
|---|---|---|
| `/notes` | GET | your notes + everyone's public notes |
| `/notes/all` | GET | admin only — every note |
| `/notes/:id` | GET | owner, admin, or if the note is public |
| `/notes` | POST | any logged-in user (optional `isPublic`) |
| `/notes/:id` | PUT | owner or admin |
| `/notes/:id` | DELETE | owner or admin |

Notes are **private by default**. Set `isPublic: true` on create or update to let anyone view them — write access always stays limited to the owner or an admin.

## Built With

- [Node.js](https://nodejs.org/)
- [Express](https://expressjs.com/)
- [Prisma ORM](https://www.prisma.io/)
- [Neon](https://neon.tech)

## Author

**Muhammad Talha**
[GitHub](https://github.com/talha-ashraf-1)

## License

MIT