# 📝 Notes REST API

A simple RESTful API for managing notes, built with **Node.js** and **Express**. Supports full CRUD (Create, Read, Update, Delete) with in-memory storage.

## Features

- 📋 Get all notes
- 🔍 Get a single note by ID
- ➕ Create a new note
- ✏️ Update an existing note (partial updates supported)
- 🗑️ Delete a note
- ✅ Input validation (missing fields, invalid IDs)
- 🔁 Consistent JSON response shape across every endpoint
- 🚫 404 handler for unknown routes

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm

## Installation

```bash
git clone https://github.com/talha-ashraf-1/notes-rest-api.git
cd notes-rest-api
npm install express
```

## Usage

Start the server:

```bash
node index.js
```

The server runs on:

```
http://localhost:3000
```

## Project Structure

```
notes-rest-api/
├── index.js              # App entry point, server setup, middleware
├── routes/
│   └── notes.js          # All /notes CRUD routes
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

### Get all notes

```
GET /notes
```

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

```
GET /notes/:id
```

| Response | Status |
|---|---|
| Note found | `200` |
| Invalid (non-numeric) ID | `400` |
| No note with that ID | `404` |

### Create a note

```
POST /notes
```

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

```
PUT /notes/:id
```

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

```
DELETE /notes/:id
```

| Response | Status |
|---|---|
| Note deleted (returns the deleted note) | `200` |
| Invalid ID | `400` |
| No note with that ID | `404` |

## Example (curl)

```bash
# Get all notes
curl http://localhost:3000/notes

# Get a single note
curl http://localhost:3000/notes/1

# Create a note
curl -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"Groceries","content":"Milk, eggs"}'

# Update a note
curl -X PUT http://localhost:3000/notes/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated title"}'

# Delete a note
curl -X DELETE http://localhost:3000/notes/1
```

## Notes

- Data is stored **in memory** — it resets every time the server restarts. Persistent storage (a real database) is planned for a future iteration.
- Built with plain JavaScript; a TypeScript conversion is in progress.

## Built With

- [Node.js](https://nodejs.org/)
- [Express](https://expressjs.com/)

## Author

**Muhammad Talha**
[GitHub](https://github.com/talha-ashraf-1)

## License

This project is open source and available under the [MIT License](LICENSE).