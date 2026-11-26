// 极简 i18n：一个字典 + 一个翻译函数，模板里用 t('key')，支持 {占位} 变量。
const dict = {
  zh: {
    'brand.tagline': '二手衣物 · 珠宝',

    'nav.browse': '逛一逛',
    'nav.myItems': '我的商品',
    'nav.newItem': '＋ 上架',
    'nav.login': '登录',
    'nav.register': '注册',
    'nav.logout': '退出',

    'home.hero1': '把闲置的衣服和珠宝',
    'home.hero2': '交给下一个人继续喜欢',
    'home.subtitle': '每一件都拍过、戴过、被认真保存过。价格透明，数量实时。',
    'home.searchPh': '搜一件：真丝衬衫、银戒指、珍珠耳夹…',
    'home.search': '搜索',
    'home.all': '全部',
    'home.empty': '这里还空着。',
    'home.emptyHint': '还没有符合条件的在售物品，换个词搜搜看。',
    'home.noDesc': '卖家还没写描述',
    'home.left': '剩 {n} 件',

    'item.crumbBrowse': '逛一逛',
    'item.quantity': '剩余数量',
    'item.category': '分类',
    'item.seller': '卖家',
    'item.status': '状态',
    'item.on': '在售',
    'item.off': '已下架',
    'item.sold': '已售罄',
    'item.descTitle': '物品说明',
    'item.descEmpty': '卖家还没有补充说明。',
    'item.edit': '编辑这件',
    'item.unlist': '下架',
    'item.relist': '重新上架',
    'item.buyerHint': '想买？在物品说明里找到卖家的联系方式，约个时间当面看货。',

    'dash.title': '我的商品',
    'dash.count': '共 {total} 件，其中在售 {on} 件',
    'dash.new': '＋ 上架新物品',
    'dash.empty': '还没上架过东西。',
    'dash.emptyHint': '拍张照片，写两句说明，就能挂上去了。',
    'dash.on': '在售',
    'dash.off': '已下架',
    'dash.sold': '售罄',
    'dash.edit': '编辑',
    'dash.unlist': '下架',
    'dash.relist': '上架',
    'dash.delete': '删除',
    'dash.delConfirm': '删除后无法恢复，确定删除「{title}」吗？',

    'form.titleNew': '上架新物品',
    'form.titleEdit': '编辑物品',
    'form.subtitle': '照片、价格、数量写清楚，买家更容易下决心。',
    'form.title': '标题',
    'form.category': '分类',
    'form.price': '价格（元）',
    'form.qty': '数量（件）',
    'form.desc': '其他说明',
    'form.photo': '照片',
    'form.phTitle': '比如：90s 复古真丝衬衫 · 米白色 M 码',
    'form.phDesc': '成色、尺码、瑕疵、是否包邮、怎么联系你…',
    'form.photoHint': '支持 jpg/png/webp，最大 3MB；不上传照片也能发布。',
    'form.currentImage': '当前照片，重新选择会上传替换。',
    'form.submitNew': '确认上架',
    'form.submitSave': '保存修改',
    'form.cancel': '取消',

    'auth.login': '登录',
    'auth.loginSub': '登录后才能上架、改价、下架。',
    'auth.email': '邮箱',
    'auth.password': '密码',
    'auth.loginBtn': '登录',
    'auth.noAccount': '还没有账号？',
    'auth.toRegister': '注册一个',
    'auth.register': '注册',
    'auth.registerSub': '用自己的邮箱注册，商品只会挂在你名下。',
    'auth.nickname': '昵称',
    'auth.nicknamePh': '买家会看到这个名字',
    'auth.pwHint': '至少 6 位。',
    'auth.createBtn': '创建账号',
    'auth.haveAccount': '已经有账号？',
    'auth.toLogin': '直接登录',

    'flash.registered': '注册成功，欢迎 {name}',
    'flash.loggedIn': '登录成功',
    'flash.listed': '已上架',
    'flash.saved': '已保存修改',
    'flash.unlisted': '已下架，买家看不到这件商品了',
    'flash.relisted': '已重新上架',
    'flash.deleted': '已删除',
    'flash.loginRequired': '请先登录',
    'flash.emailTaken': '这个邮箱已经注册过了，直接登录吧',
    'flash.badCreds': '邮箱或密码不对',
    'flash.nickRequired': '请填写昵称',
    'flash.badEmail': '邮箱格式不正确',
    'flash.pwShort': '密码至少 6 位',
    'flash.imgLarge': '图片不能超过 3MB',
    'flash.imgOnly': '只能上传图片文件',

    'err.titleLen': '标题需要 2–80 个字',
    'err.price': '价格需要是 0–9999999 之间的数字',
    'err.qty': '数量需要是 0–999 之间的整数',

    'error.notFoundTitle': '页面不存在',
    'error.notFoundMsg': '这个地址没有内容。',
    'error.itemGoneTitle': '找不到商品',
    'error.itemGoneMsg': '这件商品可能已经被卖家删除了。',
    'error.forbiddenTitle': '无权操作',
    'error.forbiddenMsg': '这条商品不属于你，或已被删除。',
    'error.serverTitle': '出错了',
    'error.serverMsg': '服务器开了个小差，请稍后再试。',
    'error.backHome': '回到首页',

    'footer.left': '拾光集 · 个人闲置小店',
    'footer.right': '二手物品请当面验货再付款',
  },

  en: {
    'brand.tagline': 'Secondhand clothes & jewelry',

    'nav.browse': 'Browse',
    'nav.myItems': 'My listings',
    'nav.newItem': '＋ List',
    'nav.login': 'Log in',
    'nav.register': 'Sign up',
    'nav.logout': 'Log out',

    'home.hero1': 'Retired clothes and jewelry,',
    'home.hero2': 'ready for someone to love again',
    'home.subtitle': 'Every piece was worn, photographed, and kept with care. Honest prices, live quantities.',
    'home.searchPh': 'Search: silk shirt, silver ring, pearl earrings…',
    'home.search': 'Search',
    'home.all': 'All',
    'home.empty': 'Nothing here yet.',
    'home.emptyHint': 'No items match your search. Try another word.',
    'home.noDesc': 'The seller left no description',
    'home.left': '{n} left',

    'item.crumbBrowse': 'Browse',
    'item.quantity': 'In stock',
    'item.category': 'Category',
    'item.seller': 'Seller',
    'item.status': 'Status',
    'item.on': 'Available',
    'item.off': 'Unlisted',
    'item.sold': 'Sold out',
    'item.descTitle': 'Details',
    'item.descEmpty': 'The seller has not added any details yet.',
    'item.edit': 'Edit this item',
    'item.unlist': 'Unlist',
    'item.relist': 'Relist',
    'item.buyerHint': 'Interested? Find the seller\u2019s contact details in the description and arrange a time to see it in person.',

    'dash.title': 'My listings',
    'dash.count': '{total} listings, {on} currently available',
    'dash.new': '＋ New listing',
    'dash.empty': 'No listings yet.',
    'dash.emptyHint': 'Take a photo, write two lines, and it is live.',
    'dash.on': 'Available',
    'dash.off': 'Unlisted',
    'dash.sold': 'Sold out',
    'dash.edit': 'Edit',
    'dash.unlist': 'Unlist',
    'dash.relist': 'List',
    'dash.delete': 'Delete',
    'dash.delConfirm': 'This cannot be undone. Delete “{title}”?',

    'form.titleNew': 'New listing',
    'form.titleEdit': 'Edit listing',
    'form.subtitle': 'Clear photos, price, and quantity help buyers decide.',
    'form.title': 'Title',
    'form.category': 'Category',
    'form.price': 'Price (CNY)',
    'form.qty': 'Quantity',
    'form.desc': 'Details',
    'form.photo': 'Photo',
    'form.phTitle': 'e.g. 90s vintage silk shirt, off-white, size M',
    'form.phDesc': 'Condition, size, flaws, shipping, how to reach you…',
    'form.photoHint': 'jpg/png/webp, up to 3MB. A listing can go live without a photo.',
    'form.currentImage': 'Current photo. Choosing a new file replaces it.',
    'form.submitNew': 'List it',
    'form.submitSave': 'Save changes',
    'form.cancel': 'Cancel',

    'auth.login': 'Log in',
    'auth.loginSub': 'Log in to list items, change prices, and unlist.',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.loginBtn': 'Log in',
    'auth.noAccount': 'No account yet?',
    'auth.toRegister': 'Create one',
    'auth.register': 'Sign up',
    'auth.registerSub': 'Sign up with your email. Listings stay under your name.',
    'auth.nickname': 'Display name',
    'auth.nicknamePh': 'This is what buyers see',
    'auth.pwHint': 'At least 6 characters.',
    'auth.createBtn': 'Create account',
    'auth.haveAccount': 'Already registered?',
    'auth.toLogin': 'Log in instead',

    'flash.registered': 'Welcome, {name}',
    'flash.loggedIn': 'Logged in',
    'flash.listed': 'Listing is live',
    'flash.saved': 'Changes saved',
    'flash.unlisted': 'Unlisted — buyers can no longer see it',
    'flash.relisted': 'Back on sale',
    'flash.deleted': 'Deleted',
    'flash.loginRequired': 'Please log in first',
    'flash.emailTaken': 'That email is already registered — just log in',
    'flash.badCreds': 'Wrong email or password',
    'flash.nickRequired': 'Please enter a display name',
    'flash.badEmail': 'That email address does not look right',
    'flash.pwShort': 'Password must be at least 6 characters',
    'flash.imgLarge': 'Image must be under 3MB',
    'flash.imgOnly': 'Only image files are allowed',

    'err.titleLen': 'Title must be 2–80 characters',
    'err.price': 'Price must be a number between 0 and 9999999',
    'err.qty': 'Quantity must be an integer between 0 and 999',

    'error.notFoundTitle': 'Page not found',
    'error.notFoundMsg': 'There is nothing at this address.',
    'error.itemGoneTitle': 'Item not found',
    'error.itemGoneMsg': 'The seller may have deleted this item.',
    'error.forbiddenTitle': 'Not allowed',
    'error.forbiddenMsg': 'This item does not belong to you, or it has been deleted.',
    'error.serverTitle': 'Something broke',
    'error.serverMsg': 'The server tripped. Please try again in a moment.',
    'error.backHome': 'Back to home',

    'footer.left': 'Shiguangji · a personal secondhand shop',
    'footer.right': 'Inspect in person before paying',
  },
};

const CATEGORIES = [
  { key: 'clothing', zh: '衣服', en: 'Clothing' },
  { key: 'jewelry', zh: '珠宝', en: 'Jewelry' },
  { key: 'accessories', zh: '配饰', en: 'Accessories' },
  { key: 'other', zh: '其他', en: 'Other' },
];

const CATEGORY_KEYS = CATEGORIES.map((c) => c.key);

function translator(lang) {
  const table = dict[lang] || dict.zh;
  return function t(key, vars) {
    let out = table[key];
    if (out === undefined) out = dict.zh[key];
    if (out === undefined) return key;
    if (vars) {
      for (const k of Object.keys(vars)) {
        out = out.split('{' + k + '}').join(String(vars[k]));
      }
    }
    return out;
  };
}

function categoryLabel(key, lang) {
  const found = CATEGORIES.find((c) => c.key === key);
  if (!found) return key;
  return lang === 'en' ? found.en : found.zh;
}

function isCategory(key) {
  return CATEGORY_KEYS.includes(key);
}

module.exports = { translator, categoryLabel, isCategory, CATEGORIES, CATEGORY_KEYS, LANGS: ['zh', 'en'] };
