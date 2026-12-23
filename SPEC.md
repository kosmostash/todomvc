# TodoMVC App Brief

## Build requirements

- Follow the TodoMVC spec.
- Store all todo data on the server with `node:sqlite`.
- Use SSR with real URLs.
- Render all tasks on the index page, filtered by the optional `{filter}` route parameter.
- Filtered views must be real routes, not client-only query state.
- Split the UI into components.
- Keep the server as the source of truth; no client-only persistence.
- Tests must use separate database files per side through scoped env files.

## Done when

- The TodoMVC app runs with SSR.
- The index page supports unfiltered and `{filter}` views at real URLs.
- Todos persist through `node:sqlite`.
- Tests run against separate backend and frontend databases.
