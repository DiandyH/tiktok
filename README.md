# TikTok Local MVP

A local first simplified TikTok project with:

- Browse and watch feed videos
- Like, comment, favorite
- Upload video files to local storage
- Profile page with my uploads and my favorites
- Token based authentication

## Tech Stack

- Mobile: React Native (Expo)
- API: Fastify + TypeScript
- Database: MongoDB (Docker)
- File persistence: local folder (`storage/videos`)

## Project Structure

- `apps/mobile`: mobile client
- `apps/api`: backend API service
- `packages/shared`: shared contracts and error codes
- `packages/tsconfig`: shared TypeScript config

### Mobile Feature Layout

- `apps/mobile/src/features/auth`: login/register page
- `apps/mobile/src/features/feed`: feed list and interactions
- `apps/mobile/src/features/upload`: local video upload flow
- `apps/mobile/src/features/profile`: my videos and my favorites
- `apps/mobile/src/features/app-shell`: tab shell and screen composition
- `apps/mobile/src/shared`: theme and reusable UI components

## Local Setup

1. Install dependencies

```bash
npm install
```

2. Start MongoDB

```bash
docker compose up -d
```

3. Configure API env

```bash
copy apps\api\.env.example apps\api\.env
```

4. Start API

```bash
npm run dev:api
```

5. Start mobile app

```bash
npm run dev:mobile
```

6. Seed demo account and metadata (optional)

```bash
npm run seed:api
```

7. Run API integration tests

```bash
npm run test:api
```

## API Endpoints (MVP)

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/videos/feed`
- `POST /api/v1/videos/upload`
- `POST /api/v1/interactions/videos/:videoId/like`
- `POST /api/v1/interactions/videos/:videoId/favorite`
- `POST /api/v1/interactions/videos/:videoId/comments`
- `GET /api/v1/interactions/videos/:videoId/comments`
- `GET /api/v1/profile/me/videos`
- `GET /api/v1/profile/me/favorites`

## Notes

- This is an MVP scaffold aimed at local simulation and architecture consistency.
- On Windows, iOS simulator is not available. Use Android emulator or Expo Go for local testing.
- If `docker` command is unavailable, install Docker Desktop and enable WSL2 integration before running `docker compose up -d`.
