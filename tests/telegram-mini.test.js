const test = require('node:test');
const assert = require('node:assert/strict');
const { createHmac } = require('node:crypto');
const { verifyLaunch } = require('../api/_lib/mini-app');
const callback = require('../api/auth/telegram-callback');
const webhook = require('../api/telegram/webhook');
const jwt = require('jsonwebtoken');

function launch(date = Math.floor(Date.now()/1000)) {
  const user = JSON.stringify({ id: 123, first_name: 'Тест + 1' });
  const key = createHmac('sha256', 'WebAppData').update('bot').digest();
  const hash = createHmac('sha256', key).update('auth_date='+date+'\nquery_id=a\nsignature=s\nuser='+user).digest('hex');
  return new URLSearchParams({ user, query_id:'a', auth_date:date, signature:'s', hash }).toString();
}

test('only fresh signed launches are accepted', () => {
  const raw = launch();
  assert.equal(verifyLaunch(raw,'bot').id,123);
  for (const bad of [raw.replace('123','124'), raw+'&user=other', launch(10), '', null]) {
    assert.equal(verifyLaunch(bad,'bot'),null);
  }
});

function response() {
  return {
    setHeader(k,v) { this[k] = v; },
    status(code) { this.code = code; return this; },
    writeHead(code) { this.code = code; },
    end() {},
  };
}

test('both private bot buttons establish the same account', async t => {
  const old = process.env;
  process.env = { ...old, TELEGRAM_BOT_TOKEN:'bot', TELEGRAM_WEBHOOK_SECRET:'hook',
    SESSION_SECRET:'test-key', SITE_URL:'https://example.org' };
  t.after(() => { process.env = old; });
  let buttons;
  t.mock.method(global,'fetch',async (_,options) => {
    buttons = JSON.parse(options.body).reply_markup.inline_keyboard;
    return { ok:true, json:async () => ({ok:true}) };
  });
  await webhook({ method:'POST',headers:{'x-telegram-bot-api-secret-token':'hook'},
    body:{message:{chat:{type:'private',id:123},from:{id:123,first_name:'Test'},text:'/start auth'}}},response());
  assert.equal(buttons[0][0].web_app.url,'https://example.org/quest/checking.html?from=telegram');
  const browser = response(), mini = response();
  callback({method:'GET',query:{token:new URL(buttons[1][0].url).searchParams.get('token')}},browser);
  callback({method:'POST',headers:{'content-type':'application/json'},body:{initData:launch()}},mini);
  assert.equal(browser.code,302);
  assert.equal(mini.code,204);
  for (const res of [browser,mini]) {
    assert.equal(jwt.verify(res['Set-Cookie'].split(';')[0].split('=')[1],'test-key').id,123);
  }
});
