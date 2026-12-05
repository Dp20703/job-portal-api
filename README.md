# Job Application Portal API

A RESTful API built with **Node.js, Express and MongoDB** that lets candidates register, log in, upload a resume, apply for jobs and track their applications.

**Live API:** https://job-portal-api-ayob.onrender.com

> Note: this runs on Render's free tier, so the instance sleeps when idle. The first request after a while can take 30-60 seconds to respond. Open `/health` first to wake it up.

---

## Features

- Secure registration and login with JWT authentication and bcrypt password hashing
- Resume upload (PDF / DOC / DOCX, max 5 MB) using Multer
- Browse sample job listings (seeded) and view job details
- Apply to jobs (one application per job per user)
- View your own submitted applications with job and resume details
- Input validation, consistent JSON error format, rate limiting on auth routes, Helmet and CORS

## Tech Stack

- Node.js, Express.js (v4)
- MongoDB with Mongoose
- Multer (file uploads)
- JSON Web Tokens (jsonwebtoken) and bcryptjs
- helmet, cors, morgan, express-rate-limit, dotenv

## Project Structure

```
job-portal-api/
├── src/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/        # auth, upload (Multer), error handling
│   ├── models/            # User, Resume, Job, Application
│   ├── routes/
│   ├── seed/seedJobs.js   # sample jobs
│   ├── utils/
│   ├── app.js
│   └── server.js
├── postman/job_portal_api.postman_collection.json
├── .env.example
├── package.json
└── README.md
```

## Setup and Installation

### Prerequisites

- Node.js 18 or newer
- A MongoDB database (local, or a free MongoDB Atlas cluster)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/Dp20703/job-portal-api
cd job-portal-api

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env
# then edit .env with your own values

# 4. Seed sample jobs
npm run seed

# 5. Start the server
npm run dev      # development (nodemon)
npm start        # production
```

The server runs on `http://localhost:5000` by default.

### Environment Variables

Create a `.env` file (see `.env.example`):

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/job_portal?retryWrites=true&w=majority
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
```

| Key              | Description                                                 |
| ---------------- | ----------------------------------------------------------- |
| `PORT`           | Port the server listens on (Render sets this automatically) |
| `MONGO_URI`      | MongoDB connection string                                   |
| `JWT_SECRET`     | Secret used to sign JWTs; use a long random string          |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d`                                   |

### Available Scripts

| Script         | Purpose                                     |
| -------------- | ------------------------------------------- |
| `npm start`    | Start the server                            |
| `npm run dev`  | Start with nodemon                          |
| `npm run seed` | Insert sample jobs (replaces existing jobs) |

---

## Demo Data

All examples below use the same dummy data, so you can follow the flow from top to bottom.

**Demo candidate**

| Field    | Value                                          |
| -------- | ---------------------------------------------- |
| Name     | Aarav Mehta                                    |
| Email    | `aarav.mehta@example.com`                      |
| Password | `Demo@1234`                                    |
| Resume   | `aarav_mehta_resume.pdf` (any small PDF works) |

**Sample jobs (created by `npm run seed`)**

| #   | Title                     | Company             | Location  | Type       | Salary         |
| --- | ------------------------- | ------------------- | --------- | ---------- | -------------- |
| 1   | Node.js Backend Developer | TechNova Solutions  | Ahmedabad | Full-time  | 4-6 LPA        |
| 2   | React Frontend Developer  | PixelCraft Labs     | Remote    | Full-time  | 4-7 LPA        |
| 3   | Full Stack Intern         | CodeBridge Infotech | Ahmedabad | Internship | 8k-12k / month |
| 4   | Python Developer          | DataWave Systems    | Pune      | Full-time  | 5-8 LPA        |
| 5   | UI/UX Designer            | Designly Studio     | Remote    | Contract   | 30-50k / month |
| 6   | QA Engineer               | BugHunters Pvt Ltd  | Bengaluru | Part-time  | 20-30k / month |

> IDs, tokens and timestamps in the sample responses are placeholders. Your own values will differ.

---

## API Documentation

**Base URL:** `https://job-portal-api-ayob.onrender.com`

Protected routes need this header:

```
Authorization: Bearer <token>
```

All responses are JSON. Errors use this format:

```json
{ "success": false, "message": "Description of the error" }
```

### Endpoint Summary

| Method | Endpoint              | Auth | Description                     |
| ------ | --------------------- | ---- | ------------------------------- |
| GET    | `/`                   | No   | API info                        |
| GET    | `/health`             | No   | Health check                    |
| POST   | `/api/auth/register`  | No   | Register a new user             |
| POST   | `/api/auth/login`     | No   | Log in and receive a JWT        |
| GET    | `/api/auth/me`        | Yes  | Get current user profile        |
| POST   | `/api/resume/upload`  | Yes  | Upload or replace resume        |
| GET    | `/api/resume`         | Yes  | Download your current resume    |
| GET    | `/api/jobs`           | No   | List jobs (optional `?search=`) |
| GET    | `/api/jobs/:id`       | No   | Get job details                 |
| POST   | `/api/jobs/:id/apply` | Yes  | Apply to a job                  |
| GET    | `/api/applications`   | Yes  | List your applications          |

---

### 0. Health Check

`GET /health`

Response `200 OK`:

```json
{ "status": "ok" }
```

---

### 1. Register

`POST /api/auth/register`

Request:

```json
{
  "name": "Aarav Mehta",
  "email": "aarav.mehta@example.com",
  "password": "Demo@1234"
}
```

Response `201 Created`:

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "6750a1c3e4b0f2a1b8c9d001",
    "name": "Aarav Mehta",
    "email": "aarav.mehta@example.com"
  }
}
```

Errors:

```json
{ "success": false, "message": "Name, email and password are required" }
```

(`400`, also returned for `Invalid email format` and `Password must be at least 6 characters`)

```json
{ "success": false, "message": "Email already registered" }
```

(`409`)

---

### 2. Login

`POST /api/auth/login`

Request:

```json
{
  "email": "aarav.mehta@example.com",
  "password": "Demo@1234"
}
```

Response `200 OK`:

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "6750a1c3e4b0f2a1b8c9d001",
    "name": "Aarav Mehta",
    "email": "aarav.mehta@example.com"
  }
}
```

Error `401`:

```json
{ "success": false, "message": "Invalid email or password" }
```

---

### 3. Get Current User

`GET /api/auth/me` (auth required)

Response `200 OK`:

```json
{
  "success": true,
  "user": {
    "id": "6750a1c3e4b0f2a1b8c9d001",
    "name": "Aarav Mehta",
    "email": "aarav.mehta@example.com",
    "resume": {
      "_id": "6750a2f5e4b0f2a1b8c9d002",
      "originalName": "aarav_mehta_resume.pdf",
      "mimeType": "application/pdf",
      "size": 184320,
      "createdAt": "2026-12-06T09:15:00.000Z"
    }
  }
}
```

`resume` is `null` until a resume is uploaded. Error `401` if the token is missing or invalid:

```json
{ "success": false, "message": "Not authorized, token missing" }
```

---

### 4. Upload Resume

`POST /api/resume/upload` (auth required)

Request: `multipart/form-data` with one file field named **`resume`** (PDF, DOC or DOCX, max 5 MB).

```bash
curl -X POST https://job-portal-api-ayob.onrender.com/api/resume/upload \
  -H "Authorization: Bearer <token>" \
  -F "resume=@/path/to/aarav_mehta_resume.pdf"
```

Response `201 Created`:

```json
{
  "success": true,
  "message": "Resume uploaded successfully",
  "resume": {
    "id": "6750a2f5e4b0f2a1b8c9d002",
    "originalName": "aarav_mehta_resume.pdf",
    "mimeType": "application/pdf",
    "size": 184320,
    "uploadedAt": "2026-12-06T09:15:00.000Z"
  }
}
```

Errors `400`:

```json
{
  "success": false,
  "message": "No file uploaded. Use form-data with field name \"resume\""
}
```

```json
{ "success": false, "message": "Only PDF, DOC and DOCX files are allowed" }
```

```json
{ "success": false, "message": "File too large (max 5MB)" }
```

Uploading again replaces the resume on your profile. Earlier applications keep the resume that was used when they were submitted.

---

### 5. Download Resume

`GET /api/resume` (auth required)

Returns the file of your current resume with the correct `Content-Type`. Error `404`:

```json
{ "success": false, "message": "No resume uploaded yet" }
```

---

### 6. List Jobs

`GET /api/jobs` or `GET /api/jobs?search=node`

Response `200 OK` (`/api/jobs?search=node`):

```json
{
  "success": true,
  "count": 1,
  "jobs": [
    {
      "_id": "6750a0b1e4b0f2a1b8c9e001",
      "title": "Node.js Backend Developer",
      "company": "TechNova Solutions",
      "location": "Ahmedabad",
      "type": "Full-time",
      "salary": "4-6 LPA",
      "description": "Build and maintain REST APIs using Node.js and MongoDB.",
      "requirements": ["Node.js", "Express", "MongoDB"],
      "createdAt": "2026-12-06T08:00:00.000Z",
      "updatedAt": "2026-12-06T08:00:00.000Z"
    }
  ]
}
```

Without `search`, all 6 seeded jobs are returned (`"count": 6`).

---

### 7. Get Job by ID

`GET /api/jobs/6750a0b1e4b0f2a1b8c9e001`

Response `200 OK`:

```json
{
  "success": true,
  "job": {
    "_id": "6750a0b1e4b0f2a1b8c9e001",
    "title": "Node.js Backend Developer",
    "company": "TechNova Solutions",
    "location": "Ahmedabad",
    "type": "Full-time",
    "salary": "4-6 LPA",
    "description": "Build and maintain REST APIs using Node.js and MongoDB.",
    "requirements": ["Node.js", "Express", "MongoDB"]
  }
}
```

Errors:

```json
{ "success": false, "message": "Job not found" }
```

(`404`)

```json
{ "success": false, "message": "Invalid ID" }
```

(`400`)

---

### 8. Apply to a Job

`POST /api/jobs/6750a0b1e4b0f2a1b8c9e001/apply` (auth required, resume must be uploaded first)

Request (body is optional):

```json
{
  "coverLetter": "Hello, I am a full-stack developer with hands-on Node.js and MongoDB experience, and I would love to contribute to the TechNova backend team."
}
```

Response `201 Created`:

```json
{
  "success": true,
  "message": "Application submitted successfully",
  "application": {
    "id": "6750a3d8e4b0f2a1b8c9f001",
    "job": {
      "id": "6750a0b1e4b0f2a1b8c9e001",
      "title": "Node.js Backend Developer",
      "company": "TechNova Solutions"
    },
    "status": "Applied",
    "appliedAt": "2026-12-06T09:20:00.000Z"
  }
}
```

Errors:

```json
{ "success": false, "message": "Please upload a resume before applying" }
```

(`400`)

```json
{ "success": false, "message": "You have already applied for this job" }
```

(`409`)

```json
{ "success": false, "message": "Job not found" }
```

(`404`)

---

### 9. My Applications

`GET /api/applications` (auth required)

Response `200 OK`:

```json
{
  "success": true,
  "count": 1,
  "applications": [
    {
      "_id": "6750a3d8e4b0f2a1b8c9f001",
      "user": "6750a1c3e4b0f2a1b8c9d001",
      "job": {
        "_id": "6750a0b1e4b0f2a1b8c9e001",
        "title": "Node.js Backend Developer",
        "company": "TechNova Solutions",
        "location": "Ahmedabad",
        "type": "Full-time"
      },
      "resume": {
        "_id": "6750a2f5e4b0f2a1b8c9d002",
        "originalName": "aarav_mehta_resume.pdf",
        "mimeType": "application/pdf",
        "size": 184320
      },
      "coverLetter": "Hello, I am a full-stack developer with hands-on Node.js and MongoDB experience, and I would love to contribute to the TechNova backend team.",
      "status": "Applied",
      "createdAt": "2026-12-06T09:20:00.000Z",
      "updatedAt": "2026-12-06T09:20:00.000Z"
    }
  ]
}
```

---

## Quick Demo Walkthrough (cURL)

Run these in order. Replace `<token>` with the token from step 2 and `<jobId>` with an `_id` from step 3.

```bash
BASE=https://job-portal-api-ayob.onrender.com

# 1. Register
curl -X POST $BASE/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Aarav Mehta","email":"aarav.mehta@example.com","password":"Demo@1234"}'

# 2. Login (copy the token from the response)
curl -X POST $BASE/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"aarav.mehta@example.com","password":"Demo@1234"}'

# 3. List jobs (copy any job _id)
curl $BASE/api/jobs

# 4. Try to apply before uploading a resume -> 400
curl -X POST $BASE/api/jobs/<jobId>/apply \
  -H "Authorization: Bearer <token>"

# 5. Upload resume
curl -X POST $BASE/api/resume/upload \
  -H "Authorization: Bearer <token>" \
  -F "resume=@aarav_mehta_resume.pdf"

# 6. Apply to the job -> 201
curl -X POST $BASE/api/jobs/<jobId>/apply \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"coverLetter":"I would love to join your team."}'

# 7. Apply again -> 409 (already applied)
curl -X POST $BASE/api/jobs/<jobId>/apply \
  -H "Authorization: Bearer <token>"

# 8. View my applications
curl $BASE/api/applications \
  -H "Authorization: Bearer <token>"
```

---

## Data Models

- **User:** `name`, `email` (unique), `password` (hashed, never returned), `resume` (reference to the latest resume)
- **Resume:** `user`, `originalName`, `mimeType`, `size`, `data` (file buffer, never returned in JSON)
- **Job:** `title`, `company`, `location`, `type`, `salary`, `description`, `requirements`
- **Application:** `user`, `job`, `resume`, `coverLetter`, `status` (`Applied`, `Under Review`, `Shortlisted`, `Rejected`); unique on `user` + `job`

## Design Notes

- **Resume storage:** files are handled by Multer with memory storage and saved in MongoDB.
- **Resume per application:** an application stores a reference to the resume that was on the profile at the time of applying, so later uploads don't change past applications.
- **Duplicate prevention:** a unique compound index on `user` and `job` stops repeat applications.

## Testing with Postman

1. Import `postman/job_portal_api.postman_collection.json` into Postman.
2. The collection variable `baseUrl` is set to the live URL; change it to `http://localhost:5000` for local testing.
3. Run in order: **Register**, **Login** (saves the token automatically), **Get All Jobs** (saves a job ID automatically), **Upload Resume** (select a file), **Apply To Job**, **My Applications**.

## Deployment

Deployed on Render as a Web Service:

- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`
- Database: MongoDB Atlas (free tier)

## Author

Darshan
