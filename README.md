# Atlas Platform

> **DEMO:** Fictional shared setup for Atlas Commerce. No real company, customers or money.

The shared pieces that the other Atlas repositories build on. Node 22 or later, no dependencies.

```sh
npm test
```

| What | Where |
|---|---|
| Strict JSON requests and safe responses | `src/http.mjs` |
| Which service needs which, and on what port | `contracts/services.json`, checked by `src/catalog.mjs` |
| One test workflow for every service | `.github/workflows/node-qualification.yml` |
| Run a request once, however often it is sent | `src/idempotency.mjs` |

The other repositories: [atlas-storefront](https://github.com/Qortara-Demo/atlas-storefront), [atlas-commerce-api](https://github.com/Qortara-Demo/atlas-commerce-api), [atlas-payments](https://github.com/Qortara-Demo/atlas-payments) and [atlas-fulfillment](https://github.com/Qortara-Demo/atlas-fulfillment).

See the [architecture](ARCHITECTURE_INDEX.md) and [what governance still needs](docs/governance-preparation.md).
