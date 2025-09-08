const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');
const { loggingMiddleware, Logger } = require('./logger');
const shorturlsRouter = require('./routes/shorturls');

const app = express();
app.use(helmet());
app.use(bodyParser.json());
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(loggingMiddleware);

const DATA_FILE = path.join(__dirname, 'storage.json');
function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify({ urls: {} }, null, 2));
    }
    return JSON.parse(fs.readFileSync(DATA_FILE));
  } catch (e) {
    return { urls: {} };
  }
}
function saveData(d) { fs.writeFileSync(DATA_FILE, JSON.stringify(d, null, 2)); }

app.get('/:shortcode', (req, res) => {
  const code = req.params.shortcode;
  const data = loadData();
  const item = data.urls[code];
  if (!item) {
    req.logger.warn(`Redirect attempt for missing code ${code}`);
    return res.status(404).send('Shortcode not found');
  }

  const now = new Date();
  if (new Date(item.expiresAt) < now) {
    req.logger.info(`Redirect attempt for expired code ${code}`);
    return res.status(410).send('Link expired');
  }

  const click = {
    ts: new Date().toISOString(),
    referrer: req.get('referer') || null,
    ip: req.ip || req.connection.remoteAddress || null,
    geo: { country: req.get('x-country') || 'Unknown' }
  };
  item.clicks.push(click);
  data.urls[code] = item;
  saveData(data);

  req.logger.info(`Redirecting ${code} -> ${item.originalUrl}`);
  return res.redirect(item.originalUrl);
});

app.use('/', shorturlsRouter);
app.get('/health', (req, res) => res.json({ ok: true }));

const PORT = 4000;
app.listen(PORT, () => {
  Logger.info(`Server started on port ${PORT}`);
});