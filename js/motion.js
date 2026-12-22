// Движение и состояния сайта. Только для index.html: в админке страницы остаются спокойными.
// Настройка: выбор посетителя (кнопка в подвале или ?motion=1 / ?motion=0), а без него системная.
(function () {
  const root = document.documentElement, mq = matchMedia('(prefers-reduced-motion:reduce)'), KEY = 'vp-motion';
  let pref = null;
  try { pref = localStorage.getItem(KEY); } catch {}
  const asked = new URLSearchParams(location.search).get('motion');
  if (asked === '1' || asked === '0') save(asked === '1' ? 'on' : 'off');
  function save(v) { pref = v; try { localStorage.setItem(KEY, v); } catch {} }
  const on = () => pref ? pref === 'on' : !mq.matches;
  const apply = () => { root.dataset.motion = on() ? 'on' : 'off'; };
  apply(); mq.addEventListener('change', () => { apply(); label(); });

  // Смена состояния через View Transitions. Без поддержки или без анимаций меняется сразу.
  let turn = 0;
  function swap(fn, kind, btn) {
    if (!on() || !document.startViewTransition || document.hidden) return fn();
    const my = ++turn, box = btn?.closest('.shop');
    const name = () => box?.querySelectorAll('.card').forEach((e, n) => { e.style.viewTransitionName = 'item-' + n; });
    if (btn) { const r = btn.getBoundingClientRect(); root.style.setProperty('--x', r.left + r.width / 2 + 'px'); root.style.setProperty('--y', r.top + r.height / 2 + 'px'); }
    root.dataset.vt = kind; name();
    const t = document.startViewTransition(() => { fn(); });
    t.ready.catch(() => {});
    t.finished.catch(() => {}).finally(() => {
      box?.querySelectorAll('.card').forEach(e => { e.style.viewTransitionName = ''; });
      if (my === turn) delete root.dataset.vt;
    });
  }

  // Переход между страницами: картинка карточки вырастает в обложку кейса и обратно.
  const cardPic = (host, id) => host.querySelector(`.card a.more[href="#${CSS.escape(id)}"]`)?.closest('.card').querySelector('.set');
  const cover = host => host.querySelector('.chero figure');
  function page(host, from, to, draw) {
    if (from === null || !on() || !document.startViewTransition || document.hidden) return draw();
    const my = ++turn, tag = e => { if (e) e.style.viewTransitionName = 'cover'; };
    root.dataset.vt = 'page';
    tag(from === 'home' ? cardPic(host, to) : to === 'home' ? cover(host) : null);
    let end;
    const t = document.startViewTransition(() => { draw(); end = from === 'home' ? cover(host) : to === 'home' ? cardPic(host, from) : null; tag(end); });
    t.ready.catch(() => {});
    t.finished.catch(() => {}).finally(() => { if (end) end.style.viewTransitionName = ''; if (my === turn) delete root.dataset.vt; });
  }

  // Числа считаются один раз, когда впервые попали на экран
  function count(e) {
    const text = e.textContent, m = text.match(/^([+−-]?)(\d+)(%?)$/); if (!m) return;
    const t0 = performance.now(), goal = +m[2];
    (function tick(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / 900));
      e.textContent = k < 1 && on() ? m[1] + Math.round(goal * (1 - (1 - k) ** 4)) + m[3] : text;
      if (k < 1 && on() && e.isConnected) requestAnimationFrame(tick);
    })(t0);
  }
  // Шторка «до и после» сама показывает, что её можно двигать
  function hint(c) {
    const inp = c.querySelector('input'); let stop = false; const t0 = performance.now();
    ['pointerdown', 'keydown'].forEach(n => inp.addEventListener(n, () => { stop = true; }, { once: true }));
    (function tick(t) {
      if (stop || !c.isConnected) return;
      const k = Math.min(1, Math.max(0, (t - t0) / 1800)), v = 50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k * .4);
      inp.value = v; c.style.setProperty('--p', v + '%'); if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }

  // Чат в телефоне: набрать сообщение, отправить, дождаться ответа. Повтор при наведении.
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function chat(p) {
    if (p.busy || !on()) return; p.busy = true;
    const txt = p.querySelector('.txt'), msg = p.querySelector('.me span').textContent, live = () => p.isConnected && on();
    const rest = () => { delete p.dataset.step; delete p.dataset.press; delete p.dataset.text; txt.textContent = ''; p.busy = false; };
    txt.textContent = ''; p.dataset.step = 'type'; await wait(700);
    for (const ch of msg) { if (!live()) return rest(); p.dataset.text = ''; txt.textContent += ch; const key = p.querySelector(`.kb [data-k="${/[а-яё ]/i.test(ch) ? ch.toLowerCase().replace('ё', 'е') : '-'}"]`); key?.classList.add('hit'); await wait(/[.,!?]/.test(ch) ? 190 : 34); if (key) setTimeout(() => key.classList.remove('hit'), 70); }
    await wait(450); p.dataset.press = ''; await wait(160); delete p.dataset.press;
    if (!live()) return rest();
    delete p.dataset.text; txt.textContent = ''; p.dataset.step = 'sent'; await wait(800);
    if (!live()) return rest();
    p.dataset.step = 'wait'; await wait(1700);
    if (!live()) return rest();
    p.dataset.step = 'done'; p.busy = false;
  }
  document.addEventListener('mouseover', e => { const p = e.target.closest?.('.tgp'); if (p && p.dataset.step === 'done' && !p.contains(e.relatedTarget)) chat(p); });

  // Первый экран: три курсора собирают главную, затем поиск ведёт в каталог. Дальше пауза, части разлетаются, и всё идёт по кругу.
  // Шаг: имя, пауза после него, куда идут курсоры a, b, d (null: спрятать), нажатие в конце
  const BUILD = [
    ['', 500, { a: [4, 4], b: [860, -130], d: [330, 1118] }],
    ['frame', 760, { a: [1432, 198] }],
    ['head', 780, { a: [130, -190], b: [790, 84], d: [410, 164] }],
    ['logo', 700, { a: [220, 90], b: [1290, -220], d: [1000, 1290] }],
    ['hero', 820, { a: [300, 900], b: [1280, 90], d: [730, 440] }],
    ['cards', 850, { a: [300, 780], b: null, d: null }],
    ['live', 900, { a: [780, 84] }, 1],
    ['focus', 200, {}], ['type'],
    ['pick', 940, { a: [760, 136] }, 1],
    ['cat', 900, { a: [604, 502] }, 1],
    ['like', 1300, {}], ['phone', 900, { a: null }], ['done', 0, {}]];
  const steps = BUILD.map(s => 's-' + s[0]).concat('s-list', 's-mark');
  function clear(p) { p.classList.remove('run', 'back', 'fly', ...steps); p.querySelectorAll('.mc').forEach(m => { m.removeAttribute('style'); m.classList.remove('off', 'hit'); }); p.querySelector('.qf span').textContent = ''; cool(p); }
  function start(p) { clear(p); p.classList.add('run'); aim(p, BUILD[0][2]); }
  function aim(p, to) { for (const [k, at] of Object.entries(to || {})) { const m = p.querySelector('.m' + k); m.classList.toggle('off', !at); if (at) { m.style.setProperty('--x', at[0]); m.style.setProperty('--y', at[1]); } } }
  // Возврат: каталог сменяется собранной главной, курсор обводит её рамкой, и все части разом разлетаются на исходные места
  // Скрытый курсор переставляется без движения, потом проявляется уже на месте
  function put(p, k, at) {
    const m = p.querySelector('.m' + k); m.classList.add('off'); m.style.setProperty('transition', 'none', 'important');
    m.style.setProperty('--x', at[0]); m.style.setProperty('--y', at[1]); m.offsetWidth; m.style.removeProperty('transition'); m.offsetWidth;
  }
  async function scatter(p) {
    const alive = async ms => { await wait(ms); return p.isConnected && on(); };
    p.classList.add('back'); p.classList.remove('s-live', 's-focus', 's-list', 's-pick', 's-cat', 's-like', 's-phone', 's-done');
    p.querySelector('.qf span').textContent = ''; cool(p); put(p, 'a', [-36, -30]);
    if (!await alive(300)) return false;
    aim(p, { a: [-36, -30] });
    if (!await alive(320)) return false;
    p.classList.add('s-mark'); aim(p, { a: [1476, 960] });
    if (!await alive(820)) return false;
    p.classList.add('fly'); p.classList.remove(...steps); aim(p, { ...BUILD[0][2], a: null });
    if (!await alive(900)) return false;
    put(p, 'a', BUILD[0][2].a); p.classList.remove('back', 'fly'); aim(p, BUILD[0][2]);
    return alive(150);
  }
  // Подсказка подсвечена ровно тогда, когда на ней кончик курсора
  function hover(p, ms) {
    const tip = p.querySelector('.ma'), rows = [...p.querySelectorAll('.dd li')], end = performance.now() + ms;
    (function f() {
      if (!p.classList.contains('s-pick')) return;
      const { x, y } = tip.getBoundingClientRect();
      rows.forEach(r => { const b = r.getBoundingClientRect(); r.classList.toggle('hot', x >= b.left && x <= b.right && y >= b.top && y < b.bottom); });
      if (performance.now() < end) requestAnimationFrame(f);
    })();
  }
  const cool = p => p.querySelectorAll('.dd .hot').forEach(r => r.classList.remove('hot'));
  // Один проход сборки. false: сцену убрали со страницы или выключили анимации
  async function play(p) {
    for (const [s, ms, to, press] of BUILD) {
      if (!p.isConnected || !on()) return false;
      if (s === 'type') { const q = p.querySelector('.qf span'); for (const ch of 'iPhone') { q.textContent += ch; if (q.textContent.length === 3) p.classList.add('s-list'); await wait(105); } await wait(250); continue; }
      if (s) p.classList.add('s-' + s);
      aim(p, to); if (s === 'pick') hover(p, ms); await wait(ms);
      // Отклик начинается в момент нажатия, курсор отпускает кнопку чуть позже
      if (press) { const m = p.querySelector('.ma'); m.classList.add('hit'); setTimeout(() => m.classList.remove('hit'), 170); await wait(80); }
    }
    return true;
  }
  // Готовый вид держится HOLD мс, только пока сцену видно. Вне экрана, в другой вкладке и под другой миниатюрой цикл ждёт
  const HOLD = 2500;
  const visible = p => p.seen && !document.hidden && getComputedStyle(p).visibility !== 'hidden';
  async function hold(p) {
    for (let t = 0; t < HOLD; t = visible(p) ? t + 100 : 0) { await wait(100); if (!p.isConnected || !on()) return false; }
    return true;
  }
  async function build(p) {
    if (p.busy || !on()) return; p.busy = true; start(p);
    await Promise.all([...p.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
    while (await play(p) && await hold(p) && await scatter(p));
    clear(p); p.busy = false;
  }

  let io, spy;
  function after(host, first) {
    io?.disconnect(); spy?.disconnect();
    const site = host.querySelector('.site');
    io = new IntersectionObserver(list => list.forEach(({ target: e, isIntersecting: seen }) => {
      if (e.matches('.lapbox')) return e.classList.toggle('away', !seen);
      if (e.matches('.dk')) { e.seen = seen; if (seen) build(e); return; }
      if (!seen) return;
      io.unobserve(e);
      if (e.matches('.set')) e.classList.remove('wait'); else if (!on()) return; else if (e.matches('.tgp')) chat(e); else if (e.matches('.cmp')) hint(e); else count(e);
    }), { threshold: .25 });
    host.querySelectorAll('.lapbox, .nums strong, .metric strong, .price strong, .cmp, .tgp, .dk').forEach(e => io.observe(e));
    host.querySelectorAll('.card .set, .offer .set').forEach(e => { if (e.getBoundingClientRect().top > innerHeight * .9) e.classList.add('wait'); io.observe(e); });
    if (on()) host.querySelectorAll('.tgp').forEach(p => { p.dataset.step = 'type'; });
    if (on()) host.querySelectorAll('.dk').forEach(start);
    if (first && on()) { site.classList.add('intro'); setTimeout(() => site.classList.remove('intro'), 1600); }

    // Какой раздел сейчас на экране
    const links = [...host.querySelectorAll('.nav nav a')];
    spy = new IntersectionObserver(list => list.forEach(x => {
      const a = links.find(l => l.hash === '#' + x.target.id); if (!a) return;
      if (x.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }), { rootMargin: '-45% 0px -54% 0px' });
    links.forEach(l => { const s = document.getElementById(l.hash.slice(1)); if (s) spy.observe(s); });

    // Загрузка и ошибка картинок
    host.querySelectorAll('.set > img, .pic > img').forEach(i => { if (!i.complete) i.parentElement.classList.add('loading'); else if (!i.naturalWidth) fail(i); });
    const foot = host.querySelector('.foot .w'), b = document.createElement('button');
    b.type = 'button'; b.className = 'motion'; b.addEventListener('click', () => { save(on() ? 'off' : 'on'); apply(); label(); if (!on()) host.querySelectorAll('.tgp').forEach(p => { delete p.dataset.step; }); if (!on()) host.querySelectorAll('.dk').forEach(clear); });
    foot.append(b); label(); stuck();
  }
  function label() { const b = document.querySelector('.motion'); if (b) { b.textContent = on() ? 'Выключить анимации' : 'Включить анимации'; } }

  function fail(i) {
    const p = i.parentElement; p.classList.remove('loading', 'wait'); if (p.classList.contains('fail')) return;
    p.classList.add('fail');
    const d = document.createElement('div'); d.className = 'failmsg'; d.innerHTML = '<p>Картинка не загрузилась</p><button type="button">Загрузить ещё раз</button>';
    d.querySelector('button').addEventListener('click', e => { e.stopPropagation(); d.remove(); p.classList.remove('fail'); p.classList.add('loading'); const u = i.src; i.src = ''; i.src = u; });
    p.append(d);
  }
  const watched = i => i.tagName === 'IMG' && i.parentElement?.matches('.set, .pic');
  document.addEventListener('load', e => { if (e.target.tagName && watched(e.target)) e.target.parentElement.classList.remove('loading'); }, true);
  document.addEventListener('error', e => { if (e.target.tagName && watched(e.target)) fail(e.target); }, true);

  const stuck = () => document.querySelector('.site .nav')?.classList.toggle('stuck', scrollY > 8);
  addEventListener('scroll', stuck, { passive: true });

  // Мокап на первом экране едва заметно сдвигается за курсором
  const hero = e => e.target.closest?.('.gal figure')?.querySelector(':scope > img');
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !on()) return; const i = hero(e); if (!i) return;
    const r = i.parentElement.getBoundingClientRect();
    i.style.translate = `${((e.clientX - r.left) / r.width - .5) * 10}px ${((e.clientY - r.top) / r.height - .5) * 7}px`;
  }, { passive: true });
  addEventListener('pointerout', e => { const i = hero(e); if (i && !i.parentElement.contains(e.relatedTarget)) i.style.translate = ''; }, { passive: true });

  window.Motion = { on, swap, page, after };
})();
