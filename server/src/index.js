const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const createApp = require('./app');
const connectDb = require('./config/db');
const { initAuth } = require('./auth');
const seedAdmin = require('./seed/admin');
const seedDemoData = require('./seed/demoData');
const { syncSeatOccupancyFromBookings } = require('./utils/seatOccupancy');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDb();
    const auth = await initAuth();
    await seedAdmin();
    await seedDemoData();
    await syncSeatOccupancyFromBookings();
    const app = await createApp(auth);

    app.listen(PORT, () => {
      console.log(`API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
