# LMS

A full-stack Learning Management System for students and educators. It includes course discovery, course details, enrollments, course playback, progress tracking, ratings, educator dashboards, course publishing, Clerk authentication, Cloudinary uploads, MongoDB storage, and Stripe payments.

## Description

LMS is a modern MERN-style learning management platform where students can browse and search courses, preview lessons, enroll through Stripe, track lecture progress, and submit course ratings. Educators can publish courses, add thumbnails, view earnings, and manage enrolled students through authenticated dashboards.

## Topics

`lms` `learning-management-system` `react` `vite` `tailwindcss` `express` `mongodb` `mongoose` `clerk-authentication` `stripe-payments` `cloudinary` `vercel` `full-stack` `javascript`

## Live deployments

- Client: https://client-beige-rho-33.vercel.app
- Server: https://server-vert-ten.vercel.app

## Project structure

```text
client/   React and Vite frontend
server/   Express and MongoDB backend
```

## Technology

- React 19
- Vite
- Tailwind CSS
- React Router
- Clerk
- Express 5
- MongoDB and Mongoose
- Cloudinary
- Stripe
- Vercel

## Local development

Install and run the server:

```powershell
cd server
npm install
npm start
```

The server listens on `http://localhost:5000`.

In a second terminal, run the client:

```powershell
cd client
npm install
npm run dev
```

Vite normally runs at `http://localhost:5173`.

## Environment configuration

Create `server/.env` using the variables described in [server/README.md](server/README.md).

Create `client/.env` using the variables described in [client/README.md](client/README.md).

Never commit real API keys or database credentials.

## Validation

```powershell
cd client
npm run lint
npm run build

cd ..\server
npm start
```

## Deployment

Deploy the client and server as separate Vercel projects.

```powershell
cd client
npx vercel --prod

cd ..\server
npx vercel --prod
```

Configure all required environment variables in each Vercel project before deploying.
