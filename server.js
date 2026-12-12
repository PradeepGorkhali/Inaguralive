process.env.INTEGRATED_MODE = process.env.INTEGRATED_MODE || 'true';
process.env.PORT = process.env.PORT || '3000';
await import('./backend/server.js');
