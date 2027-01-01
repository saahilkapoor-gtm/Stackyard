# Stackyard

**[Try the live demo](https://saahilkapoor-gtm.github.io/demos/stackyard/)** (no login, data saved in your browser; asking the AI sends a summary to a model)

A prototype that shows a startup which AI tools earn their price. The idea: see how much everyone uses each AI product, score each one out of 100 every day, and buy what is missing from a terminal instead of a sales call.

![Stackyard dashboard](docs/screenshots/home.png)

> Where it stands today: it does not track anyone's computer. Usage comes from a CSV you import or from labeled sample data. Scores and recommendations follow fixed rules. You can ask the agent questions, which an AI model answers from those computed numbers. Purchases are simulated, and the catalog's companies and products are made up.

| Team and tool map | Catalog |
| --- | --- |
| ![Map](docs/screenshots/brain.png) | ![Catalog](docs/screenshots/marketplace.png) |

## Run it

The current app is in [`app/`](app). See [its README](app/README.md) for the score formula, CSV format and the optional desktop window.

```bash
cd app
npm install
npm run dev
```

## Earlier version

The first full-stack prototype (React, Express, pnpm workspaces) is still in `artifacts/` and `lib/`.

## License

[MIT](LICENSE)
