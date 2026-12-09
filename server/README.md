# LMS Server

Express API for the LMS application.

## Features

- MongoDB course, user, purchase, and progress models
- Clerk authentication middleware
- Clerk user webhooks
- Educator authorization
- Course CRUD and course-list APIs
- Cloudinary course-thumbnail uploads
- Stripe checkout
- Stripe payment webhooks
- CORS support for local and production clients

## Environment variables

Create `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.example

CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
CLERK_WEBHOOK_SECRET=your_clerk_webhook_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
CURRENCY=usd

CLIENT_URL=http://localhost:5173
```

For production, set `CLIENT_URL` to the deployed client URL. Multiple allowed origins can be separated by commas.

## Installation

```powershell
npm install
```

## Run locally

```powershell
npm start
```

For automatic restarts during development:

```powershell
npm run server
```

The API is available at `http://localhost:5000`.

## Seed demo data

```powershell
node seed.js
```

`MONGODB_URI` must point to a valid MongoDB database.

## API routes

```text
GET  /                         API health check
GET  /api/course/all           Published courses
GET  /api/course/:id           Course details

GET  /api/user/data            User data
GET  /api/user/enrolled-courses
POST /api/user/purchase
POST /api/user/update-course-progress
POST /api/user/get-course-progress
POST /api/user/add-rating

GET  /api/educator/update-role
POST /api/educator/add-course
GET  /api/educator/courses
GET  /api/educator/dashboard
GET  /api/educator/enrolled-students

POST /clerk                    Clerk webhook
POST /stripe                   Stripe webhook
```

Protected educator and user routes require valid Clerk bearer authentication.

## Webhook configuration

- Clerk webhook endpoint: `https://server-vert-ten.vercel.app/clerk`
- Stripe webhook endpoint: `https://server-vert-ten.vercel.app/stripe`

Use the raw JSON webhook endpoints in Clerk and Stripe dashboards. Do not add `/api` prefixes to either webhook URL.

## Vercel deployment

```powershell
npx vercel --prod
```

Configure all variables from the environment section in the Vercel server project. The `server/vercel.json` file routes requests to `server.js`.

## Live URL

https://server-vert-ten.vercel.app
