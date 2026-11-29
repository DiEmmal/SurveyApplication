# Survey Application API

A REST API for user registration, authentication, and creating, browsing, and submitting surveys. It is built with Node.js, TypeScript, Express, and MongoDB.

## Prerequisites

- Node.js and npm
- Docker with Docker Compose, or an accessible MongoDB instance

## Local setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create an environment file:

   ```bash
   cp .env.template .env
   ```

3. Configure the variables in `.env`:

   ```dotenv
   PORT=3001
   MONGO_USER=surveyadmin
   MONGO_PASS=change_this_password
   MONGO_DB_NAME=surveyapplication
   MONGO_URL=mongodb://surveyadmin:change_this_password@localhost:27017/?authSource=admin
   JWT_SECRET=replace_with_a_long_random_secret
   ```

   `MONGO_USER` and `MONGO_PASS` must match the MongoDB credentials. If the password contains URI-reserved characters, URL-encode them before adding the password to `MONGO_URL`. The application uses the database specified by `MONGO_DB_NAME`.

4. Start MongoDB with Docker Compose:

   ```bash
   docker compose up -d mongo-db
   ```

   The service exposes MongoDB on `localhost:27017` and persists its data in `./mongo/`. If MongoDB is already running, skip this step and adjust `MONGO_URL`.

5. Start the API in development mode:

   ```bash
   npm run dev
   ```

The API is available at `http://localhost:3001` (or the port configured in `PORT`).

### Build

```bash
npm run build
npm start
```

`npm run build` compiles TypeScript into `dist/`. The `start` script runs the compiled application.

## Environment variables

| Variable        | Required | Description                          |
| --------------- | -------- | ------------------------------------ |
| `PORT`          | No       | HTTP port; defaults to `3001`.       |
| `MONGO_USER`    | Yes      | MongoDB username.                    |
| `MONGO_PASS`    | Yes      | MongoDB password.                    |
| `MONGO_URL`     | Yes      | MongoDB connection URI.              |
| `MONGO_DB_NAME` | Yes      | Database used by the application.    |
| `JWT_SECRET`    | Yes      | Secret used to sign and verify JWTs. |

## Authentication

### Register a user

`POST /api/auth/register`

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "example-password"
}
```

A successful response includes a message and a JWT:

```json
{
  "message": "User registered successfully, welcome Ada Lovelace",
  "token": "<jwt>"
}
```

### Log in

`POST /api/auth/login`

```json
{
  "email": "ada@example.com",
  "password": "example-password"
}
```

A successful response also includes `message` and `token`. Tokens expire after 10 hours. Send the token with protected requests:

```http
Authorization: Bearer <jwt>
```

Passwords are stored using bcrypt; do not send a pre-hashed password from the client.

## Surveys

The only currently supported question type is `text`.

### List surveys

`GET /api/survey`

Example response:

```json
{
  "surveys": [
    {
      "id": "<survey-id>",
      "title": "Sample survey",
      "description": "A survey description",
      "questions": [
        {
          "id": "question-1",
          "questionHeader": "What do you think?",
          "type": "text"
        }
      ],
      "authorId": "<user-id>",
      "createdAt": "2026-01-15T12:00:00.000Z"
    }
  ]
}
```

### Get a survey

`GET /api/survey/:id`

Returns a survey with its domain fields: `id`, `title`, `description`, `questions`, `authorId`, and `createdAt`.

### Get survey questions

`GET /api/survey/questions/:id`

Example response:

```json
{
  "questions": [
    {
      "id": "question-1",
      "questionHeader": "What do you think?",
      "type": "text"
    }
  ]
}
```

### Create a survey

`POST /api/survey/create/:authorId` — authentication required.

The `authorId` in the URL must match the authenticated user.

```json
{
  "title": "Sample survey",
  "description": "A survey description",
  "questions": [
    {
      "id": "question-1",
      "questionHeader": "What do you think?",
      "type": "text"
    }
  ]
}
```

A successful `201` response contains `message`, the created survey, and a relative URL in `link`.

### Submit survey answers

`POST /api/survey/submit/:id` — authentication required.

```json
{
  "answers": [
    {
      "questionId": "question-1",
      "value": "My answer"
    }
  ]
}
```

A successful `201` response contains `message` and `responseId`. The API checks that the survey exists and that the answers have the required structure.

## Known error responses

- `400`: invalid input or the user is already registered.
- `401`: invalid, missing, or expired credentials or token.
- `403`: the `authorId` in the create-survey URL does not match the authenticated user.
- `404`: the requested survey does not exist.

## Frontend integration notes

- The server does not configure CORS. A frontend served from another origin cannot call the API directly from a browser until CORS is configured or a development proxy is used.
- Authentication responses include a token but not the user's ID, and there is no profile endpoint. This makes it difficult for a client to obtain the `authorId` currently required by the survey creation route.
- Only `text` questions are supported. There are no routes to update or delete surveys or to retrieve submitted responses.
- No test script is configured in `package.json`.
