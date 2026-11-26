// 冒烟测试 + 演示数据：注册一个用户，上架三件商品，然后下架其中一件。
// 用法：node scripts/seed-demo.js   （先确保服务已在 BASE 地址运行）
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const EMAIL = process.env.DEMO_EMAIL || 'demo@shiguangji.local';
const PASSWORD = 'demo123456';

let cookie = '';

function pickCookie(res) {
  const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  if (!raw.length) return '';
  return raw.map((c) => c.split(';')[0]).join('; ');
}

async function submit(url, body, extraHeaders = {}) {
  const res = await fetch(BASE + url, {
    method: 'POST',
    body,
    redirect: 'manual',
    headers: { cookie, ...extraHeaders },
  });
  const next = pickCookie(res);
  if (next) cookie = next;
  return res;
}

async function main() {
  // 1. 注册（若邮箱已存在则直接登录）
  let res = await submit('/register', new URLSearchParams({ nickname: '小林', email: EMAIL, password: PASSWORD }));
  console.log('register ->', res.status, res.headers.get('location'));
  if (res.headers.get('location') === '/login') {
    res = await submit('/login', new URLSearchParams({ email: EMAIL, password: PASSWORD, next: '' }));
    console.log('login    ->', res.status, res.headers.get('location'));
  }

  // 2. 上架三件商品
  const items = [
    {
      title: '90s 复古真丝衬衫 · 米白 M 码',
      category: 'clothing',
      price: '168',
      quantity: '1',
      description: '真丝面料，垂坠感很好。只穿过两次，无勾丝。\n衣长 62cm，肩宽 39cm，适合 158–168cm。\n同城可地铁站面交，微信见描述末尾。',
      image: 'shirt.jpg',
    },
    {
      title: '素圈银戒指 · 925 银 12 号',
      category: 'jewelry',
      price: '88',
      quantity: '2',
      description: '去年买的，戴过几次，抛光后跟新的一样。\n12 号圈口，克重 3.1g，可改圈。\n附赠擦银布。',
      image: 'ring.jpg',
    },
    {
      title: '淡水珍珠耳夹 · 6mm 一对',
      category: 'jewelry',
      price: '120',
      quantity: '1',
      description: '无耳洞友好，夹力适中不痛。\n珍珠 6mm，近正圆，轻微天然生长纹。\n盒子还在。',
      image: 'earrings.jpg',
    },
  ];

  for (const item of items) {
    const fd = new FormData();
    fd.set('title', item.title);
    fd.set('category', item.category);
    fd.set('price', item.price);
    fd.set('quantity', item.quantity);
    fd.set('description', item.description);
    if (item.image) {
      const file = fs.readFileSync(path.join(__dirname, '..', 'seed', item.image));
      fd.set('image', new Blob([file], { type: 'image/jpeg' }), item.image);
    }
    const r = await submit('/items/new', fd);
    console.log('上架 ' + item.title + ' ->', r.status, r.headers.get('location'));
  }

  // 3. 首页与我的商品
  const home = await fetch(BASE + '/', { headers: { cookie } });
  const homeHtml = await home.text();
  console.log('首页 ->', home.status, '卡片数:', (homeHtml.match(/class="card"/g) || []).length);

  const dash = await fetch(BASE + '/dashboard', { headers: { cookie } });
  const dashHtml = await dash.text();
  console.log('我的商品 ->', dash.status, '行数:', (dashHtml.match(/class="row"/g) || []).length);

  // 4. 把第三件下架
  const ids = [...dashHtml.matchAll(/\/items\/(\d+)\/toggle/g)].map((m) => m[1]);
  const lastId = ids[ids.length - 1];
  const t = await submit('/items/' + lastId + '/toggle', new URLSearchParams());
  console.log('下架 #' + lastId + ' ->', t.status, t.headers.get('location'));

  const after = await fetch(BASE + '/', { headers: { cookie } });
  const afterHtml = await after.text();
  console.log('下架后首页卡片数:', (afterHtml.match(/class="card"/g) || []).length);

  const detail = await fetch(BASE + '/items/' + lastId);
  console.log('详情页 ->', detail.status);
}

main().catch((e) => {
  console.error('失败：', e);
  process.exit(1);
});

