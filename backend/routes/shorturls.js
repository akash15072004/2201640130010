const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { generateShortcode, isValidShortcode } = require('../utils');
const validUrl = require('valid-url');

const DATA_FILE = path.join(__dirname, '..', 'storage.json');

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

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

router.post('/shorturls', (req, res) => {
  const logger = req.logger;
  const { url, validity, shortcode } = req.body || {};

  if (!url || typeof url !== 'string' || !validUrl.isWebUri(url)) {
    logger.warn(`Bad request for creating shorturl: invalid url: ${url}`);
    return res.status(400).json({ error: 'Invalid or missing `url`. Provide a valid URL.' });
  }

  let minutes = 30;
  if (validity !== undefined) {
    const num = parseInt(validity, 10);
    if (Number.isNaN(num) || num <= 0) {
      logger.warn(`Bad request: invalid validity: ${validity}`);
      return res.status(400).json({ error: '`validity` must be a positive integer (minutes).' });
    }
    minutes = num;
  }

  const data = loadData();
  let finalCode = null;
  if (shortcode) {
    if (!isValidShortcode(shortcode)) {
      logger.warn(`Bad request: invalid shortcode format: ${shortcode}`);
      return res.status(400).json({ error: 'Invalid shortcode format. Alphanumeric, 3-30 chars.' });
    }
    if (data.urls[shortcode]) {
      logger.warn(`Shortcode collision for requested ${shortcode}`);
      return res.status(409).json({ error: 'Shortcode already taken.' });
    }
    finalCode = shortcode;
  } else {
    let tries = 0;
    do {
      finalCode = generateShortcode();
      tries += 1;
      if (tries > 5) break;
    } while (data.urls[finalCode]);
    if (data.urls[finalCode]) finalCode = finalCode + Date.now().toString(36).slice(-4);
  }

  const now = new Date();
  const expiry = new Date(now.getTime() + minutes * 60000);

  data.urls[finalCode] = {
    originalUrl: url,
    shortcode: finalCode,
    createdAt: now.toISOString(),
    expiresAt: expiry.toISOString(),
    clicks: []
  };

  saveData(data);
  logger.info(`Created shorturl ${finalCode} -> ${url} (valid ${minutes}m)`);

  const host = req.get('host');
  const proto = req.protocol;
  const shortLink = `${proto}://${host}/${finalCode}`;
  return res.status(201).json({ shortLink, expiry: expiry.toISOString() });
});

router.get('/shorturls/:shortcode', (req, res) => {
  const logger = req.logger;
  const sc = req.params.shortcode;
  const data = loadData();
  const item = data.urls[sc];
  if (!item) {
    logger.warn(`Stats requested for non-existent shortcode: ${sc}`);
    return res.status(404).json({ error: 'Shortcode not found.' });
  }
  return res.json({
    shortcode: sc,
    originalUrl: item.originalUrl,
    createdAt: item.createdAt,
    expiresAt: item.expiresAt,
    totalClicks: item.clicks.length,
    clicks: item.clicks
  });
});

module.exports = router;