require('dotenv').config();
const connectDB = require('./config/db');
const app = require('./app');

// Register EventEmitter listeners once at server startup
require('./listeners/reminderListener');

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error('[FATAL] JWT_SECRET is not set in environment variables.');
  process.exit(1);
}

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[SERVER] MediSlot backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[FATAL] Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
