// 拍中英双语对照图：一次启动无头 Chrome，连续拍 4 张。
// 用法：先启动 chrome --headless=new --remote-debugging-port=9222，再 node scripts/shot-i18n.js
const fs = require('fs');

const BASE = 'http://127.0.0.1:3000';
const CDP = 'http://127.0.0.1:9222';
const OUT = process.argv[2] || './screenshots';

async function login() {
  const res = await fetch(BASE + '/login', {
    method: 'POST',
    body: new URLSearchParams({ email: 'demo@shiguangji.local', password: 'demo123456', next: '' }),
    redirect: 'manual',
  });
  const raw = res.headers.getSetCookie()[0] || '';
  const pair = raw.split(';')[0];
  const idx = pair.indexOf('=');
  return { name: pair.slice(0, idx), value: pair.slice(idx + 1) };
}

function cdp(ws) {
  let id = 0;
  const pending = new Map();
  const events = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg.result);
      pending.delete(msg.id);
    } else if (msg.method && events.has(msg.method)) {
      events.get(msg.method).forEach((fn) => fn(msg.params));
      events.delete(msg.method);
    }
  });
  return {
    send(method, params = {}) {
      return new Promise((resolve) => {
        const mid = ++id;
        pending.set(mid, resolve);
        ws.send(JSON.stringify({ id: mid, method, params }));
      });
    },
    once(method) {
      return new Promise((resolve) => {
        if (!events.has(method)) events.set(method, []);
        events.get(method).push(resolve);
      });
    },
  };
}

async function shot(name, url, cookies, height = 1400) {
  const tab = await (await fetch(CDP + '/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  const c = cdp(ws);

  await c.send('Page.enable');
  await c.send('Network.enable');
  await c.send('Emulation.setDeviceMetricsOverride', {
    width: 1280, height, deviceScaleFactor: 1, mobile: false,
  });
  for (const ck of cookies) {
    await c.send('Network.setCookie', {
      name: ck.name, value: ck.value, domain: '127.0.0.1', path: '/',
    });
  }
  const loaded = c.once('Page.loadEventFired');
  await c.send('Page.navigate', { url });
  await loaded;
  await new Promise((r) => setTimeout(r, 700));

  const { data } = await c.send('Page.captureScreenshot', { format: 'png' });
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(OUT + '/' + name + '.png', Buffer.from(data, 'base64'));
  ws.close();
  await fetch(CDP + '/json/close/' + tab.id);
  console.log('已保存 ' + name + '.png');
}

(async () => {
  const sid = await login();
  const zh = [sid, { name: 'lang', value: 'zh' }];
  const en = [sid, { name: 'lang', value: 'en' }];
  await shot('home-zh', BASE + '/', zh);
  await shot('home-en', BASE + '/', en);
  await shot('dashboard-en', BASE + '/dashboard', en, 1500);
  await shot('new-item-en', BASE + '/items/new', en, 1500);
})();
