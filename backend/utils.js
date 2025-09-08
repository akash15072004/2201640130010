const { nanoid } = require('nanoid');
const VALID_SHORTCODE = /^[A-Za-z0-9_-]{3,30}$/;

function generateShortcode() {
  return nanoid(7);
}

function isValidShortcode(s) {
  return VALID_SHORTCODE.test(s);
}

module.exports = { generateShortcode, isValidShortcode };