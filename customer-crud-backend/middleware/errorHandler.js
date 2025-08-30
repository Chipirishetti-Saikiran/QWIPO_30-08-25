import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOG_PATH = path.join(__dirname, '..', 'logs', 'errors.log');

export function errorHandler(err, req, res, next) {
  const entry = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${err.message}\n`;
  fs.appendFile(LOG_PATH, entry, ()=>{});
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
}
