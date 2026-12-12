# LiveScore

Real-time football, basketball, tennis, cricket, baseball and hockey scores, fixtures and
league tables, built on open sports data.

## Screenshots

### Today

![LiveScore today's matches page](docs/screenshots/today.png)

### Tables

![LiveScore league tables page](docs/screenshots/tables.png)

### Highlights

![LiveScore highlights page](docs/screenshots/highlights.png)

## Apps

| Path  | Stack                                    | Status                       |
| ----- | ---------------------------------------- | ---------------------------- |
| `web/` | Svelte 5 + SvelteKit, JavaScript, Tailwind CSS v4 | Current front end |
| root  | Next.js + shadcn/ui (original v0 build)  | Legacy, kept for reference   |

### Run the current app

```bash
cd web
npm install
npm run dev        # http://localhost:5173
```

`npm run dev:demo` starts the same server with a fixed demo snapshot, useful when the upstream
sports API is unreachable from your network. See [`web/README.md`](web/README.md) for the API
endpoints, the UI component sources (shadcn/ui + Kokonut UI translated to Svelte) and how the
data layer caches.
