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
langButton.addEventListener('click', () => {
  setLang(root.dataset.lang === 'zh' ? 'en' : 'zh');
  translate();
});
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

// ── 動態效果（系統設定「減少動態」時全部關閉）──
const still = matchMedia('(prefers-reduced-motion: reduce)');

// 文字亂跳：第一次切換語言時，看得到的標題亂跳一下就停；之後再切換就直接換字
const SCRAMBLE_MS = 550;
const GLYPHS = '譯言語訳文字話통역말글ことばヤク'; // 中文標題用；英文標題只打亂自己的字母，寬度才不會變
const running = new Map();
function scramble(el, lang) {
  const old = running.get(el);
  if (old) clearInterval(old.timer);
  const text = old ? old.text : el.textContent;
  const glyphs = lang === 'zh' ? GLYPHS : text.replace(/\s/g, '');
  const start = performance.now();
  const timer = setInterval(() => {
    const done = Math.floor(((performance.now() - start) / SCRAMBLE_MS) * (text.length + 1));
    if (done > text.length) {
      clearInterval(timer);
      running.delete(el);
      el.textContent = text;
      return;
    }
    el.textContent = [...text].map((c, i) => (i < done || c === ' ' ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join('');
  }, 45);
  running.set(el, { timer, text });
}
let translated = false;
function translate() {
  if (still.matches || translated) return;
  translated = true;
  const lang = root.dataset.lang;
  document.querySelectorAll(`h2 .${lang}, h3 .${lang}`).forEach((el) => {
    const box = el.getBoundingClientRect();
    if (box.width && box.bottom > 0 && box.top < innerHeight) scramble(el, lang);
  });
}

// 首頁大字：譯場停 3 秒，日文、韓文的「翻譯」各出現 0.8 秒，再回到譯場，一直循環
// 捲到看不見、切到別的分頁，或滑鼠停在字上時暫停
const heroWord = document.querySelector('.h-zh');
const HERO = [['譯場', 3000], ['翻訳', 800], ['통역', 800]];
let heroAt = 0;
function nextWord() {
  const busy = heroAt === 0 && (still.matches || document.hidden || heroWord.matches(':hover') || heroWord.getBoundingClientRect().bottom < 0);
  if (!busy) {
    heroAt = (heroAt + 1) % HERO.length;
    heroWord.textContent = HERO[heroAt][0];
  }
  setTimeout(nextWord, HERO[heroAt][1]);
}
setTimeout(nextWord, 1000);

// 水波紋：滑鼠、手指、鍵盤都會觸發
document.querySelectorAll('.pick button, .bar button, .work .go a, .more-songs').forEach((el) => {
  el.addEventListener('click', (e) => {
    if (still.matches) return;
    const box = el.getBoundingClientRect();
    const byKey = e.detail === 0;
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.setProperty('--s', `${box.width * 2}px`);
    dot.style.setProperty('--x', `${byKey ? box.width / 2 : e.clientX - box.left}px`);
    dot.style.setProperty('--y0', `${byKey ? box.height / 2 : e.clientY - box.top}px`);
    dot.addEventListener('animationend', () => dot.remove());
    el.append(dot);
  });
});

// 灰色占位塊：播放器載入後就拿掉
document.querySelectorAll('.cols iframe, .clip iframe').forEach((frame) => {
  frame.classList.add('loading');
  frame.addEventListener('load', () => frame.classList.remove('loading'), { once: true });
});

// 邊框流光：標出剛點的那首歌（播放器在別的網站裡，只能從焦點判斷點了哪一個）
let watch;
function markSong() {
  const song = document.activeElement?.closest?.('.cols li');
  if (!song || song.classList.contains('picked')) return;
  music.querySelector('.picked')?.classList.remove('picked');
  song.classList.add('picked');
}
addEventListener('blur', () => { clearInterval(watch); watch = setInterval(markSong, 250); });
addEventListener('focus', () => clearInterval(watch));
