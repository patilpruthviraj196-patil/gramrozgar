require('dotenv').config();

const app = require('./src/app');
const { connectDB } = require('./src/config/db');

const PORT = Number(process.env.PORT || 5000);

// Connect DB
connectDB();

const startServer = (port) => {
  const server = app.listen(port, () => {
    console.log(`\n🌾 GramRozgar Server running on port ${port}`);
    console.log(
      `📍 Environment: ${process.env.NODE_ENV || 'development'}`
    );
    console.log(`🚀 API: http://localhost:${port}/api\n`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      const nextPort = port + 1;

      console.warn(
        `Port ${port} is busy. Trying ${nextPort} instead...`
      );

      server.close(() => startServer(nextPort));
    } else {
      console.error('Server startup failed:', error);
      process.exit(1);
    }
  });
};

startServer(PORT);