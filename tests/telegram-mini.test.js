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
    json(data) { this.data = data; },
    setHeader(k,v) { this[k] = v; },
    status(code) { this.code = code; return this; },
    writeHead(code) { this.code = code; },
    end() {},
  };
}

test('private bot offers only one Mini App button and signed launch establishes a session', async t => {
  const old = process.env;
  process.env = { ...old, TELEGRAM_BOT_TOKEN:'bot', TELEGRAM_WEBHOOK_SECRET:'hook',
    SESSION_SECRET:'test-key', SITE_URL:'https://moksha-education.com' };
  t.after(() => { process.env = old; });
  let buttons;
  t.mock.method(global,'fetch',async (_,options) => {
    buttons = JSON.parse(options.body).reply_markup.inline_keyboard;
    return { ok:true, json:async () => ({ok:true}) };
  });
  await webhook({ method:'POST',headers:{'x-telegram-bot-api-secret-token':'hook'},
    body:{message:{chat:{type:'private',id:123},from:{id:123,first_name:'Test'},text:'/start auth'}}},response());
  assert.deepEqual(buttons, [[{text:'Открыть сайт', web_app:{url:'https://www.moksha-education.com/quest/checking.html?from=telegram'}}]]);
  const mini = response();
  callback({method:'POST',headers:{'content-type':'application/json'},body:{initData:launch()}},mini);
  assert.equal(mini.code,204);
  assert.equal(jwt.verify(mini['Set-Cookie'].split(';')[0].split('=')[1],'test-key').id,123);
});

test('desktop hands a short-lived verified identity to the browser', t => {
  const old = process.env;
  process.env = {...old, TELEGRAM_BOT_TOKEN:'bot', SESSION_SECRET:'test-key'};
  t.after(() => { process.env = old; });
  const post = body => {
    const res = response();
    callback({method:'POST',headers:{'content-type':'application/json'},body},res);
    return res;
  };
  assert.equal(post({initData:'invalid',openInBrowser:true}).code,401);
  const desktop = post({initData:launch(),openInBrowser:true});
  assert.equal(desktop.code,200);
  assert.equal(desktop['Set-Cookie'],undefined);
  const {browserTicket} = desktop.data;
  const payload = jwt.verify(browserTicket,'test-key',{audience:'quest-browser'});
  assert.equal(payload.exp-payload.iat,120);
  assert.equal(post({browserTicket:browserTicket+'invalid'}).code,401);
  const browser = post({browserTicket});
  assert.equal(browser.code,204);
  assert.equal(jwt.verify(browser['Set-Cookie'].split(';')[0].split('=')[1],'test-key').id,'123');
});
