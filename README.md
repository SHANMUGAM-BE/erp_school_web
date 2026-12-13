# School ERP Web

React 19.3, Vite, and TypeScript SPA for Module 00. Screens are lazy-loaded through React Router 7 and use TanStack Query, React Hook Form, Zod, and Axios.

1. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the API's `/api/v1` base URL.
2. Run `npm install` and `npm run dev`.
3. Run `npm run build` for a production TypeScript/Vite build.

Access tokens are attached by the Axios client. Concurrent 401 responses share one refresh request; refresh failures clear the session and return to sign-in. Sessions are held in `sessionStorage` and are cleared when the browser tab closes.
