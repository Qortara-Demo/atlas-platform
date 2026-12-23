# Platform architecture

`src/http.mjs` owns request and response rules: only `application/json` is accepted, bodies over 16 KB are refused, and every response carries `no-store` and `nosniff`.

Nothing here runs as a service. Other Atlas repositories copy or call a tagged version; they never follow `main`.

`contracts/services.json` is the one list of Atlas services, their local ports and what each one needs. A need is `live` when the code calls it today and `planned` when it doesn't yet. `src/catalog.mjs` refuses repeated names or ports, unknown services and services that wait on each other.
