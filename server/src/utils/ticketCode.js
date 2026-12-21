const crypto = require('crypto');

/**
 * Unique printable ticket code, e.g. TF-A1B2C3D4.
 * @returns {string}
 */
function generateTicketCode() {
  return `TF-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

module.exports = {
  generateTicketCode,
};
