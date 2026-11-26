// 对线上站点做一遍端到端验证：注册 → 上架两件带图商品 → 首页/详情/图片 → 下架 → 恢复上架
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE || 'https://secondhand-shop.onrender.com';
const EMAIL = 'demo@shiguangji.local';
const PASSWORD = 'demo123456';
let cookie = '';

const pick = (res) => (res.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ');

async function post(url, body) {
  const res = await fetch(BASE + url, { method: 'POST', body, redirect: 'manual', headers: { cookie } });
  const c = pick(res);
  if (c) cookie = c;
  return res;
}

const upload = (title, category, price, qty, desc, img) => {
  const fd = new FormData();
  fd.set('title', title);
  fd.set('category', category);
  fd.set('price', price);
  fd.set('quantity', qty);
  fd.set('description', desc);
  const file = fs.readFileSync(path.join(__dirname, '..', 'seed', img));
  fd.set('image', new Blob([file], { type: 'image/jpeg' }), img);
  return post('/items/new', fd);
};

(async () => {
  let res = await post('/register', new URLSearchParams({ nickname: '小林', email: EMAIL, password: PASSWORD }));
  console.log('注册 ->', res.status, res.headers.get('location'));
  if (res.headers.get('location') === '/login') {
    res = await post('/login', new URLSearchParams({ email: EMAIL, password: PASSWORD, next: '' }));
    console.log('登录 ->', res.status);
  }

  await upload('90s 复古真丝衬衫 · 米白 M 码', 'clothing', '168', '1',
    '真丝面料，垂坠感很好，只穿过两次。\n衣长 62cm，肩宽 39cm。\n同城可面交。', 'shirt.jpg');
  await upload('淡水珍珠耳夹 · 6mm 一对', 'jewelry', '120', '1',
    '无耳洞友好，夹力适中。\n珍珠 6mm，近正圆。\n盒子还在。', 'earrings.jpg');

  const home = await fetch(BASE + '/');
  const html = await home.text();
  console.log('首页 ->', home.status, '卡片数:', (html.match(/class="card"/g) || []).length);

  const ids = [...html.matchAll(/href="\/items\/(\d+)"/g)].map((m) => m[1]);
  const id = ids[0];
  const detail = await fetch(BASE + '/items/' + id);
  console.log('详情 #' + id + ' ->', detail.status);

  const img = await fetch(BASE + '/items/' + id + '/image');
  const buf = Buffer.from(await img.arrayBuffer());
  console.log('图片 ->', img.status, img.headers.get('content-type'), (buf.length / 1024).toFixed(0) + 'KB');

  const dash = await fetch(BASE + '/dashboard', { headers: { cookie } });
  const dashHtml = await dash.text();
  console.log('我的商品 ->', dash.status, '行数:', (dashHtml.match(/class="row"/g) || []).length);

  await post('/items/' + id + '/toggle', new URLSearchParams());
  const after = await (await fetch(BASE + '/')).text();
  console.log('下架后首页卡片数:', (after.match(/class="card"/g) || []).length);

  await post('/items/' + id + '/toggle', new URLSearchParams());
  const back = await (await fetch(BASE + '/')).text();
  console.log('恢复上架后卡片数:', (back.match(/class="card"/g) || []).length);
})();

