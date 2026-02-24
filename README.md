## Amazon Seller Board MVP

This is a minimal dashboard for Amazon sellers where you can upload CSV reports and see daily revenue, profit, fees, units sold, and returns.

### Stack

- **Next.js** (App Router, TypeScript)
- **Tailwind CSS** for styling
- **Prisma + SQLite** for persistence

### Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Generate Prisma client and create the SQLite DB**

   ```bash
   npx prisma migrate dev --name init
   ```

3. **Run the dev server**

   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000` in your browser.

### Usage

- Go to `/upload` and upload a CSV file with columns:
  - `date` (e.g. `2026-02-24`)
  - `asin`
  - `sku`
  - `units`
  - `item_price`
  - `shipping`
  - `tax`
  - `fees`
  - `returns`

The API will:

- Parse the CSV
- Insert basic order rows
- Aggregate by date into `DailySummary` records used by the dashboard

Then:

- Visit `/` to see:
  - Latest day KPIs (revenue, profit, margin, units)
  - A table of the last 30 days of daily metrics

### Notes

- Authentication is not implemented yet; the MVP uses a demo user internally.
- Only a simple “orders-like” CSV format is supported right now.
  We can later extend this to support real Amazon report formats (settlements, fees, returns, etc.).
