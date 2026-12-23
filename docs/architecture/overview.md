# Platform architecture

`src/http.mjs` owns request and response rules: only `application/json` is accepted, bodies over 16 KB are refused, and every response carries `no-store` and `nosniff`.

Nothing here runs as a service. Other Atlas repositories copy or call a tagged version; they never follow `main`.
