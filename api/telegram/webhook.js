const jwt = require('jsonwebtoken');
const { sendMessage } = require('../_lib/telegram');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }

  const { TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, SESSION_SECRET, SITE_URL } = process.env;
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_WEBHOOK_SECRET || !SESSION_SECRET || !SITE_URL) {
    return res.status(500).json({ error: 'server_misconfigured' });
  }

  if (req.headers['x-telegram-bot-api-secret-token'] !== TELEGRAM_WEBHOOK_SECRET) {
    return res.status(401).end();
  }

  const message = req.body && req.body.message;
  const text = message && message.text;

  if (message?.chat?.type === 'private' && typeof text === 'string' && text.startsWith('/start')) {
    const { id, first_name, username } = message.from;
    const token = jwt.sign({ id, first_name, username }, SESSION_SECRET, { expiresIn: '10m' });
    const loginUrl = `${SITE_URL}/api/auth/telegram-callback?token=${encodeURIComponent(token)}`;

    const appUrl = new URL('/quest/checking.html?from=telegram', SITE_URL).href;
    await sendMessage(TELEGRAM_BOT_TOKEN, message.chat.id, 'Откройте MOKSHA EDUCATION в Telegram или перейдите на сайт.', {
      inline_keyboard: [
        [{ text: 'Открыть обитель в Telegram', web_app: { url: appUrl } }],
        [{ text: 'Открыть сайт', url: loginUrl }],
      ],
    });
  }

  res.status(200).end();
};
