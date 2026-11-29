# Repository Guidelines

## Project Structure

- `server.js` starts the Express app, serves `public/`, mounts the routers under `/api`, and serves printable invoices.
- `routes/` handles HTTP requests for products, orders, Khata customers, and reports. Put reusable business rules in `lib/`, which contains inventory, pricing, tax, invoices, ledger, and persistence code.
- `public/` contains the browser UI in `index.html`, `css/style.css`, and `js/app.js`. `config.js` holds shop settings, GST rates, and coupons. `data/db.json` is both the checked-in starting data and the file the running app updates.

## Local Development

- `npm install` installs Express and its dependencies.
- `npm start` runs `node server.js`. Open `http://localhost:3000` or use the port set by `PORT`.
- `npm test` is a placeholder that exits with an error. There is no build step, configured test framework, or coverage threshold.

## Coding Style

Use two-space indentation, single quotes, and semicolons in JavaScript. Follow the existing CommonJS style (`require`, `exports`, and `module.exports`) and use camelCase for functions and variables. Match nearby code when making changes. The repository has no configured formatter or linter.

## Verification

Exercise the affected workflow through the browser or API and inspect the resulting state. For order changes, check the response, saved order, stock, and any Khata balance updates. For pricing changes, compare checkout totals, the printable invoice, and the GST reconciliation report. Use disposable data for write-path checks and review your diff for unintended changes to `data/db.json`.

## Commits and Pull Requests

Use short, descriptive commit subjects. Existing subjects are lowercase and feature-focused, such as `express routes for products and orders`. In the pull request, describe the behavior change, note what you verified, and link the issue when one exists. Include screenshots for visible UI or invoice changes and call out changes to stored fields or totals.
