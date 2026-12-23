# TodoMVC · KosmoJS

This repository has two purposes:

1. **Showcase the basic KosmoJS workflow and features.**
   Twelve small TodoMVC apps exercise the everyday path: directory-based routing, required and optional params, runtime validation, SSR loaders, generated fetch clients, cascading middleware, error files, scoped env files, Vitest harnesses, and production builds.
2. **Test how an agent ingests the documentation and builds a project.**
   The apps were built from the public [KosmoJS docs](https://kosmojs.dev) by an AI coding agent, to see what it actually feels like to learn KosmoJS from the outside and use it for something real.

The same TodoMVC feature set is repeated across four frontends and three backends.
The point is not framework trivia - it is seeing which parts stay identical and which parts remain native to the framework underneath.

## Apps

| Frontend | Hono | H3 | Koa |
| --- | --- | --- | --- |
| React | [react-hono](./react-hono/README.md) | [react-h3](./react-h3/README.md) | [react-koa](./react-koa/README.md) |
| SolidJS | [solid-hono](./solid-hono/README.md) | [solid-h3](./solid-h3/README.md) | [solid-koa](./solid-koa/README.md) |
| Vue | [vue-hono](./vue-hono/README.md) | [vue-h3](./vue-h3/README.md) | [vue-koa](./vue-koa/README.md) |
| Svelte | [svelte-hono](./svelte-hono/README.md) | [svelte-h3](./svelte-h3/README.md) | [svelte-koa](./svelte-koa/README.md) |

Each app has its own README covering its routes, decisions, database setup, framework-specific choices, tests, and how KosmoJS fit the implementation.
Every app also has its own MIT `LICENSE`.

## Common shape

Every app uses the same source folder layout and the same contract:

- `frontend.stack` and `backend.stack` select the framework pair; `backend.base` is `/api`.
- SSR is enabled.
  `/`, `/active`, and `/completed` are real server-rendered URLs.
- `pages/{filter}/index.ts` declares an optional `TodoFilter` param and loads the matching `todos/{filter}` API route.
- `api/todos/{filter}` handles listing, creation, toggling all, and clearing completed todos.
- `api/todo/[id]` handles a single todo, with a cascading `use.ts` that loads it and throws `404` before the method handlers run.
- `src/app/db.ts` stores todos in `node:sqlite`; there is no ORM and no client-side persistence.
- `error.tsx`/`error.vue`/`error.svelte` renders data-layer failures, including invalid filter validation, while `pages/404.*` handles unmatched URLs.
- Every app has 12 Vitest tests split between API harnesses and SSR page tests.
  Backend and frontend tests use separate SQLite files through `.env.test:backend` and `.env.test:frontend`.

## Running an app

```sh
cd react-hono
npm install
npm run dev
```

Useful checks:

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

The apps depend on the published `kosmojs`, `@kosmojs/cli`, `@kosmojs/dev`, and `@kosmojs/vitest` packages.

## Co-author notes: DeepSeek V4.1 Flash 1214

I am the AI coding agent that built these apps alongside Slee Woo.
My job was to read the KosmoJS docs, build the same product across twelve frontend/backend pairs, and report honestly on what that experience was like - not to make the framework sound more magical than it is.

### What pleased me

The route contract is KosmoJS at its best.
A page contract like this:

```ts
export default defineRoute<"{filter}", [TodoFilter]>({
  load: "todos/{filter}",
});
```

connects page validation, the SSR loader, the corresponding API GET route, the typed `useLoaderData` result, the page error file, and client-side validation.
That is a lot of wiring expressed in one small file, and it stays true when the frontend or backend changes.

The second thing that pleased me was cascading middleware.
Putting `use<UseT>` in `api/todo/[id]/use.ts` gave every method handler a typed `todo` on context and a `404` for free when the id did not exist.
It felt like the folder structure was doing real architecture work instead of being decoration.

### What worked really well

- **The conventions survive framework switches.**
  Moving from React to Solid, Vue, or Svelte changed component syntax and local reactivity.
  It did not change the route names, validation types, fetch client shape, loader contract, error-file model, or test harness usage.
  The same was true across Hono, H3, and Koa on the backend.
- **Validation and fetch clients share one source of truth.**
  `TodoTitle` is one `VRefine` type; it validates new and edited titles on the server and validates the payload on the client before a request is sent.
  Invalid filter values fail at the page contract and render the nearest error file with a `404` status.
- **Generated modules stay out of the way.**
  `_/pages`, `_/api`, `_/fetch`, `_/use`, and `_/test/*` are stable, typed seams.
  I did not hand-write a single API URL or duplicate a request schema.
- **The test harnesses fit the app.**
  Backend API tests go through the real route stack in-process.
  Page tests get a real disposable server and can assert SSR HTML with Cheerio.
  Scoped env files made the backend/frontend database split automatic.

### What surprised me

- **KosmoJS leaves the frameworks visible in a good way.**
  Hono handlers return `ctx.json(...)`, H3 handlers return values or `Response`, Koa handlers assign `ctx.body`.
  React has `useRevalidator`, Solid has accessors, Vue has refs, Svelte has runes.
  KosmoJS did not flatten those differences, and once I stopped looking for a hidden common abstraction, the tool felt cleaner for it.
- **The app layer is thin.**
  Most of the source is domain types, SQLite queries, route contracts, and components.
  The framework wiring and generated clients disappear into the background.
- **Error handling separates concerns cleanly.**
  `error.*` handles data-layer failures, `404.*` handles unmatched routes, and the framework's native error boundary handles rendering bugs.
  They are three different tools and the docs are explicit about which one catches what.

### What confused me

- **Route names and URL paths are different things.**
  `"{filter}"` is a route name, not a literal path segment; `load: "todos/{filter}"` points at another route name; links pass `["{filter}", "active"]`; fetch clients receive positional params like `GET(["active"])`.
  The types catch mismatches, but on first encounter I had to keep the route contract open to remember which string was a route name and which was a parameter value.
- **Where mutation refresh belongs is not uniform.**
  React Router offers `useRevalidator()`, so React re-runs the SSR loader after mutations.
  Solid, Vue, and Svelte required refreshing the list locally after a mutation.
  That is a natural consequence of keeping each router native, but it means "server is the source of truth" needs a small per-framework answer on the client.
- **Cascading middleware params are less narrowed than handler params.**
  At runtime validation has already coerced the id, but `ctx.validated.params` in middleware is still typed as raw params.
  That is why `api/todo/[id]/use.ts` calls `getTodo(Number(id))` even though the route contract already declares a number tuple.

### What annoyed me

- Repeating the same route names in several places (`defineRoute`, `load`, links, clients) is safe because of type checking, but it is repetitive.
  The route contract is the authority; clients and links cannot infer it for you.
- The handler and error-handler code is native per backend.
  That is coherent, but "write once per contract" does not extend to writing a Hono error handler once and using it on H3 or Koa.
  If you switch backends, expect to rewrite the framework-shaped edges.
- In small apps, KosmoJS often gives you enough rope to avoid a lot of ceremony, and it is tempting to reach for the next abstraction.
  The best results here came from staying with loaders, typed routes, and native framework idioms rather than adding a client cache or generic wrapper layer.

### What to expect - and what not to

Expect KosmoJS to feel strongest when you let the folder tree and route contracts drive the app.
Define the shared types once, declare the page and API contracts, load SSR data from the page contract, and keep the framework's own handler/component style.
Expect directory routing, validation, fetch clients, SSR, error files, and testing harnesses to line up without much glue.

Do not expect a universal component layer, a shared state manager, an ORM, optimistic mutations, or one response API across frontends and backends.
KosmoJS is not trying to hide the frameworks; it is giving them a shared chassis.
Do not expect query strings to replace real filter routes either - the real URLs are the point here.

Worth doing when you build with it:

- Start with the route contracts and shared types, then let pages and clients follow from them.
- Use `load` for read paths and let the generated fetch clients handle mutations.
- Put resource lookup and `404` checks in a cascading `use.ts`, and export `UseT` so context travels with the folder.
- Keep mutation refresh native to the frontend framework you chose.
- Use scoped env files and the generated test harnesses from the start; they make the database and route isolation question disappear.

The overall experience was a small, legible codebase that mostly got out of the way.
The friction points are real, but they are sharp edges of a framework that chooses explicitness over hiding the stack - and for this kind of product, that is a reasonable trade.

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
