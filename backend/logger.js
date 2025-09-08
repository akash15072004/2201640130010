// logger.js
const fs = require('fs');
const path = require('path');
const mkdirp = require('fs-extra').ensureDirSync;

const logDir = path.join(__dirname, 'logs');
mkdirp(logDir);
const logFile = path.join(logDir, 'app.log');

function formatLog(entry) {
  return `[${new Date().toISOString()}] ${entry}\n`;
}

const Logger = {
  info: (msg) => fs.appendFileSync(logFile, formatLog(`INFO: ${msg}`)),
  warn: (msg) => fs.appendFileSync(logFile, formatLog(`WARN: ${msg}`)),
  error: (msg) => fs.appendFileSync(logFile, formatLog(`ERROR: ${msg}`))
};

function loggingMiddleware(req, res, next) {
  try {
    const entry = `${req.ip} ${req.method} ${req.originalUrl}`;
    Logger.info(entry);
    req.logger = Logger;
  } catch (e) {}
  next();
}

module.exports = { Logger, loggingMiddleware };