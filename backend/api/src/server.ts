import { createApp } from './app.js';

const port = Number(process.env.PORT) || 3000;
createApp();
console.log(`se104-api scaffold — port ${port}`);
