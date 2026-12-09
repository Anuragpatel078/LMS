# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
# LMS Client

React and Vite frontend for the LMS application.

## Features

- Course search and listing
- Course details and previews
- Clerk sign-in and user sessions
- Student enrollments and course player
- Lecture progress and ratings
- Educator course creation
- Educator dashboard and enrolled-student views

## Environment variables

Create `client/.env`:

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_CURRENCY=$
VITE_BACKEND_URL=http://localhost:5000
```

For production, set `VITE_BACKEND_URL` to the deployed server URL:

```env
VITE_BACKEND_URL=https://server-vert-ten.vercel.app
```

## Installation

```powershell
npm install
```

## Development

```powershell
npm run dev
```

## Production build

```powershell
npm run lint
npm run build
npm run preview
```

## Vercel deployment

```powershell
npx vercel --prod
```

Add these variables to the Vercel project:

- `VITE_CLERK_PUBLISHABLE_KEY`
- `VITE_CURRENCY`
- `VITE_BACKEND_URL`

The `client/vercel.json` file rewrites application routes to `index.html`.

## Live URL

https://client-beige-rho-33.vercel.app
