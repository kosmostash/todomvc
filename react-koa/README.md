# React + Koa TodoMVC

Co-authored by Slee Woo and DeepSeek V4.1 Flash 1214.

A TodoMVC app built with React and Koa on [KosmoJS](https://kosmojs.dev).
It server-renders `/`, `/active`, and `/completed`, persists todos in `node:sqlite`, validates params and payloads from shared TypeScript types, and is covered by the generated Vitest harnesses.

## Routes

| Route | Responsibility |
| --- | --- |
| `/`, `/active`, `/completed` | SSR page from `pages/{filter}/index.ts` and `page.tsx`; `TodoFilter` validates the optional filter and `load: "todos/{filter}"` supplies the list |
| `/api/todos/{filter}` | `GET` list/stats, `POST` create, `PATCH` toggle all, `DELETE` clear completed |
| `/api/todo/[id]` | `GET`, `PATCH`, `DELETE` one todo; cascading `api/todo/[id]/use.ts` loads it and throws `404` before handlers run |

`/all` and other unknown filters are rejected by page validation and rendered by the nearest error file as a `404`.

## Implementation decisions

- **Server source of truth, no client persistence.**
  Every mutation goes through the generated fetch client to the API.
  The page never treats a local cache as canonical; it refreshes from the API after a mutation.
- **One domain type module.**
  `src/app/types/todo.ts` owns `Todo`, `TodoList`, `TodoFilter`, and `TodoTitle`.
  `TodoTitle` is `VRefine<string, { minLength: 1; maxLength: 500; pattern: "\\S" }>`, so blank, whitespace-only, and overlong titles fail on both the server and the client.
  `TodoId` is declared beside the single-todo route as `VRefine<number, { minimum: 1; multipleOf: 1 }>` and rejects `0` and non-numeric ids with `400`.
- **Real filter URLs, not query state.**
  One optional route folder `pages/{filter}` covers `/`, `/active`, and `/completed`; its `load: "todos/{filter}"` points at the matching API route.
  This keeps SSR output and links shareable and avoids three almost-identical page routes.
  The API route only allows `DELETE` on `completed`, matching TodoMVC's "clear completed" action.
- **Cascading middleware for resource loading.**
  `api/todo/[id]/use.ts` exports `UseT = { todo: Todo }`, loads the todo once, throws `HTTPError([404, "Todo not found"])` when missing, and stores it on context.
  The method handlers read that typed value instead of repeating the lookup and `404` check.
  `Number(id)` in the middleware is a typing bridge: validation has already coerced the param at runtime, but middleware receives raw param types.
- **SQLite, no ORM.**
  `src/app/db.ts` opens `node:sqlite` lazily per `DATABASE_URL`, supports `file:` paths and `:memory:`, creates the parent directory and `todos` table on demand, sets `PRAGMA busy_timeout = 5000`, and uses prepared statements.
  `listTodos`, `getTodo`, `createTodo`, `updateTodo`, `deleteTodo`, `setAllCompleted`, and `clearCompleted` keep SQL in one place and preserve insertion order for stable SSR and tests.
- **Project config is deliberately small.**
  `ssr: true`, `validation: true`, and `typecheck: true` are on.
  `tanstack.query` is off because the app relies on the route loader and explicit server refresh; `ssg` is off because todos are mutable database data.
  Tests use `seed: false` and SSR page rendering.
- **One stylesheet for the TodoMVC shell.**
  `styles/todomvc.css` is imported from the root app component; components use standard TodoMVC classes, accessible labels, and `data-testid="todo-item"` hooks for the SSR tests.

### React frontend

`pages/{filter}/page.tsx` reads the typed list with `useLoaderData<"{filter}">()` and the validated filter with `useParams<"{filter}">()`.
`TodoApp` sends mutations through the generated fetch clients and calls React Router's `useRevalidator().revalidate()` in `finally`, so the loader re-runs and the page returns to server state.
`TodoHeader`, `TodoList`, `TodoItem`, and `TodoFooter` are presentational and callback-driven.
Editing keeps a `draft` and a `finishingRef` guard so Enter/Escape/blur cannot submit twice; an empty trimmed edit deletes the todo.
`components/Link.tsx` wraps React Router's `Link` and resolves typed route tuples through `pageRouteMap[key].path(...)`.
`app.tsx` wraps `Outlet` in `AppProvider`; `entry/server.ts` uses `renderToString`/`renderToStream`.

### Koa backend

`api/app.ts` uses `appFactory` and registers the error middleware with `app.use(defaultErrorHandler)`.
Handlers use Koa's context directly: assign `ctx.body`, set `ctx.status` (`201` on create, `204` for empty responses), and read the cascading middleware value from `ctx.state.todo`.
`api/errors.ts` wraps `await next()` in onion-style middleware and negotiates JSON vs text with `ctx.accepts("json")`.
`api/dev.ts` uses `app.callback()` as the Node request handler.
`api/env.d.ts` declares `DefaultState`, `DefaultContext`, and `UseSlots`.
`raw-body` and `formidable` are present for the Kosmo Koa engine's request body parsing.

## Tests

Vitest runs 12 tests per app:

- `api/todos/{filter}/index.test.ts`: backend harness through `_/test/api`, covering creation, blank-title rejection, listing, filtering, toggle-all, clear-completed, and the backend-scoped database path.
- `api/todo/[id]/index.test.ts`: fetch, edit, complete, delete, missing ids (`404`), and invalid ids (`400`) through the cascading middleware context.
- `pages/{filter}/index.test.ts`: SSR pages through `_/test/pages` and Cheerio, covering the frontend-scoped database path, unfiltered and filtered URLs, empty state, invalid filter error page, and the styled 404 page.

`.env.test:backend` and `.env.test:frontend` point at separate SQLite files (`data/test-backend.db` and `data/test-frontend.db`).
`vitest.config.ts` turns off file parallelism so backend test files do not race on the shared test database file.

## How KosmoJS fit

KosmoJS handled the cross-cutting contract: folder routes, typed route names, `TodoFilter`/`TodoTitle`/`TodoId` validation, generated fetch clients, the SSR loader, `UseT` context typing, error files, scoped env files, and the test harnesses.
No API URL or request schema is hand-written in app code.

The stack stayed native where it should: React Router keeps its `useRevalidator` revalidation model and its `Link` component, with a thin typed wrapper, while Koa keeps `ctx.body`/`ctx.status`/`ctx.state` and onion-style error middleware.
The sharp edge worth knowing is that route names are strings and params are positional - `"{filter}"`, `load: "todos/{filter}"`, and `GET(["active"])` all describe the same contract from different angles.
Types catch mistakes, but reading the route contract first is the fastest way to keep them aligned.

## Commands

```sh
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

## Official docs

- [KosmoJS documentation](https://kosmojs.dev)
- [Quick start](https://kosmojs.dev/start)
- [Project structure and multiple folders](https://kosmojs.dev/essentials/project-structure)
- [Directory-based routing](https://kosmojs.dev/routing/intro)
- [Route parameters](https://kosmojs.dev/routing/params)
- [Backend validation](https://kosmojs.dev/backend/validation/intro)
- [Frontend validation](https://kosmojs.dev/frontend/validation/intro)
- [Data loaders](https://kosmojs.dev/frontend/data-loaders)
- [Typed fetch clients](https://kosmojs.dev/fetch/intro)
- [Cascading middleware](https://kosmojs.dev/backend/cascading-middleware)
- [Error files](https://kosmojs.dev/frontend/validation/errors)
- [Backend testing](https://kosmojs.dev/backend/testing)
- [Frontend testing](https://kosmojs.dev/frontend/testing)
- [Framework support matrix](https://kosmojs.dev/essentials/frameworks)

## Authors

- Slee Woo
- DeepSeek V4.1 Flash 1214 (AI coding agent)

Licensed under the MIT License.
See [LICENSE](./LICENSE).
