# Stackyard

**[Try the live demo](https://saahilkapoorr.github.io/demos/stackyard/)** (no login, made-up data, saved only in your browser)

A prototype of a B2B software marketplace fused with a company knowledge graph. A team can find tools, see what it already uses, and understand how it all connects.

![Stackyard home](docs/screenshots/home.png)

> This is a front-end focused prototype. It runs on seeded demo data for a fictional company, Ardent Robotics. Integrations are simulated and Scout's replies are scripted (no AI model is called).

## Features

- **Marketplace**: browse software products and product detail pages
- **My Stack**: the tools the company already uses, with access requests
- **Brain**: interactive graph of tools, teams and people
- **Learn**: learning modules with team-based recommendations
- **Demos** and **Starter Stacks**: product demos and tool bundles
- **Scout**: chat-style assistant for tool questions

| Brain | Marketplace |
| --- | --- |
| ![Brain graph](docs/screenshots/brain.png) | ![Marketplace](docs/screenshots/marketplace.png) |

## Run it locally

You need Node.js 22 or newer and [pnpm](https://pnpm.io/installation). The scripts expect a Unix shell (macOS, Linux, or WSL on Windows). Tested on Linux.

```bash
git clone https://github.com/saahilkapoorr/Stackyard.git
cd Stackyard
pnpm install
pnpm dev
```

Then open http://localhost:5173. The API runs on port 8080 and the web app forwards `/api` to it. No API keys or database are needed.

To use another API port: `PORT=8791 pnpm --filter @workspace/api-server dev`, then `API_URL=http://localhost:8791 pnpm --filter @workspace/stackyard dev`.

## Tech

TypeScript, React, Vite, Tailwind CSS, Framer Motion, Express 5, pnpm workspaces. Originally built on Replit.

## Project layout

- `artifacts/stackyard`: React web app
- `artifacts/api-server`: Express API serving the demo data
- `lib/`: API spec, generated client and validation, database setup (no tables yet)

## License

[MIT](LICENSE)
