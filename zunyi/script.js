const counties = [
  { name: '红花岗', pinyin: 'HONGHUAGANG', type: '市辖区', cats: ['history', 'food'], tagline: '从会址出发，走进老城烟火', sights: '遵义会议会址 · 杨粲墓 · 捞沙巷', stay: '城市初访 / 1—2 天', body: '遵义的经典起点。除了遵义会议纪念馆，也可向南追寻播州杨氏土司墓葬；晚上回到老城，用豆花面、羊肉粉和巷子里的小吃收尾。' },
  { name: '汇川', pinyin: 'HUICHUAN', type: '市辖区', cats: ['history', 'nature'], tagline: '翻过城北，登上土司孤城', sights: '海龙屯 · 娄山关南麓 · 城市休闲', stay: '历史徒步 / 1 天', body: '海龙屯所在区。遗址在市区以北约 30 公里，山路和台阶较多，建议留足半天以上；它与老城会址是两个时代的遵义。' },
  { name: '播州', pinyin: 'BOZHOU', type: '市辖区', cats: ['history', 'nature', 'food'], tagline: '乌江穿峡，古名重新归来', sights: '乌江寨 · 苟坝会议会址 · 鸭溪', stay: '夜游与乡村 / 1 天', body: '今天的播州区承接了古老地名。乌江寨适合夜景和黔北村寨体验，苟坝保存另一段重要红色历史，鸭溪凉粉则是本地人的味觉暗号。' },
  { name: '桐梓', pinyin: 'TONGZI', type: '县', cats: ['history', 'nature'], tagline: '大娄山关，黔北的风从这里来', sights: '娄山关 · 水银河峡谷 · 尧龙山', stay: '关隘山水 / 1—2 天', body: '位于遵渝通道上。娄山关是大娄山重要关隘，也与红军战斗史紧密相连；夏季的峡谷与山地气候，让桐梓成为黔北避暑方向。' },
  { name: '绥阳', pinyin: 'SUIYANG', type: '县', cats: ['nature'], tagline: '把壮阔藏在地表之下', sights: '双河洞 · 十二背后 · 双门峡', stay: '洞穴探秘 / 1—2 天', body: '以超长洞穴系统闻名。普通游客应选择开放景区与成熟线路，不进入未开发洞段；洞内常年偏凉，雨季还需关注临时管控。' },
  { name: '正安', pinyin: 'ZHENGAN', type: '县', cats: ['nature', 'culture'], tagline: '一把吉他，从山里走向世界', sights: '吉他文化 · 九道水 · 桃花源记', stay: '产业与山水 / 1 天', body: '正安以吉他制造产业形成独特城市名片，也有九道水等山地景观。适合喜欢观察地方产业、又想避开传统打卡路线的旅行者。' },
  { name: '道真', pinyin: 'DAOZHEN', type: '仡佬族苗族自治县', cats: ['nature', 'culture'], tagline: '大沙河畔，听见仡佬古韵', sights: '大沙河 · 中国傩城 · 仡佬文化', stay: '生态民族 / 2 天', body: '遵义最北部的自治县之一，喀斯特森林与仡佬族、苗族文化并置。点位分散，更适合自驾并放慢节奏。' },
  { name: '务川', pinyin: 'WUCHUAN', type: '仡佬族苗族自治县', cats: ['culture', 'nature'], tagline: '丹砂古县，仡佬之源', sights: '龙潭古寨 · 仡佬文化景区 · 洪渡河', stay: '人文深游 / 1—2 天', body: '古代丹砂开采与仡佬文化共同构成务川的辨识度。体验民俗时请尊重村寨生活边界，节庆日期以当地公告为准。' },
  { name: '凤冈', pinyin: 'FENGGANG', type: '县', cats: ['food', 'history', 'nature'], tagline: '茶海之外，还有玛瑙山', sights: '茶海之心 · 玛瑙山遗址 · 长碛古寨', stay: '茶旅慢行 / 1 天', body: '凤冈以生态茶园著称，玛瑙山军事寨堡遗址则提供更少见的历史视角。适合把晨雾茶山与乡野古迹放在同一天。' },
  { name: '湄潭', pinyin: 'MEITAN', type: '县', cats: ['food', 'history'], tagline: '中国茶海，也曾安放一所大学', sights: '万亩茶海 · 浙大西迁陈列馆 · 天下第一壶', stay: '茶与民国史 / 1 天', body: '抗战时期浙江大学曾西迁湄潭办学，留下不只茶香的文化记忆。茶园适合清晨或雨后，县城的人文点位可在午后慢慢看。' },
  { name: '余庆', pinyin: 'YUQING', type: '县', cats: ['nature', 'culture'], tagline: '飞龙湖上，岛屿浮在乌江', sights: '飞龙湖 · 红渡梯田 · 松烟花谷', stay: '湖山度假 / 1—2 天', body: '乌江水域塑造了开阔湖景与岛屿风光。这里更偏休闲度假，游船项目受天气和水位影响，应提前确认运营情况。' },
  { name: '习水', pinyin: 'XISHUI', type: '县', cats: ['history', 'nature', 'food'], tagline: '土城旧巷，赤水河转过四次弯', sights: '土城古镇 · 四渡赤水纪念馆 · 丹霞谷', stay: '红色与河谷 / 1—2 天', body: '土城是理解四渡赤水的重要节点，习水同时也是赤水河谷产酒带和丹霞生态区的一部分。与仁怀、赤水可组成西线环游。' },
  { name: '赤水', pinyin: 'CHISHUI', type: '县级市', cats: ['nature'], tagline: '红岩、飞瀑与侏罗纪桫椤', sights: '赤水丹霞 · 大瀑布 · 佛光岩 · 桫椤', stay: '自然深游 / 2—3 天', body: '遵义自然旅行的王牌。丹霞地貌、瀑布群、竹海和桫椤保护区点位分散，不建议从遵义城区当天往返；至少住两晚更从容。' },
  { name: '仁怀', pinyin: 'RENHUAI', type: '县级市', cats: ['food', 'history'], tagline: '赤水河谷，一座城以酒为名', sights: '茅台镇 · 中国酒文化城 · 赤水河谷', stay: '酒旅体验 / 1—2 天', body: '茅台镇坐落于赤水河谷，适合理解酱香酒与微气候、粮食、制曲和时间的关系。节假日住宿紧张，试饮后请勿驾驶。' }
];

const routes = {
  2: { title: '城市历史速读', meta: '适合周末 / 公共交通友好', days: [
    ['DAY 1', '红花岗老城', '遵义会议会址 → 红军街周边 → 捞沙巷；傍晚用一碗豆花面结束。'],
    ['DAY 2', '海龙屯 · 汇川', '上午前往海龙屯，留足徒步时间；下午返回城区，按体力选择博物馆或咖啡馆。']
  ]},
  3: { title: '酒河与播州', meta: '适合首次自驾 / 人文优先', days: [
    ['DAY 1', '遵义老城', '会址与老城漫步，建立 1935 年的历史坐标。'],
    ['DAY 2', '海龙屯', '登山读懂七百年播州土司；晚间回城休息。'],
    ['DAY 3', '仁怀 · 茅台镇', '沿赤水河谷进入酒镇，参观酒文化展陈；试饮后不驾车。']
  ]},
  5: { title: '遵义西线全景', meta: '建议自驾 / 山水历史兼顾', days: [
    ['DAY 1', '红花岗 · 汇川', '会址与老城，住遵义城区。'],
    ['DAY 2', '海龙屯 · 仁怀', '上午土司城，下午转入赤水河谷，住仁怀或茅台镇。'],
    ['DAY 3', '习水 · 土城', '四渡赤水纪念地与古镇，继续沿河向西。'],
    ['DAY 4', '赤水丹霞', '佛光岩或赤水大瀑布二选一深游，住赤水。'],
    ['DAY 5', '桫椤 · 竹海', '按季节与天气选择生态景区，结束后从赤水返程。']
  ]}
};

const countyImages = {
  '红花岗': ['city', '遵义城区实景'],
  '汇川': ['hailongtun', '海龙屯实景'],
  '播州': ['wujiang', '乌江山水实景'],
  '桐梓': ['sunset', '遵义区域山城主题图'],
  '绥阳': ['shuanghe', '双河洞实景'],
  '正安': ['sunset', '遵义区域山城主题图'],
  '道真': ['wujiang', '黔北乌江主题图'],
  '务川': ['wujiang', '黔北乌江主题图'],
  '凤冈': ['tea', '中国茶园主题示意图'],
  '湄潭': ['tea', '中国茶园主题示意图'],
  '余庆': ['wujiang', '乌江山水主题图'],
  '习水': ['chishui', '赤水河谷实景'],
  '赤水': ['chishui', '赤水河谷实景'],
  '仁怀': ['maotai', '茅台镇实景']
};

const countyGrid = document.querySelector('#county-grid');
const emptyState = document.querySelector('.empty-state');
const searchInput = document.querySelector('.county-search input');
let activeFilter = 'all';

function renderCounties() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = counties.filter(c => (activeFilter === 'all' || c.cats.includes(activeFilter)) && `${c.name}${c.pinyin}${c.sights}${c.tagline}`.toLowerCase().includes(query));
  countyGrid.innerHTML = filtered.map(c => {
    const index = counties.indexOf(c);
    const image = countyImages[c.name][0];
    return `<button class="county-card" data-index="${index}" style="--card-image:url('assets/public/${image}.webp');--card-position:${index % 2 ? '58%' : '44%'} center">
      <span class="num">${String(index + 1).padStart(2, '0')}</span><span class="type">${c.type}</span>
      <h3>${c.name}</h3><span class="pinyin">${c.pinyin}</span>
      <p class="tagline">${c.tagline}</p><p class="sights">${c.sights}</p><span class="arrow">↗</span>
    </button>`;
  }).join('');
  emptyState.hidden = filtered.length > 0;
}

document.querySelectorAll('.filter-chips button').forEach(btn => btn.addEventListener('click', () => {
  document.querySelector('.filter-chips .active').classList.remove('active');
  btn.classList.add('active'); activeFilter = btn.dataset.filter; renderCounties();
}));
searchInput.addEventListener('input', renderCounties);

const dialog = document.querySelector('.county-dialog');
countyGrid.addEventListener('click', event => {
  const card = event.target.closest('.county-card');
  if (!card) return;
  const c = counties[Number(card.dataset.index)];
  dialog.querySelector('.dialog-index').textContent = `PLACE ${String(Number(card.dataset.index) + 1).padStart(2, '0')} / 14`;
  dialog.querySelector('.dialog-type').textContent = c.type;
  dialog.querySelector('h2').textContent = c.name;
  dialog.querySelector('.dialog-tagline').textContent = c.tagline;
  dialog.querySelector('.dialog-body').textContent = c.body;
  dialog.querySelector('.dialog-meta').innerHTML = `<strong>适合：</strong>${c.stay}<br><strong>别错过：</strong>${c.sights}<br><strong>图片：</strong>${countyImages[c.name][1]}`;
  dialog.showModal();
});
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

const routeContent = document.querySelector('#route-content');
function renderRoute(days) {
  const route = routes[days];
  routeContent.innerHTML = `<div class="route-summary"><h3>${route.title}</h3><span>${route.meta}</span></div>${route.days.map(d => `<div class="route-day"><strong>${d[0]}</strong><div><h4>${d[1]}</h4><p>${d[2]}</p></div></div>`).join('')}`;
}
document.querySelectorAll('.route-tabs button').forEach(btn => btn.addEventListener('click', () => {
  document.querySelector('.route-tabs .active').classList.remove('active');
  document.querySelector('.route-tabs [aria-selected="true"]').setAttribute('aria-selected', 'false');
  btn.classList.add('active'); btn.setAttribute('aria-selected', 'true'); renderRoute(btn.dataset.route);
}));

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
toggle.addEventListener('click', () => { const open = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; });
nav.addEventListener('click', event => { if (event.target.matches('a')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; } });

document.querySelector('.sound-toggle').addEventListener('click', function () {
  this.classList.toggle('active'); document.querySelector('.hero').classList.toggle('mist');
  this.querySelector('span:last-child').textContent = this.classList.contains('active') ? '山岚已至' : '开启山岚';
});

const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

renderCounties();
renderRoute(2);
