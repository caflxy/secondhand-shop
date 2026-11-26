require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const PgStore = require('connect-pg-simple')(session);
const bcrypt = require('bcryptjs');
const multer = require('multer');
const { pool, ensureSchema } = require('./db');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const CATEGORIES = ['衣服', '珠宝', '配饰', '其他'];

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.set('trust proxy', 1);

app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '7d' }));

app.use(
  session({
    store: new PgStore({ pool, createTableIfMissing: true }),
    secret: process.env.SESSION_SECRET || 'dev-only-secret-please-change',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 14,
      secure: process.env.NODE_ENV === 'production',
    },
  })
);

// 每个模板都能拿到当前用户、提示消息、分类列表
app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    res.locals.flash = req.session.flash || null;
    res.locals.categories = CATEGORIES;
    res.locals.currentPath = req.path;
  delete req.session.flash;
  next();
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (file.mimetype.startsWith('image/')) return cb(null, true);
    cb(new Error('只能上传图片文件'));
  },
});

function singleImage(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (!err) return next();
    req.session.flash = {
      type: 'error',
      msg: err.code === 'LIMIT_FILE_SIZE' ? '图片不能超过 3MB' : err.message,
    };
    res.redirect(req.get('referer') || '/');
  });
}

function requireLogin(req, res, next) {
  if (!req.session.user) {
    req.session.flash = { type: 'error', msg: '请先登录' };
    return res.redirect('/login?next=' + encodeURIComponent(req.originalUrl));
  }
  next();
}

async function loadOwnedItem(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return next();
  const { rows } = await pool.query('SELECT * FROM items WHERE id = $1', [id]);
  if (!rows[0] || rows[0].owner_id !== req.session.user.id) {
    return res.status(403).render('error', { title: '无权操作', message: '这条商品不属于你，或已被删除。' });
  }
  req.item = rows[0];
  next();
}

function parseItemForm(body) {
  const title = String(body.title || '').trim();
  const category = CATEGORIES.includes(body.category) ? body.category : '其他';
  const description = String(body.description || '').trim().slice(0, 2000);
  const price = Number(String(body.price || '').replace(/[^\d.]/g, ''));
  const quantity = Number.parseInt(body.quantity, 10);
  const errors = [];
  if (title.length < 2 || title.length > 80) errors.push('标题需要 2–80 个字');
  if (!Number.isFinite(price) || price < 0 || price > 9_999_999) errors.push('价格需要是 0–9999999 之间的数字');
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 999) errors.push('数量需要是 0–999 之间的整数');
  return { title, category, description, price, quantity, errors };
}

/* ---------------------------------- 首页 --------------------------------- */

app.get('/', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim().slice(0, 50);
    const cat = CATEGORIES.includes(req.query.cat) ? req.query.cat : '';
    const params = [];
    let where = "i.status = 'on' AND i.quantity > 0";
    if (q) {
      params.push('%' + q + '%');
      where += ' AND (i.title ILIKE $' + params.length + ' OR i.description ILIKE $' + params.length + ')';
    }
    if (cat) {
      params.push(cat);
      where += ' AND i.category = $' + params.length;
    }
    const { rows } = await pool.query(
      `SELECT i.id, i.title, i.category, i.price, i.quantity, i.description,
              i.image_data IS NOT NULL AS has_image, u.nickname AS seller
         FROM items i JOIN users u ON u.id = i.owner_id
        WHERE ${where}
        ORDER BY i.created_at DESC
        LIMIT 60`,
      params
    );
    res.render('index', { title: '二手好物', items: rows, q, cat });
  } catch (e) {
    next(e);
  }
});

/* --------------------------------- 账号 --------------------------------- */

app.get('/register', (req, res) => {
  res.render('register', { title: '注册' });
});

app.post('/register', async (req, res, next) => {
  try {
    const nickname = String(req.body.nickname || '').trim().slice(0, 20);
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (nickname.length < 1) {
      req.session.flash = { type: 'error', msg: '请填写昵称' };
      return res.redirect('/register');
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      req.session.flash = { type: 'error', msg: '邮箱格式不正确' };
      return res.redirect('/register');
    }
    if (password.length < 6) {
      req.session.flash = { type: 'error', msg: '密码至少 6 位' };
      return res.redirect('/register');
    }

    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      'INSERT INTO users (email, nickname, password_hash) VALUES ($1, $2, $3) RETURNING id, email, nickname',
      [email, nickname, hash]
    );
    req.session.user = rows[0];
    req.session.flash = { type: 'ok', msg: '注册成功，欢迎 ' + rows[0].nickname };
    res.redirect('/dashboard');
  } catch (e) {
    if (e.code === '23505') {
      req.session.flash = { type: 'error', msg: '这个邮箱已经注册过了，直接登录吧' };
      return res.redirect('/login');
    }
    next(e);
  }
});

app.get('/login', (req, res) => {
  res.render('login', { title: '登录', next: req.query.next || '' });
});

app.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      req.session.flash = { type: 'error', msg: '邮箱或密码不对' };
      return res.redirect('/login');
    }
    req.session.user = { id: user.id, email: user.email, nickname: user.nickname };
    req.session.flash = { type: 'ok', msg: '登录成功' };
    const next = String(req.body.next || '');
    res.redirect(next.startsWith('/') ? next : '/dashboard');
  } catch (e) {
    next(e);
  }
});

app.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

/* -------------------------------- 我的商品 ------------------------------- */

app.get('/dashboard', requireLogin, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, title, category, price, quantity, status, description,
              image_data IS NOT NULL AS has_image, created_at
         FROM items WHERE owner_id = $1 ORDER BY created_at DESC`,
      [req.session.user.id]
    );
    res.render('dashboard', { title: '我的商品', items: rows });
  } catch (e) {
    next(e);
  }
});

/* -------------------------------- 上架编辑 ------------------------------- */

app.get('/items/new', requireLogin, (req, res) => {
  res.render('form', { title: '上架新物品', item: null, errors: [] });
});

app.post('/items/new', requireLogin, singleImage, async (req, res, next) => {
  try {
    const f = parseItemForm(req.body);
    if (f.errors.length) {
      return res.status(400).render('form', { title: '上架新物品', item: { ...f, status: 'on' }, errors: f.errors });
    }
    const image = req.file ? req.file.buffer : null;
    const mime = req.file ? req.file.mimetype : null;
    await pool.query(
      `INSERT INTO items (owner_id, title, category, price, quantity, description, image_data, image_mime)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [req.session.user.id, f.title, f.category, f.price, f.quantity, f.description, image, mime]
    );
    req.session.flash = { type: 'ok', msg: '已上架' };
    res.redirect('/dashboard');
  } catch (e) {
    next(e);
  }
});

app.get('/items/:id/edit', requireLogin, loadOwnedItem, (req, res) => {
  res.render('form', { title: '编辑物品', item: req.item, errors: [] });
});

app.post('/items/:id/edit', requireLogin, loadOwnedItem, singleImage, async (req, res, next) => {
  try {
    const f = parseItemForm(req.body);
    if (f.errors.length) {
      return res.status(400).render('form', { title: '编辑物品', item: { ...req.item, ...f }, errors: f.errors });
    }
    if (req.file) {
      await pool.query(
        `UPDATE items SET title=$2, category=$3, price=$4, quantity=$5, description=$6,
                image_data=$7, image_mime=$8, updated_at=now() WHERE id=$1`,
        [req.item.id, f.title, f.category, f.price, f.quantity, f.description, req.file.buffer, req.file.mimetype]
      );
    } else {
      await pool.query(
        `UPDATE items SET title=$2, category=$3, price=$4, quantity=$5, description=$6, updated_at=now()
          WHERE id=$1`,
        [req.item.id, f.title, f.category, f.price, f.quantity, f.description]
      );
    }
    req.session.flash = { type: 'ok', msg: '已保存修改' };
    res.redirect('/dashboard');
  } catch (e) {
    next(e);
  }
});

// 上架 / 下架切换
app.post('/items/:id/toggle', requireLogin, loadOwnedItem, async (req, res, next) => {
  try {
    const nextStatus = req.item.status === 'on' ? 'off' : 'on';
    await pool.query('UPDATE items SET status=$2, updated_at=now() WHERE id=$1', [req.item.id, nextStatus]);
    req.session.flash = { type: 'ok', msg: nextStatus === 'on' ? '已重新上架' : '已下架，买家看不到这件商品了' };
    res.redirect('/dashboard');
  } catch (e) {
    next(e);
  }
});

app.post('/items/:id/delete', requireLogin, loadOwnedItem, async (req, res, next) => {
  try {
    await pool.query('DELETE FROM items WHERE id=$1', [req.item.id]);
    req.session.flash = { type: 'ok', msg: '已删除' };
    res.redirect('/dashboard');
  } catch (e) {
    next(e);
  }
});

/* -------------------------------- 详情 / 图片 ---------------------------- */

app.get('/items/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { rows } = await pool.query(
      `SELECT i.*, u.nickname AS seller FROM items i JOIN users u ON u.id = i.owner_id WHERE i.id = $1`,
      [id]
    );
    if (!rows[0]) return res.status(404).render('error', { title: '找不到商品', message: '这件商品可能已经被卖家删除了。' });
    res.render('item', { title: rows[0].title, item: rows[0] });
  } catch (e) {
    next(e);
  }
});

app.get('/items/:id/image', async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT image_data, image_mime FROM items WHERE id = $1', [Number(req.params.id)]);
    if (!rows[0] || !rows[0].image_data) return res.status(404).end();
    res.set('Content-Type', rows[0].image_mime || 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(rows[0].image_data);
  } catch (e) {
    next(e);
  }
});

/* --------------------------------- 兜底 --------------------------------- */

app.use((req, res) => res.status(404).render('error', { title: '页面不存在', message: '这个地址没有内容。' }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { title: '出错了', message: '服务器开了个小差，请稍后再试。' });
});

ensureSchema()
  .then(() => {
    // 不指定 host：同时接受 IPv4 与 IPv6（localhost 在部分浏览器会先解析到 ::1）
    app.listen(PORT, () => {
      console.log('店已开张：http://localhost:' + PORT);
    });
  })
  .catch((err) => {
    console.error('数据库初始化失败：', err.message);
    process.exit(1);
  });
