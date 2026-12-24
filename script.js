const root = document.documentElement;

// 中英切換
const langButton = document.getElementById('lang');
function setLang(lang) {
  root.dataset.lang = lang;
  root.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  langButton.textContent = lang === 'zh' ? 'English' : '中文';
  langButton.lang = lang === 'zh' ? 'en' : 'zh-Hant';
  try { localStorage.setItem('lang', lang); } catch (e) {}
}
langButton.addEventListener('click', () => setLang(root.dataset.lang === 'zh' ? 'en' : 'zh'));
try { if (localStorage.getItem('lang') === 'en') setLang('en'); } catch (e) {}

// 選一位訪客：換介紹、換配色，也把相關內容排到前面；再按一次就取消
// 網址加上 ?for=teacher（或 student、museum）可以直接打開那個版本
const picks = document.querySelectorAll('.pick button');
const main = document.querySelector('main');
const experience = document.getElementById('experience');
const work = document.getElementById('work');
const nav = document.querySelector('.bar nav');
const navLink = (id) => nav.querySelector(`a[href="#${id}"]`);
const routes = {
  none: { groups: ['guiding', 'teaching', 'academic', 'campus'], workFirst: false },
  student: { groups: ['teaching', 'campus', 'guiding', 'academic'], workFirst: true },
  teacher: { groups: ['teaching', 'academic', 'guiding', 'campus'], workFirst: true },
  museum: { groups: ['guiding', 'teaching', 'academic', 'campus'], workFirst: false },
};
function setVisitor(v) {
  const route = routes[v];
  root.dataset.visitor = v;
  picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
  route.groups.forEach((id, i) => {
    const group = document.getElementById(id);
    experience.append(group);
    group.classList.toggle('first', v !== 'none' && i === 0);
  });
  if (route.workFirst) {
    main.insertBefore(work, experience);
    nav.insertBefore(navLink('work'), navLink('experience'));
  } else {
    main.insertBefore(experience, work);
    nav.insertBefore(navLink('experience'), navLink('work'));
  }
}
picks.forEach((button) => button.addEventListener('click', () => {
  setVisitor(root.dataset.visitor === button.dataset.v ? 'none' : button.dataset.v);
}));
const asked = new URLSearchParams(location.search).get('for');
if (Object.hasOwn(routes, asked)) setVisitor(asked);

// 手機版歌單先收合
const music = document.getElementById('music');
const moreSongs = music.querySelector('.more-songs');
music.classList.add('folded');
moreSongs.addEventListener('click', () => {
  music.classList.remove('folded');
  moreSongs.setAttribute('aria-expanded', 'true');
  const next = music.querySelector('.cols li:nth-child(3) h4');
  next.tabIndex = -1;
  next.focus({ preventScroll: true });
});

// 點照片放大
const big = document.getElementById('big');
document.querySelectorAll('.exp img').forEach((img) => {
  img.tabIndex = 0;
  img.setAttribute('role', 'button');
  const open = () => {
    big.querySelector('img').src = img.src;
    big.querySelector('img').alt = img.alt;
    big.showModal();
  };
  img.addEventListener('click', open);
  img.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });
});
big.addEventListener('click', () => big.close());
