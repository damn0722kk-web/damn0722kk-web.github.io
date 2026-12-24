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

// 選一位訪客：換介紹，也換分鏡配色；再按一次就取消
const picks = document.querySelectorAll('.pick button');
picks.forEach((button) => button.addEventListener('click', () => {
  const next = root.dataset.visitor === button.dataset.v ? 'none' : button.dataset.v;
  root.dataset.visitor = next;
  picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === next)));
}));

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
