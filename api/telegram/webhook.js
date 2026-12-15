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
    const appUrl = new URL('/quest/checking.html?from=telegram', SITE_URL);
    if (appUrl.hostname === 'moksha-education.com') appUrl.hostname = 'www.moksha-education.com';
    await sendMessage(TELEGRAM_BOT_TOKEN, message.chat.id, 'Нажмите кнопку ниже, чтобы войти в MOKSHA EDUCATION.', {
      inline_keyboard: [[{ text: 'Открыть сайт', web_app: { url: appUrl.href } }]],
    });
  }

  res.status(200).end();
};
