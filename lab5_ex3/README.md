# Lab 5 Exercise 3: Scheduled Background Jobs with node-cron

This project implements scheduled background jobs using node-cron and MongoDB Aggregation Framework.

## Project Structure

```
lab5_ex3/
├── models/
│   ├── Category.js          # Category schema
│   └── Product.js           # Product schema with status field
├── jobs/
│   ├── dailyInventoryReport.js    # Daily inventory report job
│   └── autoArchiveJob.js          # Auto-archive out-of-stock products
├── server.js                # Main server entry point
├── seedData.js              # Script to populate test data
└── package.json             # Project dependencies
```

## Features

### 1. Daily Inventory Report (runs every minute for testing, midnight in production)
- Uses MongoDB Aggregation Framework
- Groups products by category
- Calculates: total products, total quantity, stock value (price × quantity)
- Outputs results as a formatted table

### 2. Auto-Archive Job (runs every minute for testing, hourly in production)
- Archives out-of-stock products (quantity = 0)
- Only archives if product hasn't been updated for 24 hours
- Logs the number of products archived per run
- Each job has independent error handling (one failure doesn't stop the other)

## Installation

```bash
npm install
```

## Setup

1. Make sure MongoDB is running locally (or set MONGODB_URI environment variable)
2. Seed the database with test data:
   ```bash
   npm run seed
   ```

3. Start the server:
   ```bash
   npm start
   ```

## Database

The project connects to `mongodb://localhost:27017/lab5_ex3` by default.

You can override this with the `MONGODB_URI` environment variable:
```bash
MONGODB_URI=mongodb://your-server:27017/lab5_ex3 npm start
```

## Product Schema

- `name`: String (required)
- `categoryId`: ObjectId reference to Category
- `price`: Number (required)
- `quantity`: Number (required)
- `status`: String ('active' | 'archived', default: 'active')
- `createdAt`: Date (auto)
- `updatedAt`: Date (auto - updates on every save)

## Testing

The cron schedules are set to run every minute for testing. To test the auto-archive feature:

1. Run the seed script: `npm run seed`
2. Start the server: `npm start`
3. Watch the console output - you'll see both jobs running
4. The auto-archive job will archive 'Tea', 'Banana', and 'Rice' after 2 minutes (they were created 2 hours ago with quantity 0)

## Production Configuration

For production, change the cron schedules:
- Daily inventory: `'0 0 * * *'` (midnight)
- Auto-archive: `'0 * * * *'` (top of every hour)
