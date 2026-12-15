# Theatre reservations

React, TypeScript and Vite with React Query and an Orval-generated API client.

## Run locally

Start the FastAPI backend on 127.0.0.1 port 8000 after applying migrations. Configure the performance and the email sender in the backend .env. The backend README covers account creation and development email previews.

```powershell
npm ci
npm run dev
```

Use [the reservation form](http://localhost:5173/), the private /ticket link from the email or [the admin panel](http://localhost:5173/admin). The form refreshes availability every 15 seconds and when the window regains focus. The backend rechecks capacity on submission.

## Update and deploy

- Run `npm run gen:api` with FastAPI running to refresh src/api/generated.ts from its OpenAPI document. Keep custom request and authentication handling in src/api/client.ts.
- Run `npm run lint` and `npm run build`. Serve dist over HTTPS with a fallback to index.html for React Router URLs, including /ticket and /admin.
- Vite proxies /api to the backend during development. Configure the production web server to do the same with the /api prefix stripped, or set VITE_API_URL to the API origin before building. Set FRONTEND_URL on the backend to the public site origin.
- The title, location, time, date and capacity come from the backend. The design uses locally served Playfair Display and DM Sans fonts and Lucide icons.

## Artwork

Original SVG artwork in public/christmas-tree.svg, public/forest.svg and public/snow.svg forms the holiday backdrop. The form and ticket share the same floating panel.
