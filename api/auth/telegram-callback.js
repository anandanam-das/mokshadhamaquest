const jwt = require('jsonwebtoken');

const { verifyLaunch } = require('../_lib/mini-app');

const COOKIE_NAME = 'moksha_session';

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store, must-revalidate');
  const { SESSION_SECRET } = process.env;
  if (req.method === 'POST') {
    if (!SESSION_SECRET || !process.env.TELEGRAM_BOT_TOKEN) return res.status(500).end();
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return res.status(415).end();
    if (typeof req.body?.browserTicket === 'string') {
      try {
        const ticket = jwt.verify(req.body.browserTicket, SESSION_SECRET, {
          algorithms: ['HS256'], audience: 'quest-browser', maxAge: '2m',
        });
        if (!ticket.sub || typeof ticket.first_name !== 'string') return res.status(401).end();
        setSession(res, { ...ticket, id: ticket.sub }, SESSION_SECRET);
        return res.status(204).end();
      } catch {
        return res.status(401).end();
      }
    }
    const user = verifyLaunch(req.body?.initData, process.env.TELEGRAM_BOT_TOKEN);
    if (!user) return res.status(401).end();
    if (req.body.openInBrowser === true) {
      const browserTicket = jwt.sign(
        { first_name: user.first_name, username: user.username },
        SESSION_SECRET,
        { subject: String(user.id), audience: 'quest-browser', expiresIn: '2m' }
      );
      return res.status(200).json({ browserTicket });
    }
    setSession(res, user, SESSION_SECRET);
    return res.status(204).end();
  }
  const { token } = req.query;

  if (!token || !SESSION_SECRET) {
    res.writeHead(302, { Location: '/quest/login.html?error=missing_token' });
    return res.end();
  }

  let payload;
  try {
    payload = jwt.verify(token, SESSION_SECRET, { algorithms: ['HS256'] });
    if (!payload.id || typeof payload.first_name !== 'string' || typeof payload.exp !== 'number' || payload.blocks) {
      throw new Error('Invalid Telegram login token');
    }
  } catch (error) {
    res.writeHead(302, { Location: '/quest/login.html?error=expired' });
    return res.end();
  }

  setSession(res, payload, SESSION_SECRET);
  res.writeHead(302, { Location: `/quest/checking.html?telegramId=${encodeURIComponent(payload.id)}` });
  res.end();
};

function setSession(res, payload, SESSION_SECRET) {
  const sessionToken = jwt.sign(
    { id: payload.id, first_name: payload.first_name, username: payload.username },
    SESSION_SECRET
  );

  // Browsers cap cookie lifetime at ~400 days regardless of what we send;
  // this is the practical maximum, not a deliberate expiry on our side.
  const maxAgeSeconds = 400 * 24 * 60 * 60;
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${sessionToken}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAgeSeconds}`
  );
}
