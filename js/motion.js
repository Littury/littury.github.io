// Движение и состояния сайта. Только для index.html: в админке страницы остаются спокойными.
// Анимации включены всегда. Исключение одно: в системе посетителя включено «уменьшить движение».
(function () {
  const root = document.documentElement, mq = matchMedia('(prefers-reduced-motion:reduce)');
  try { localStorage.removeItem('vp-motion'); } catch {} // выбор из старой кнопки больше не действует
  const on = () => !mq.matches;
  const apply = () => { root.dataset.motion = on() ? 'on' : 'off'; };
  apply(); mq.addEventListener('change', apply);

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
    if (from !== null && to !== 'home' && to !== '404' && on() && !document.hidden) {
      const r = (from === 'home' ? cardPic(host, to) : host.querySelector('.nextc'))?.getBoundingClientRect(); turn++;
      draw(); return open(host, r);
    }
    if (from === null || !on() || !document.startViewTransition || document.hidden) return draw();
    // На телефоне картинка едет, только если она рядом с экраном. Издалека просто плавная смена, без полёта через всю страницу
    const near = e => { if (innerWidth > 760) return true; const r = e.getBoundingClientRect(); return r.bottom > -innerHeight * .25 && r.top < innerHeight * .9; };
    const my = ++turn, tag = e => { if (e && near(e)) e.style.viewTransitionName = 'cover'; };
    root.dataset.vt = 'page';
    tag(from === 'home' ? cardPic(host, to) : to === 'home' ? cover(host) : null);
    let end;
    const t = document.startViewTransition(() => { draw(); end = from === 'home' ? cover(host) : to === 'home' ? cardPic(host, from) : null; tag(end); });
    t.ready.catch(() => {});
    t.finished.catch(() => {}).finally(() => { if (end) end.style.viewTransitionName = ''; if (my === turn) delete root.dataset.vt; });
  }

  // Чат в телефоне: набрать сообщение, отправить, дождаться ответа. Повтор при наведении.
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // Строки считаем по готовому сообщению: перенос стоит на своём месте сразу, и слово не прыгает на новую строку посреди набора
  function wrapped(p, txt, msg) {
    const had = 'text' in p.dataset; p.dataset.text = ''; txt.textContent = msg;
    const node = txt.firstChild, r = document.createRange(), out = [...msg]; let top = null, gap = -1;
    for (let i = 0; i < msg.length; i++) {
      if (msg[i] === '\n') { top = null; gap = -1; continue; } // свой перенос в тексте остаётся как есть
      if (/\s/.test(msg[i])) { if (msg[i] === ' ') gap = i; continue; }
      r.setStart(node, i); r.setEnd(node, i + 1); const y = r.getBoundingClientRect().top;
      if (top !== null && y - top > 4 && gap > 0) out[gap] = '\n';
      if (top === null || y - top > 4) top = y;
    }
    txt.textContent = ''; if (!had) delete p.dataset.text;
    return out;
  }
  async function chat(p) {
    if (p.busy || !on()) return; p.busy = true;
    const txt = p.querySelector('.txt'), msg = p.querySelector('.me span').textContent, live = () => p.isConnected && on();
    const rest = () => { delete p.dataset.step; delete p.dataset.press; delete p.dataset.text; txt.textContent = ''; p.busy = false; };
    txt.textContent = ''; p.dataset.step = 'type'; await wait(700);
    if (!live()) return rest();
    for (const ch of wrapped(p, txt, msg)) { if (!live()) return rest(); p.dataset.text = ''; txt.textContent += ch; const key = p.querySelector(`.kb [data-k="${/[a-zа-яё ]/i.test(ch) ? ch.toLowerCase().replace('ё', 'е') : '-'}"]`); key?.classList.add('hit'); await wait(/[.!?]/.test(ch) ? 340 : ch === ',' ? 200 : /\s/.test(ch) ? 95 : 44 + Math.random() * 26); if (key) setTimeout(() => key.classList.remove('hit'), 90); // тот же темп, что у заголовков, с паузами после слов и знаков
      }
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
  // Сборка проходит один раз и остаётся готовой. Повтор: нажать на первую миниатюру
  async function build(p) {
    if (p.busy || p.did || !on()) return; p.busy = p.did = true; start(p);
    await Promise.all([...p.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
    if (!await play(p)) clear(p);
    p.busy = false;
  }
  document.addEventListener('click', e => { const b = e.target.closest?.('.thumbs .own'), p = b?.closest('.gal').querySelector('.dk'); if (p && !p.busy) { p.did = false; build(p); } });

  // Курсор «Влас». Один жест на весь сайт: подошёл, взял, поставил, отпустил. Время и кривая тоже одни,
  // те же, что у сборки на первом экране (--go в motion.css). Рамка видна, только пока блок в руке.
  const T = { reach: 320, carry: 640, rest: 180 }, GRIP = [.82, .86];
  // Стороны, с которых приезжают карточки: справа, слева, сверху. Жест один, меняются только сторона и край, за который держит курсор
  const SIDES = [{ from: [104, 36], grip: [.82, .86] }, { from: [-104, 36], grip: [.18, .86] }, { from: [0, -112], grip: [.5, .12] }], BELOW = { from: [0, 150], grip: GRIP };
  let hand = null; const done = new Set(); // что уже стоит: при возврате на страницу не повторяем
  const mix = (a, b, t) => a + (b - a) * t;
  const go = (() => { // cubic-bezier(.45,0,.15,1)
    const f = (p1, p2, t) => 3 * p1 * t * (1 - t) ** 2 + 3 * p2 * t * t * (1 - t) + t ** 3;
    return x => { if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1; let a = 0, b = 1, t = x; for (let i = 0; i < 18; i++) { f(.45, .15, t) < x ? a = t : b = t; t = (a + b) / 2; } return f(0, 1, t); };
  })();
  function tween(h, ms, fn, curve = go) {
    return new Promise(ok => {
      const t0 = performance.now();
      (function f() {
        const k = h.skip || !h.page.isConnected ? 1 : Math.min(1, (performance.now() - t0) / ms);
        fn(curve(k)); k < 1 ? requestAnimationFrame(f) : ok();
      })();
    });
  }
  function makeHand(host) {
    const page = host.querySelector('.page'), el = document.createElement('div'), fr = document.createElement('div'); let x = 0, y = 0;
    el.className = 'mc hand off'; fr.className = 'frm'; [el, fr].forEach(e => e.setAttribute('aria-hidden', 'true'));
    el.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 2.500l16.500 7.300-7.200 2.500-3 7.200z"/></svg><b></b>';
    el.lastChild.textContent = host.querySelector('.logo').textContent.trim().split(/\s+/)[0];
    fr.innerHTML = '<i></i><i></i><i></i><i></i>'; page.append(fr, el);
    const h = { page, skip: false, queue: [], busy: false,
      // координаты внутри страницы: курсор прокручивается вместе с ней
      box(e) { const a = e.getBoundingClientRect(), p = page.getBoundingClientRect(); return { x: a.left - p.left, y: a.top - p.top, w: a.width, h: a.height }; },
      at(nx, ny) { x = nx; y = ny; el.style.transform = `translate(${x}px,${y}px)`; el.classList.toggle('flip', x > page.clientWidth - el.lastChild.offsetWidth - 18); },
      pos: () => [x, y],
      show(v) { el.classList.toggle('off', !v); },
      hidden: () => el.classList.contains('off'),
      frame(b) { fr.classList.toggle('on', !!b); if (b) fr.style.cssText = `transform:translate(${b.x}px,${b.y}px);width:${b.w}px;height:${b.h}px`; },
      go(nx, ny, ms = T.reach) { const a = x, b = y; return tween(h, ms, k => h.at(mix(a, nx, k), mix(b, ny, k))); },
      rest: (ms = T.rest) => tween(h, ms, () => {}),
      async press() { el.classList.add('hit'); await h.rest(130); el.classList.remove('hit'); },
      async leave() { const [a, b] = [x, y]; h.show(false); await tween(h, 260, k => h.at(a + 14 * k, b + 22 * k)); }
    };
    return h;
  }
  // Положение содержимого внутри места: само место (пунктир) не двигается
  const pose = (e, dx, dy, o) => { e.style.setProperty('--dx', dx + 'px'); e.style.setProperty('--dy', dy + 'px'); e.style.setProperty('--o', o); };
  const placed = e => { e.classList.remove('slot', 'held'); ['--dx', '--dy', '--o'].forEach(n => e.style.removeProperty(n)); };
  // e: место, что: блок внутри него. Курсор приносит блок и ставит в место
  async function bring(h, e, what, { from, grip }, frame = true) {
    pose(e, ...from, 0); const end = h.box(what); end.x -= from[0]; end.y -= from[1];
    const gx = end.x + end.w * grip[0], gy = Math.min(end.y + end.h * grip[1], h.box(e).y + h.box(e).h - 26);
    if (h.hidden()) h.at(gx + from[0] + Math.sign(from[0]) * 60, gy + from[1] + (Math.sign(from[1]) || 1) * 60);
    h.show(true); e.classList.add('held');
    // Пока курсор подходит, блок проявляется: берёт он уже видимое
    const [sx, sy] = h.pos();
    await tween(h, T.reach, k => { pose(e, ...from, Math.min(1, k * 1.6)); h.at(mix(sx, gx + from[0], k), mix(sy, gy + from[1], k)); });
    await tween(h, T.carry, k => {
      const d = 1 - k, x = from[0] * d, y = from[1] * d; pose(e, x, y, 1);
      h.at(gx + x, gy + y); if (frame) h.frame({ ...end, x: end.x + x, y: end.y + y });
    });
    h.frame(null); placed(e); await h.press();
  }
  const SCENES = {
    // Кейсы: курсор раскладывает работы по местам
    card: (h, e, n) => bring(h, e, e.firstElementChild, SIDES[n % SIDES.length]),
    // Контакты: ставит телефон, нажимает кнопку, и от этого начинается переписка
    async contact(h, e) {
      const btn = e.closest('.offer').querySelector('.end .btn'); await bring(h, e, e.querySelector('.tgp'), BELOW, false);
      const b = h.box(btn), r = btn.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 60) return;
      await h.go(b.x + b.w * .7, b.y + b.h * .62, T.carry); btn.classList.add('push'); await h.press(); btn.classList.remove('push');
    },
    // До и после: берёт ползунок и показывает, что его можно двигать
    async compare(h, c) {
      const inp = c.querySelector('input'), b = h.box(inp), stop = () => { h.skip = c.off = true; }, x = v => b.x + 9 + (b.w - 18) * v / 100;
      ['pointerdown', 'keydown'].forEach(n => inp.addEventListener(n, stop, { once: true }));
      const put = v => { if (c.off) return; inp.value = v; c.style.setProperty('--p', v + '%'); h.at(x(v), b.y + b.h / 2); };
      if (h.hidden()) h.at(x(50) + 60, b.y + 70);
      h.show(true); await h.go(x(50), b.y + b.h / 2); await h.press();
      for (const [p, q] of [[50, 26], [26, 74], [74, 50]]) await tween(h, T.carry, k => put(mix(p, q, k)));
      h.skip = false;
    }
  };
  let sio, onScroll, onFocus;
  function stage(host, chats) {
    sio?.disconnect(); if (hand) hand.skip = true; hand = null; removeEventListener('scroll', onScroll); removeEventListener('focusin', onFocus); removeEventListener('beforeprint', onScroll);
    if (!on()) return chats();
    const h = hand = makeHand(host), where = location.pathname + location.hash.replace(/^#(cases|about|contact)$/, '') + '|';
    const jobs = [...host.querySelectorAll('.cards .card')].map((c, n) => ({ watch: c, e: c.querySelector('.badge')?.parentElement, run: SCENES.card, n, key: 'card' + n })).filter(j => j.e);
    host.querySelectorAll('.cmp').forEach((c, n) => jobs.push({ watch: c.querySelector('input'), e: c, run: SCENES.compare, key: 'cmp' + n, still: true }));
    const of = host.querySelector('.offer .set'); if (of?.querySelector('.tgp')) jobs.push({ watch: of, e: of, run: SCENES.contact, key: 'chat', end: chats });
    const finish = j => { if (j.ok) return; j.ok = true; done.add(where + j.key); if (!j.still) placed(j.e); j.end?.(); };
    let live = jobs.filter(j => {
      if (done.has(where + j.key) || (!j.still && j.watch.getBoundingClientRect().top < innerHeight * .8)) { finish(j); return false; }
      if (!j.still) { j.e.classList.add('slot'); pose(j.e, 0, 0, 0); }
      j.watch.job = j; return true;
    });
    async function next() {
      if (h.busy) return; h.busy = true;
      while (h.queue.length && h.page.isConnected) {
        const j = h.queue.shift(); if (j.ok) continue;
        const r = j.watch.getBoundingClientRect();
        if (r.bottom > 90 && r.top < innerHeight) { j.now = true; await j.run(h, j.e, j.n); }
        finish(j);
      }
      h.frame(null); h.busy = false; await wait(T.rest); if (!h.busy && !h.hidden()) h.leave();
    }
    sio = new IntersectionObserver(es => { es.forEach(x => { if (x.isIntersecting) { sio.unobserve(x.target); h.queue.push(x.target.job); } }); next(); }, { rootMargin: '0px 0px -18% 0px', threshold: .12 });
    live.forEach(j => sio.observe(j.watch)); h.wake = next;
    // Проскроллили мимо, пришли клавиатурой или печатают страницу: блок сразу на месте
    onScroll = e => { live = live.filter(j => !j.ok); live.forEach(j => { if (!j.now && (e?.type === 'beforeprint' || j.watch.getBoundingClientRect().bottom < 0)) finish(j); }); };
    onFocus = e => live.forEach(j => { if (!j.now && !j.still && j.watch.closest('.card, .offer')?.contains(e.target)) finish(j); });
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('focusin', onFocus); addEventListener('beforeprint', onScroll);
  }

  // Печать по буквам. Сам текст не меняется, его открывает маска, поэтому переносы известны заранее и слова не прыгают
  function writer(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), e = el.getBoundingClientRect(), L = [], C = []; let top = -1e4, at = 0;
    for (; w.nextNode(); at += w.currentNode.length) for (let i = 0; i < w.currentNode.length; i++) {
      r.setStart(w.currentNode, i); r.setEnd(w.currentNode, i + 1); const c = r.getBoundingClientRect(); if (!c.height) continue;
      if (c.top - top > c.height * .5) { L.push({ t: c.top - e.top, h: c.height }); top = c.top; }
      C.push({ l: L.length - 1, x: c.right - e.left, i: at + i });
    }
    const pad = 14, mb = parseFloat(getComputedStyle(el).marginBottom); // запас снизу, чтобы маска не срезала хвосты букв
    el.style.paddingBottom = pad + 'px'; el.style.marginBottom = mb - pad + 'px';
    const css = (n, v) => { el.style.setProperty('-webkit-' + n, v); el.style.setProperty(n, v); };
    let cur = { x: 0, y: L[0].t, h: L[0].h };
    return { chars: C.length, count: n => C.filter(c => c.i < n).length, w: Math.max(...C.map(c => c.x)), h: e.height,
      upto(n) {
        const c = C[Math.min(n, C.length) - 1], i = c ? c.l : 0, x = c ? c.x : 0, cut = n => L[n].t + L[n].h * .07, t = i ? cut(i) : -4, b = L[i + 1] ? cut(i + 1) : e.height + pad; // граница строк чуть ниже верха следующей: хвосты g, у, р целы
        css('mask-image', 'linear-gradient(#000 0 0),linear-gradient(#000 0 0)'); css('mask-repeat', 'no-repeat');
        css('mask-size', `100% ${Math.max(0, t)}px,${x}px ${b - t}px`); css('mask-position', `0 0,0 ${t}px`);
        cur = { x, y: L[i].t, h: L[i].h };
      },
      caret: () => cur,
      end() { ['mask-image', 'mask-size', 'mask-position', 'mask-repeat'].forEach(n => { el.style.removeProperty('-webkit-' + n); el.style.removeProperty(n); }); el.style.paddingBottom = el.style.marginBottom = ''; } };
  }
  // Открытие кейса: тот же жест. Курсор ставит обложку, нажимает на место заголовка: появляется текстовый фрейм, курсор уходит, заголовок печатается сам
  async function open(host, r) {
    const h = hand, box = host.querySelector('.chero'), fig = box?.querySelector('figure'); if (!h || !fig) return;
    const head = box.querySelector('h1'), t = writer(head), stop = () => { h.skip = true; anims.forEach(a => a.finish()); }, evs = ['pointerdown', 'wheel', 'touchmove', 'keydown'];
    const show = (es, o) => [...es].map(e => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out', fill: 'backwards', ...o }));
    const late = show(box.querySelectorAll('.cols, .more'), { duration: 700 }), anims = [...late, ...show(box.querySelectorAll('.back')), ...show(host.querySelectorAll('main > section:not(:first-child)'), { delay: T.carry })]; late.forEach(a => a.pause());
    evs.forEach(n => addEventListener(n, stop, { passive: true })); h.busy = true; t.upto(0);
    const c = fig.getBoundingClientRect(), b = h.box(fig), k0 = r ? Math.min(1.1, r.width / c.width) : .9;
    const dx = (r ? r.left + r.width / 2 : innerWidth / 2) - (c.left + c.width / 2), dy = Math.max(-c.height * .6, Math.min(innerHeight * .55, (r ? r.top + r.height / 2 : innerHeight) - (c.top + c.height / 2)));
    fig.classList.add('flying');
    const put = k => { const d = 1 - k, s = mix(1, k0, d), w = b.w * s, hh = b.h * s, x = b.x + b.w / 2 + dx * d - w / 2, y = b.y + b.h / 2 + dy * d - hh / 2;
      fig.style.transform = k < 1 ? `translate(${dx * d}px,${dy * d}px) scale(${s})` : ''; h.frame({ x, y, w, h: hh }); h.at(x + w * GRIP[0], y + hh * GRIP[1]); };
    put(0); h.show(true); await h.rest(90); await tween(h, T.carry, put); fig.style.transform = ''; fig.classList.remove('flying'); h.frame(null); await h.press();
    // Нажатие ставит текстовый фрейм с кареткой, дальше текст печатается по буквам
    const e0 = h.box(head), f = { x: e0.x - 8, y: e0.y - 6, w: Math.min(t.w + 18, h.page.clientWidth - e0.x - 4), h: t.h + 12 };
    const bar = document.createElement('div'), blink = () => { const c = t.caret(); bar.style.cssText = `transform:translate(${e0.x + c.x + 2}px,${e0.y + c.y}px);height:${c.h}px`; }; bar.className = 'bar-c'; bar.setAttribute('aria-hidden', 'true');
    await h.go(e0.x + 26, e0.y + t.caret().h * .55); await h.press();
    h.frame(f); h.page.append(bar); blink(); await h.rest(260); h.leave(); await h.rest(240); if (!h.skip) late.forEach(a => a.play());
    await tween(h, Math.max(1300, Math.min(2500, t.chars * 48)), k => { t.upto(Math.round(t.chars * k)); blink(); }, k => k);
    await h.rest(320);
    h.frame(null); bar.classList.add('off'); setTimeout(() => bar.remove(), 400);
    t.end(); evs.forEach(n => removeEventListener(n, stop)); h.skip = false; h.busy = false; await wait(T.rest); if (!h.busy) h.leave();
  }

  // Заголовок главной: курсор нажимает на него, хвост фразы стирается и печатается новый. Начало стоит на месте.
  // Один круг по фразам, в конце остаётся главная. Скринридер всё время слышит только её
  const SAY = { type: 52, erase: 24, hold: 2400 };
  async function say(host) { while (await round(host)) await wait(300); } // ширина окна изменилась: меряем заново и начинаем круг с начала
  async function round(host) {
    const h = hand, h1 = host.querySelector('h1[data-say]'), key = 'say' + location.pathname; if (!h || !h1 || done.has(key)) return;
    const main = h1.textContent, own = h1.innerHTML, list = [main, ...h1.dataset.say.split('\n').filter(Boolean)];
    let same = main.length; list.forEach(s => { let i = 0; while (i < same && s[i] === main[i]) i++; same = i; }); same = main.lastIndexOf(' ', same - 1) + 1; if (!same) return;
    const live = () => h1.isConnected && hand === h && on() && h1.clientWidth === width, width = h1.clientWidth;
    const seen = () => { const r = h1.getBoundingClientRect(); return !document.hidden && r.top > 60 && r.bottom < innerHeight; };
    const calm = async ms => { for (let t = 0; t < ms; t = seen() ? t + 100 : t) { await wait(100); if (!live()) return false; } return true; };
    const resized = () => h1.isConnected && hand === h && on() && h1.clientWidth !== width;
    // Заголовок не ждёт сборку слева. Пока она идёт, там уже есть курсор «Влас», поэтому второй не показываем
    const dk = host.querySelector('.dk');
    if (!await calm(1600)) return resized(); done.add(key);
    const line = document.createElement('span'); line.className = 'say'; line.setAttribute('aria-hidden', 'true'); h1.setAttribute('aria-label', main);
    let high = 0, wide = 0; h1.replaceChildren(line); // место под самую длинную фразу занято заранее, кнопки под заголовком не ездят
    list.forEach(s => { line.textContent = s; const r = document.createRange(); r.selectNodeContents(line); const b = r.getBoundingClientRect(); high = Math.max(high, line.offsetHeight); wide = Math.max(wide, b.width); });
    h1.style.minHeight = high + 'px'; line.textContent = main;
    const fr = h.page.querySelector('.frm').cloneNode(true), bar = document.createElement('div'); bar.className = 'bar-c off'; bar.setAttribute('aria-hidden', 'true'); h.page.append(fr, bar);
    const box = () => h.box(h1), caret = t => { const c = t.caret(), b = box(); bar.style.cssText = `transform:translate(${b.x + c.x + 2}px,${b.y + c.y}px);height:${c.h}px`; };
    const run = (t, from, to, ms) => tween({ page: h.page, get skip() { return !live(); } }, Math.abs(to - from) * ms, k => { t.upto(Math.round(mix(from, to, k))); caret(t); }, k => k);
    for (const next of [...list.slice(1), main]) {
      if (next !== list[1] && !await calm(SAY.hold)) break;
      let t = writer(line), n = t.count(same); t.upto(t.chars); const b = box(), c = t.caret();
      // Курсор приходит, если не занят расстановкой ниже
      if (!h.busy && !(innerWidth > 760 && dk?.busy)) { h.busy = true; if (h.hidden()) h.at(b.x + c.x + 70, b.y + c.y + c.h + 60); h.show(true); await h.go(b.x + Math.min(c.x + 4, b.w - 20), b.y + c.y + c.h * .6); await h.press(); h.busy = false; h.leave(); }
      fr.style.cssText = `transform:translate(${b.x - 8}px,${b.y - 6}px);width:${Math.min(wide + 20, h.page.clientWidth - b.x - 2)}px;height:${high + 12}px`; fr.classList.add('on'); caret(t); bar.classList.remove('off');
      await wait(360); await run(t, t.chars, n, SAY.erase); t.end(); if (!live()) break;
      line.textContent = next; t = writer(line); n = t.count(same); t.upto(n); caret(t); await wait(220); await run(t, n, t.chars, SAY.type); t.end();
      await wait(420); fr.classList.remove('on'); bar.classList.add('off'); if (h.queue.length) h.wake?.();
    }
    fr.remove(); bar.remove(); h1.innerHTML = own; h1.removeAttribute('aria-label'); h1.style.minHeight = '';
    if (resized()) { done.delete(key); return true; }
  }

  let io, spy;
  function after(host, first) {
    io?.disconnect(); spy?.disconnect();
    const site = host.querySelector('.site');
    io = new IntersectionObserver(list => list.forEach(({ target: e, isIntersecting: seen, intersectionRatio: part }) => {
      if (e.matches('.lapbox')) return e.classList.toggle('away', !seen);
      if (e.matches('.dk')) { if (seen && (innerWidth > 760 || part > .55)) build(e); return; // на телефоне заголовок выше: сборка ждёт, пока до неё долистают
      }
      if (!seen) return;
      io.unobserve(e);
      if (on() && e.matches('.tgp')) chat(e);
    }), { threshold: [.25, .6] });
    host.querySelectorAll('.lapbox, .dk').forEach(e => io.observe(e));
    if (on()) host.querySelectorAll('.tgp').forEach(p => { p.dataset.step = 'type'; });
    stage(host, () => host.querySelectorAll('.tgp').forEach(e => io.observe(e)));
    if (on()) host.querySelectorAll('.dk').forEach(start);
    if (first && on()) { site.classList.add('intro'); setTimeout(() => site.classList.remove('intro'), 1600); }

    if (on()) say(host);

    // Какой раздел сейчас на экране
    const links = [...host.querySelectorAll('.nav nav a')];
    spy = new IntersectionObserver(list => list.forEach(x => {
      const a = links.find(l => l.hash === '#' + x.target.id); if (!a) return;
      if (x.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }), { rootMargin: '-45% 0px -54% 0px' });
    links.forEach(l => { const s = document.getElementById(l.hash.slice(1)); if (s) spy.observe(s); });

    // Загрузка и ошибка картинок
    host.querySelectorAll('.set > img, .pic > img').forEach(i => { if (!i.complete) i.parentElement.classList.add('loading'); else if (!i.naturalWidth) fail(i); });
    stuck();
  }

  function fail(i) {
    const p = i.parentElement; p.classList.remove('loading', 'wait'); if (p.classList.contains('fail')) return;
    p.classList.add('fail');
    const d = document.createElement('div'); d.className = 'failmsg'; d.innerHTML = window.LANG === 'en' ? '<p>The image did not load</p><button type="button">Try again</button>' : '<p>Картинка не загрузилась</p><button type="button">Загрузить ещё раз</button>';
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
