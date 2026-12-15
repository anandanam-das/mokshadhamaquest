const { createHmac, timingSafeEqual } = require('node:crypto');

// https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
function verifyLaunch(raw, botToken) {
  if (!botToken || typeof raw !== 'string' || raw.length > 16384) return null;
  const fields = new URLSearchParams(raw);
  const keys = [...fields.keys()];
  if (new Set(keys).size !== keys.length) return null;
  const hash = fields.get('hash');
  if (!/^[a-f0-9]{64}$/.test(hash)) return null;
  fields.delete('hash');
  fields.sort();
  const data = [...fields].map(([key, value]) => key + '=' + value).join('\n');
  const key = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expected = createHmac('sha256', key).update(data).digest();
  if (!timingSafeEqual(expected, Buffer.from(hash, 'hex'))) return null;
  const age = Math.floor(Date.now() / 1000) - Number(fields.get('auth_date'));
  if (!Number.isInteger(age) || age < -60 || age > 600) return null;
  try {
    const user = JSON.parse(fields.get('user'));
    if (!Number.isSafeInteger(user?.id) || user.id <= 0 || typeof user.first_name !== 'string') return null;
    return user;
  } catch {
    return null;
  }
}

module.exports = { verifyLaunch };
