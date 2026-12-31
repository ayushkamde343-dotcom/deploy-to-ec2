const express = require('express');
const cors = require('cors');
const os = require('os');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const START_TIME = Date.now();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Health check endpoint for Docker container & Load Balancer
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor((Date.now() - START_TIME) / 1000)
  });
});

// System metrics and container info endpoint
app.get('/api/status', (req, res) => {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;

  res.status(200).json({
    app: 'Cloud Pulse Metrics Service',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'production',
    hostname: os.hostname(),
    platform: `${os.type()} ${os.release()} (${os.arch()})`,
    cpus: os.cpus().length,
    cpuModel: os.cpus()[0]?.model || 'Standard CPU',
    memory: {
      totalMB: Math.round(totalMem / (1024 * 1024)),
      usedMB: Math.round(usedMem / (1024 * 1024)),
      freeMB: Math.round(freeMem / (1024 * 1024)),
      usagePercentage: Math.round((usedMem / totalMem) * 100)
    },
    uptime: Math.floor(os.uptime()),
    processUptime: Math.floor(process.uptime()),
    serverTime: new Date().toISOString()
  });
});

// Interactive API echo endpoint
app.post('/api/echo', (req, res) => {
  const { message, key } = req.body;
  res.status(200).json({
    receivedAt: new Date().toISOString(),
    echoMessage: message || 'No message provided',
    customKey: key || 'default-key',
    processedByHost: os.hostname()
  });
});

// Catch-all route to serve SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Cloud Pulse application running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'production'}`);
  console.log(`Hostname: ${os.hostname()}`);
});
