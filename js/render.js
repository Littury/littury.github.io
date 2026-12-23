// Рендер сайта: один контент, четыре варианта визуала. Чистые функции возвращают HTML-строки.
(function (root) {
  // Служебные надписи: ключ русский, перевод берётся на английской версии (LANG задаёт страница)
  const LANG = root.LANG === 'en' ? 'en' : 'ru';
  const EN = {"Написать в Telegram": "Message on Telegram", "Резюме": "Resume", "Открыт к предложениям": "Open to offers", "Освобожусь через пару недель": "Available in a couple of weeks", "Сейчас занят": "Currently busy", "Смотреть": "View", "экраны проекта": "project screens", "экран проекта": "project screen", "Сборка сайта CloudGadgets на ноутбуке: шапка, поиск, баннер и карточки встают на места, затем поиск по слову iPhone открывает каталог": "The CloudGadgets site coming together on a laptop: header, search, banner and cards fall into place, then a search for iPhone opens the catalog", "CloudGadgets: главная на ноутбуке и каталог на телефоне": "CloudGadgets: home page on a laptop and catalog on a phone", "CloudGadgets на ноутбуке и телефоне": "CloudGadgets on a laptop and a phone", "Фильтр по тегам": "Filter by tag", "Вид списка": "List view", "Чат в Telegram. Сообщение:": "Telegram chat. Message:", "Ответ:": "Reply:", "в сети": "online", "печатает": "typing", "Сегодня": "Today", "Сообщение": "Message", "Пробел": "space", "Ноутбук: страница прокручивается сверху вниз": "Laptop: the page scrolls from top to bottom", "Ноутбук с сайтом CloudGadgets: главная прокручивается, затем открывается меню каталога": "Laptop with the CloudGadgets site: the home page scrolls, then the catalog menu opens", "Пауза": "Pause", "Запустить": "Play", "Меню CloudGadgets на двух телефонах": "CloudGadgets menu on two phones", "Такой страницы нет": "This page does not exist", "Ссылка устарела или в ней опечатка. Все кейсы собраны на главной.": "The link is outdated or has a typo. All cases are on the home page.", "Смотреть работы": "View work", "Скопировать ник": "Copy username", "Все работы": "All work", "Следующий кейс": "Next case", "Вид каталога": "Catalog view", "После редизайна": "After the redesign", "До редизайна": "Before the redesign", "Сравнить до и после": "Compare before and after", "До": "Before", "После": "After", "Работы": "Work", "О себе": "About", "Контакты": "Contact", "Разделы": "Sections", "Включить тёмную тему": "Switch to dark theme", "Включить светлую тему": "Switch to light theme", "К содержанию": "Skip to content", "Меню": "Menu", "Обновлено": "Updated", "Скопировано": "Copied", "Не вышло, скопируйте вручную": "Didn't work, please copy it manually", "на телефоне и планшете": "on a phone and tablet", "на компьютере и телефоне": "on desktop and phone", "Каталог, вид": "Catalog view:"};
  const T = s => LANG === 'en' ? EN[s] ?? s : s;

  const VARIANTS = [
    { id: 'listing', name: 'Карточка товара', idea: 'Вы сами как товар в хорошем магазине. Светло, просторно, без обводок.', theme: 'light', accent: '#2867e8' },
    { id: 'scene', name: 'Сцена', idea: 'Имя во всю ширину, экраны парят перед ним. Кейсы ложатся друг на друга, как слайды.', theme: 'dark', accent: '#2f6df0' },
    { id: 'window', name: 'Витрина', idea: 'Ваш интерфейс на всех устройствах сразу. У каждого кейса свой мокап и цвет.', theme: 'light', accent: '#e7432f' },
    { id: 'flow', name: 'Поток', idea: 'Одна гигантская фраза держится на экране, а работы проезжают поверх неё.', theme: 'light', accent: '#ff8fd0' }
  ];

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rich = s => esc(s).replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  const plain = s => String(s ?? '').replace(/\*/g, '');
  const lines = s => String(s ?? '').split('\n').map(x => x.trim()).filter(Boolean);
  const tags = s => String(s ?? '').split(',').map(x => x.trim()).filter(Boolean);
  const href = u => { u = String(u ?? '').trim(); return /^(https?:|mailto:|tel:|#)/i.test(u) || (u && !u.includes(':')) ? esc(u) : '#'; };
  const src = u => { u = String(u ?? '').trim(); return /^(https:\/\/|data:image\/(png|jpe?g|webp|gif);)/i.test(u) || (u && !u.includes(':')) ? esc(u) : ''; };
  const ext = u => /^https?:/i.test(String(u)) ? ' target="_blank" rel="noopener"' : '';
  const img = (u, alt, lazy = true) => src(u) ? `<img src="${src(u)}" alt="${esc(alt)}"${dim(u)}${lazy ? ' loading="lazy"' : ''}>` : '';
  // Размеры картинок: место под них занято заранее, и страница не прыгает при загрузке
  const DIM = {"avatar.jpg":[320,320],"cg-after.webp":[1240,1155],"cg-audit.webp":[1800,722],"cg-before.webp":[1240,1155],"cg-handoff.webp":[1200,862],"cg-page.webp":[1200,2934],"cg-r1.webp":[900,279],"cg-r2.webp":[900,279],"cg-r3.webp":[900,281],"d-cat.webp":[2880,1868],"d-home.webp":[2880,1868],"d-like.webp":[96,96],"d-phone.webp":[404,832],"d-toast.webp":[688,128],"f-after.webp":[1240,1155],"f-before.webp":[1240,1155],"f-form.webp":[1400,1010],"f-hero.webp":[2000,1000],"f-old.webp":[1800,840],"f-page.webp":[1200,4635],"f-places.webp":[1400,1010],"f-story.webp":[1400,1010],"g-item.webp":[1600,960],"g-menu.webp":[1600,960],"g-phones.webp":[1000,1010],"g-tablet.webp":[1000,1010],"m-contact.webp":[1400,1288],"m-duo.webp":[2000,1160],"m-fox.webp":[1500,1200],"m-hero.webp":[1600,1216],"m-menu.webp":[1500,1200],"m-phones.webp":[1500,1200],"m-trio.webp":[2000,1000],"me.jpg":[460,460],"memoryfox.jpg":[1280,704],"n-1.webp":[1400,1010],"n-2.webp":[1400,1010],"n-3.webp":[1400,1010],"n-card.webp":[1500,1200],"n-hero.webp":[1800,1010],"s-check.webp":[1400,1010],"s-filter.webp":[1400,1010],"v-list-s.webp":[1000,850],"v-list.webp":[1800,905],"v-tile-s.webp":[1000,850],"v-tile.webp":[1800,905]};
  const dim = u => { const d = DIM[String(u ?? '').split('/').pop()]; return d ? ` width="${d[0]}" height="${d[1]}"` : ''; };
  const h2 = b => b.title ? `<h2>${rich(b.title)}</h2>` : '';
  const dl = (list, cls = 'specs') => (list || []).length ? `<dl class="${cls}">${list.map(s => `<div><dt>${esc(s.k)}</dt><dd>${esc(s.v)}</dd></div>`).join('')}</dl>` : '';

  const nick = c => String(c.telegram ?? '').replace(/^@/, '');
  const tg = c => 'https://t.me/' + encodeURIComponent(nick(c));
  function cta(x) {
    const c = x.s.contacts;
    const resume = c.resume ? `<a class="btn ghost" href="${href(c.resume)}" target="_blank" rel="noopener">${T('Резюме')}</a>`
      : x.edit ? `<span class="btn ghost todo" title="Добавьте ссылку на резюме в разделе «Контакты». Пока её нет, на сайте этой кнопки не будет">Резюме</span>` : '';
    return `<div class="cta"><a class="btn" href="${tg(c)}" target="_blank" rel="noopener">${T('Написать в Telegram')}</a>${resume}</div>`;
  }
  // Статус в стиле наличия товара
  const STATUS = { open: T('Открыт к предложениям'), soon: T('Освобожусь через пару недель'), busy: T('Сейчас занят') };
  const stat = c => STATUS[c.status] ? `<p class="stat" data-st="${c.status}"><i></i>${esc(c.statusText || STATUS[c.status])}</p>` : '';
  const caseLink = i => i.link ? `<a class="more" href="${href(i.link)}"${ext(i.link)}>${esc(i.linkText || T('Смотреть'))}<span class="sr"> ${esc(i.name)}</span></a>` : '';
  const metric = i => i.metricLabel ? `<p class="metric"><strong>${esc(i.metric)}</strong> ${esc(i.metricLabel)}</p>` : '';
  const chips = i => lines(i.chips).length ? `<ul class="chips">${lines(i.chips).map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : '';
  const taglist = i => `<p class="tags">${tags(i.tags).map(t => `<span>${esc(t)}</span>`).join('')}</p>`;

  // Мокапы устройств: прозрачный фон, цвет под ними задаёт блок
  const ART = { bag: 'img/m-hero.webp', shop: 'img/m-trio.webp', duo: 'img/m-duo.webp', desk: 'img/m-contact.webp', menu: 'img/m-menu.webp' };
  const art = (b, k) => b.art?.[k] ?? ART[k];
  const hex = (c, d) => /^#[0-9a-f]{6}$/i.test(c || '') ? c : d;
  const SETS = ['#ff8a3d', '#b9b4ff', '#ff7d70', '#ffd34d', '#7fd3a8', '#8cc8ff'];
  const set = (i, n) => hex(i.color, SETS[n % SETS.length]);
  // Обложка кейса: мокап, если его нет, то экран, если нет и его, то название
  const stage = (i, n) => `<div class="set" style="--set:${set(i, n)}">${img(i.art, `${i.name}: ${T('экраны проекта')}`) || (src(i.image) ? `<span class="flat">${img(i.image, `${i.name}: ${T('экран проекта')}`)}</span>` : `<span class="noart">${esc(i.name)}</span>`)}</div>`;

  // Первый экран: главная CloudGadgets собирается из частей, потом оживают поиск и каталог. Шаги ведёт motion.js, без анимации виден готовый каталог
  const mouse = (k, name) => `<div class="mc ${k}"><svg viewBox="0 0 24 24"><path d="M4 2.500l16.500 7.300-7.200 2.500-3 7.200z"/></svg><b>${esc(name)}</b></div>`;
  const build = c => `<div class="dk" role="img" aria-label="${T('Сборка сайта CloudGadgets на ноутбуке: шапка, поиск, баннер и карточки встают на места, затем поиск по слову iPhone открывает каталог')}"><div class="lt" aria-hidden="true"><div class="cam">
      <div class="lidd"><div class="dsc"><img class="i1" src="img/d-home.webp" alt=""><div class="grd">${'<i></i>'.repeat(12)}</div><div class="hb"><u class="sp tn"></u></div>${['hd', 'k1', 'k2', 'k3'].map(k => `<u class="sp cd ${k}"></u>`).join('')}
        <div class="qf"><span></span></div><ul class="dd">${['iPhone 17 Pro Max', 'iPhone 16 Pro', 'iPhone 15', 'iPhone 13 Pro', 'iPhone XR'].map(t => `<li><b>iPhone</b>${t.slice(6)}</li>`).join('')}</ul>
        <div class="i2"><img src="img/d-cat.webp" alt=""><img class="lk" src="img/d-like.webp" alt=""><img class="tst" src="img/d-toast.webp" alt=""></div></div></div><div class="bs"></div>
      <div class="ov">${['pl', 'ps', 'pi', 'pc', 'pb'].map(k => `<u class="sp pz ${k}"></u>`).join('')}<div class="mq"></div>${mouse('mb', 'UX')}${mouse('md', 'UI')}${mouse('ma', String(c.name).split(/\s+/)[0])}</div>
      <img class="ip" src="img/d-phone.webp" alt=""></div></div></div>`;

  const heroes = {
    listing: (b, x) => `<div class="w prod"><div class="gal"><figure class="set" style="--set:#8cc8ff">${art(b, 'bag') === ART.bag ? build(x.s.contacts) : img(art(b, 'bag'), T('CloudGadgets: главная на ноутбуке и каталог на телефоне'), false)}<div class="shot" hidden></div></figure>
      <div class="thumbs"><button type="button" class="own" data-act="thumb" data-src="" aria-label="${T('CloudGadgets на ноутбуке и телефоне')}" aria-pressed="true">${img(art(b, 'bag'), '', false)}</button>${(b.images || []).slice(0, 4).map(p => `<button type="button" data-act="thumb" data-src="${src(p.src)}" data-alt="${esc(p.alt)}" aria-label="${esc(p.alt)}" aria-pressed="false">${img(p.src, '', false)}</button>`).join('')}</div></div>
      <div class="info">${stat(x.s.contacts)}<p class="who">${esc(b.who || x.s.contacts.name)}</p><h1${b.phrases ? ` data-say="${esc(b.phrases)}"` : ''}>${rich(b.short || b.title)}</h1>${b.price ? `<p class="price"><strong>${esc(b.price)}</strong><span>${esc(b.priceLabel)}</span></p>` : ''}${cta(x)}${dl(b.specs)}</div></div>`,
    scene: (b, x) => `<div class="w top"><h1>${rich(b.title)}</h1><div>${cta(x)}${dl(b.specs)}</div></div>
      <div class="stagepic"><p class="word" aria-hidden="true">${esc(b.word)}</p>${img(art(b, 'duo'), 'Десктопная и мобильная версии CloudGadgets', false)}</div>`,
    window: (b, x) => `<div class="w street"><div class="say"><p class="who">${esc(x.s.contacts.name)}</p><h1>${rich(b.title)}</h1>${cta(x)}</div>${img(art(b, 'shop'), 'CloudGadgets на планшете, ноутбуке и телефоне', false)}</div>${dl(b.specs, 'curb')}`,
    flow: (b, x) => `<div class="w"><div class="hold"><h1>${rich(b.title)}</h1>${cta(x)}</div><div class="drift">${(b.images || []).slice(0, 4).map(p => `<figure>${img(p.src, p.alt, false)}</figure>`).join('')}<figure class="obj">${img(art(b, 'bag'), 'CloudGadgets на ноутбуке и телефоне')}</figure></div>${dl(b.specs, 'facts')}</div>`
  };

  const card = (i, n) => `<article class="card" data-tags="${esc(tags(i.tags).join('|'))}"><div class="cover">${stage(i, n)}${i.status ? `<span class="badge">${esc(i.status)}</span>` : ''}</div><div class="body">${taglist(i)}<h3>${esc(i.name)}</h3><p class="q">${esc(i.title)}</p>${metric(i)}<p class="t">${esc(i.text)}</p>${chips(i)}${caseLink(i)}</div></article>`;
  const casesBy = {
    listing: (b, it) => {
      const kind = i => tags(i.tags)[0], all = [...new Set(it.map(kind).filter(Boolean))]; // фильтр только по первому тегу: так их мало
      const few = it.length < 5; // пока работ мало, фильтр и вид списка только мешают
      return `<div class="w">${h2(b)}<div class="shop">${few ? '' : `<div class="bar"><div class="filters" role="group" aria-label="${T('Фильтр по тегам')}"><button type="button" data-act="filter" data-tag="" aria-pressed="true">Все <span>${it.length}</span></button>${all.map(t => `<button type="button" data-act="filter" data-tag="${esc(t)}" aria-pressed="false">${esc(t)} <span>${it.filter(i => kind(i) === t).length}</span></button>`).join('')}</div>
      <div class="views" role="group" aria-label="${T('Вид списка')}"><button type="button" data-act="view" data-view="tile" aria-pressed="true">Плитка</button><button type="button" data-act="view" data-view="long" aria-pressed="false">Список</button></div></div>`}
      <div class="cards" data-view="tile">${it.map(card).join('')}</div></div></div>`;
    },
    window: (b, it) => `<div class="w">${h2(b)}<div class="shows">${it.map((i, n) => `<article class="show" style="--set:${set(i, n)}">${stage(i, n)}<div class="label"><h3>${esc(i.name)}</h3><p class="big">${esc(i.title)}</p>${metric(i)}<p class="t">${esc(i.text)}</p>${chips(i)}${caseLink(i)}</div></article>`).join('')}</div></div>`,
    flow: (b, it) => `<div class="w">${h2(b)}${it.map((i, n) => `<article class="run"><h3>${esc(i.name)}</h3>${stage(i, n)}<div class="under"><p class="big">${esc(i.title)}</p><div><p>${esc(i.text)}</p>${caseLink(i)}</div><div>${metric(i)}${chips(i)}</div></div></article>`).join('')}</div>`,
    any: (b, it) => `<div class="w">${h2(b)}<div class="cards">${it.map(card).join('')}</div></div>`
  };

  // Виды каталога: на каждый две картинки, широкая и для узкого экрана
  const MODES = [
    { name: 'Плитка', text: 'Крупное фото, цена и кнопка. По четыре товара в ряд на компьютере и планшете, по два на телефоне.', image: 'img/v-tile.webp', small: 'img/v-tile-s.webp' },
    { name: 'Список', text: 'Один товар в строке. На компьютере сразу видны экран, процессор, память и камера.', image: 'img/v-list.webp', small: 'img/v-list-s.webp' }
  ];

  // Чат в Telegram. Без анимации показан готовый разговор, набор сообщения запускает motion.js
  const ASK = 'Здравствуйте, Влас! Посмотрели кейс CloudGadgets. Нам нужен UI/UX-дизайнер, обсудим?', REPLY = 'Здравствуйте! Да, с удовольствием. Расскажете о задаче?';
  const KEYS = LANG === 'en' ? ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'] : ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю'];
  const chat = (b, c) => {
    const ask = b.ask || ASK, reply = b.reply || REPLY, ini = String(c.name).split(/\s+/).map(x => x[0]).join('').slice(0, 2);
    const i = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${x}>${d}</svg>`;
    return `<div class="tgp" role="img" aria-label="${T('Чат в Telegram. Сообщение:')} ${esc(ask.replace(/\n/g, ' '))} ${T('Ответ:')} ${esc(reply.replace(/\n/g, ' '))}"><div class="tgs" aria-hidden="true">
      <div class="tgbar"><span>9:41</span><em><svg viewBox="0 0 78 13" fill="currentColor"><rect y="8.500" width="3.200" height="4" rx=".9"/><rect x="4.900" y="6.500" width="3.200" height="6" rx=".9"/><rect x="9.800" y="3.700" width="3.200" height="8.800" rx=".9"/><rect x="14.700" y=".5" width="3.200" height="12" rx=".9"/><path transform="translate(24.500 .6)" d="M8.500 2.600c2.470 0 4.840.95 6.630 2.650.13.130.35.130.49 0l1.290-1.310a.36.36 0 000-.51 12.060 12.060 0 00-16.820 0 .36.36 0 000 .51l1.290 1.310c.14.130.36.130.49 0A9.600 9.600 0 018.500 2.600zm0 4.260c1.360 0 2.670.5 3.670 1.420.14.130.35.130.49-.01l1.290-1.310a.37.37 0 00-.01-.52 7.900 7.900 0 00-10.880 0 .37.37 0 00-.01.52l1.290 1.310c.13.140.35.140.49.01A5.400 5.400 0 018.500 6.860zm2.720 2.790a.35.35 0 01-.1.260l-2.370 2.400a.35.35 0 01-.5 0L5.880 9.910a.35.35 0 01.01-.52 4.100 4.100 0 015.230 0c.07.070.1.160.1.260z"/><rect x="48.500" y=".5" width="24" height="12" rx="3.800" fill="none" stroke="currentColor" opacity=".38"/><path d="M74 4.600v3.800c.8-.3 1.300-1.100 1.300-1.900s-.5-1.600-1.300-1.900z" opacity=".45"/><rect x="50" y="2" width="21" height="9" rx="2.500"/></svg></em></div>
      <div class="tgh"><span class="gl rnd">${i('<path d="M15 5l-7 7 7 7"/>', ' class="bk"')}</span><div class="gl tgn"><b>${esc(c.name)}</b><small><span class="on">${T('в сети')}</span><span class="wr">${T('печатает')}<u></u><u></u><u></u></span></small></div><span class="ava">${src(c.photo) ? `<img src="${src(c.photo)}" alt="">` : esc(ini)}</span></div>
      <div class="tgb"><span class="day">${T('Сегодня')}</span><p class="me"><span>${esc(ask)}</span><time>9:41 ${i('<path d="M2 13l4 4L15 7M11 16l1 1L22 7"/>')}</time></p><p class="re"><span>${esc(reply)}</span><time>9:42</time></p></div>
      <div class="tgi"><span class="gl rnd">${i('<path d="M20 11l-8.500 8.500a5 5 0 01-7-7L13 4a3.300 3.300 0 014.700 4.700l-8.500 8.500a1.700 1.700 0 01-2.400-2.400L14 7.500"/>')}</span><div class="fld gl"><span class="ph0">${T('Сообщение')}</span><span class="txt"></span>${i('<path d="M20.500 12.500A8.500 8.500 0 1111.500 3.500c0 5 4 9 9 9zM11.500 3.500l9 9"/>', ' class="stk"')}</div><span class="snd rnd gl">${i('<path d="M12 19V5M6 11l6-6 6 6"/>')}</span><span class="mic gl rnd">${i('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"/>')}</span></div>
      <div class="kb">${KEYS.map(r => `<div>${[...r].map(k => `<i data-k="${k}">${k}</i>`).join('')}</div>`).join('')}<div><i class="sp" data-k=" ">${T('Пробел')}</i></div></div></div><div class="isl"></div></div>`;
  };

  // Меню каталога CloudGadgets, собрано по макету из Figma
  const ICO = ['M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 2 2 2 1-3-1-5 1-8z', 'M8 3h8v18H8zM11 18h2', 'M8 8h8v8H8zM9 8l1-5h4l1 5M9 16l1 5h4l1-5', 'M3 6h18v12H3z', 'M5 5h14v10H5zM2 19h20', 'M6 4h9a4 4 0 010 8H6zM9 12l1 9h3v-9', 'M4 15v-3a8 8 0 0116 0v3M4 14h3v6H4zM17 14h3v6h-3z', 'M7 8h10a5 5 0 014 9c-2 2-4-2-5-2H8c-1 0-3 4-5 2a5 5 0 014-9zM8 10v4M6 12h4', 'M3 8h18v9h-6l-2-2h-2l-2 2H3z', 'M9 10h6v4H9zM9 10L5 6M15 10l4-4M9 14l-4 4M15 14l4 4M3 5h5M16 5h5M3 19h5M16 19h5'];
  const CATS = ['Новинки/популярное', 'Смартфоны', 'Умные часы', 'Планшеты', 'ПК и\u00a0ноутбуки', 'Техника Dyson', 'Аксессуары', 'Игровые приставки', 'Шлемы виртуальной реальности', 'Квадрокоптеры'];
  const COLS = [['iPhone', 'iPhone 17 Pro Max', 'iPhone 17 Pro', 'iPhone 17 Air', 'iPhone 16 Pro Max'], ['iPad', 'iPad Pro', 'iPad Air', 'iPad Mini'], ['AirPods', 'AirPods Max', 'AirPods Pro 3', 'AirPods 4'], ['Apple Watch', 'Watch Series 11', 'Watch Ultra 3', 'Watch SE 3'], ['Macbook', 'Macbook Pro M4 Max', 'Macbook Pro M4', 'Macbook Air M4']];
  const megamenu = `<div class="mm"><ul class="mm-l">${CATS.map((c, n) => `<li><svg viewBox="0 0 24 24"><path d="${ICO[n]}"/></svg>${c}</li>`).join('')}</ul><div class="mm-c"><p class="mm-t"><svg viewBox="0 0 24 24"><path d="${ICO[0]}"/></svg>Новинки/популярное</p>${COLS.map(([h, ...l]) => `<div><b>${h}</b>${l.map(x => `<span>${x}</span>`).join('')}</div>`).join('')}</div><div class="mm-b"><span>Apple</span><span>dyson</span><span>Playstation</span><span>Xiaomi</span></div></div>`;

  const blocks = {
    laptop: b => { const own = src(b.page) && !b.page.endsWith('cg-page.webp'); return `<div class="w">${h2(b)}${b.text ? `<p class="lead">${rich(b.text)}</p>` : ''}<div class="lapbox${own ? ' long' : ''}"><div class="lap" role="img" aria-label="${own ? T('Ноутбук: страница прокручивается сверху вниз') : T('Ноутбук с сайтом CloudGadgets: главная прокручивается, затем открывается меню каталога')}"><div class="lid"><div class="scr" aria-hidden="true"><div class="pg">${img(src(b.page) ? b.page : 'img/cg-page.webp', '', false)}</div>${own ? '' : `<span class="catx">Каталог<i></i></span>${megamenu}<svg class="cur" viewBox="0 0 24 24"><path d="M5 2l14 11-6.500.8L16.500 21l-3 1.300-3.200-7.200L5 19.500z" fill="#fff" stroke="#14171f" stroke-width="1.300" stroke-linejoin="round"/></svg>`}</div></div><div class="deck"></div></div><button type="button" class="pause" data-act="pause"><span class="st">${T('Пауза')}</span><span class="go">${T('Запустить')}</span></button></div></div>`; },
    lost: () => `<div class="w lost"><figure class="set" style="--set:#ff8a3d">${img(ART.menu, T('Меню CloudGadgets на двух телефонах'), false)}</figure><div><h1>${T('Такой страницы нет')}</h1><p class="lead">${T('Ссылка устарела или в ней опечатка. Все кейсы собраны на главной.')}</p><div class="cta"><a class="btn" href="#cases">${T('Смотреть работы')}</a></div></div></div>`,
    hero: (b, x) => (heroes[x.v] || heroes.listing)(b, x),
    cases: (b, x) => (casesBy[x.v] || casesBy.any)(b, (b.items || []).filter(i => i.on !== false)),
    metrics: b => `<div class="w">${h2(b)}<ul class="nums">${(b.items || []).map(i => `<li><strong>${esc(i.value)}</strong><span>${esc(i.label)}</span></li>`).join('')}</ul>${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}</div>`,
    skills: b => `<div class="w split">${h2(b)}<div class="skills">${(b.items || []).map(i => `<div><h3>${esc(i.name)}</h3><p>${rich(i.text)}</p></div>`).join('')}</div></div>`,
    about: (b, x) => src(b.photo) ? `<div class="w bio"><figure>${img(b.photo, x.s.contacts.name)}</figure><div>${h2(b)}${String(b.text ?? '').split(/\n\n+/).map((p, n) => `<p class="${n ? 'how' : 'lead'}">${rich(p)}</p>`).join('')}</div></div>` : `<div class="w split">${h2(b)}<p class="lead">${rich(b.text)}</p>${x.v === 'window' ? `<div class="prop">${img(b.art ?? ART.desk, 'CloudGadgets: карточка товара на планшете и каталог на телефоне')}</div>` : ''}</div>`,
    text: b => `<div class="w split">${h2(b)}<p class="lead">${rich(b.text)}</p></div>`,
    quote: (b, x) => b.text ? `<div class="w"><blockquote><p>${rich(b.text)}</p><footer>${esc(b.author)}${b.role ? `, ${esc(b.role)}` : ''}</footer></blockquote></div>` : x.edit ? `<div class="w"><p class="empty">Здесь будет отзыв. Вставьте настоящую цитату заказчика и имя. Пустой блок на сайте не показывается.</p></div>` : '',
    contact: (b, x) => { const c = x.s.contacts; const inner = `<h2>${rich(b.title)}</h2><p class="lead">${rich(b.text)}</p>${cta(x)}<p class="handles"><a href="${tg(c)}" target="_blank" rel="noopener">@${esc(nick(c))}</a><button type="button" class="copy" data-act="copy" data-copy="@${esc(nick(c))}" aria-live="polite">${T('Скопировать ник')}</button>${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}</p>`; return x.v === 'listing' ? `<div class="w"><div class="offer"><figure class="set" style="--set:${hex(b.color, '#8cc8ff')}">${chat(b, c)}</figure><div class="end">${inner}</div></div></div>` : `<div class="w end">${inner}</div>`; },
    caseHero: b => `<div class="w chero"><a class="back" href="#cases">${T('Все работы')}</a><h1>${rich(b.title)}</h1><div class="cols"><p class="lead">${rich(b.text)}</p>${dl(b.specs)}</div>${b.link ? `<a class="more" href="${href(b.link)}"${ext(b.link)}>${esc(b.linkText || b.link)}</a>` : ''}${src(b.art) && !src(b.image) ? `<figure class="set solo" style="--set:${hex(b.color, '#ff8a3d')}">${img(b.art, plain(b.title), false)}</figure>` : src(b.art) ? `<figure class="set duo" style="--set:${hex(b.color, '#ff8a3d')}">${img(b.image, plain(b.title), false)}${img(b.art, '', false)}</figure>` : `<figure>${img(b.image, plain(b.title), false)}</figure>`}</div>`,
    gallery: (b, x) => { const it = (b.items || []).filter(i => src(i.src)); return `<div class="w">${h2(b)}${it.length ? `<div class="shots">${it.map(i => `<figure><div class="pic">${img(i.src, i.caption)}</div><figcaption>${esc(i.caption)}</figcaption></figure>`).join('')}</div>` : x.edit ? '<p class="empty">Добавьте изображения в настройках блока.</p>' : ''}</div>`; },
    problem: b => `<div class="w">${h2(b)}<div class="cols"><p class="lead">${rich(b.text)}</p><ul class="pains">${lines(b.list).map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>${src(b.image) ? `<figure>${img(b.image, b.caption)}<figcaption>${esc(b.caption)}</figcaption></figure>` : ''}${(b.notes || []).length ? `<ul class="finds">${b.notes.map(n => `<li>${img(n.src, '')}<p><b>${esc(n.mark)}</b>${esc(n.text)}</p></li>`).join('')}</ul>` : ''}</div>`,
    next: (b, x) => `<div class="w"><a class="nextc" href="${href(b.item.link)}" style="--set:${set(b.item, b.n)}"><span class="nx"><small>${T('Следующий кейс')}</small><strong>${esc(b.item.name)}</strong><span>${esc(b.item.title)}</span></span>${img(b.item.art, '')}</a></div>`,
    grids: b => { const m = (b.items || MODES).filter(i => src(i.image)); return `<div class="w">${h2(b)}<p class="lead">${rich(b.text)}</p>${m.length ? `<div class="demo"><div class="views" role="group" aria-label="${T('Вид каталога')}">${m.map((i, n) => `<button type="button" data-act="mode" data-n="${n}" aria-pressed="${!n}">${esc(i.name)}</button>`).join('')}</div>
      <div class="modes">${m.map((i, n) => `<figure${n ? ' inert' : ' class="cur0"'}><div class="pic">${src(i.small) ? `<img class="nar" src="${src(i.small)}"${dim(i.small)} alt="${T('Каталог, вид')} ${LANG === 'en' ? esc(i.name) : `«${esc(i.name)}»`}, ${T('на телефоне и планшете')}" loading="lazy">` : ''}<img class="${src(i.small) ? 'wid' : ''}" src="${src(i.image)}"${dim(i.image)} alt="${T('Каталог, вид')} ${LANG === 'en' ? esc(i.name) : `«${esc(i.name)}»`}, ${T('на компьютере и телефоне')}" loading="lazy"></div><figcaption>${esc(i.text)}</figcaption></figure>`).join('')}</div></div>` : ''}</div>`; },
    steps: b => `<div class="w">${h2(b)}<div class="steps">${(b.items || []).map(i => `<div class="step"><div><h3>${esc(i.name)}</h3><p>${rich(i.text)}</p></div>${src(i.image) ? `<div class="pic">${img(i.image, i.name)}</div>` : ''}</div>`).join('')}</div></div>`,
    compare: (b, x) => src(b.before) && src(b.after) ? `<div class="w">${h2(b)}<div class="cmp" style="--p:50%"><div class="brw"><div class="ba">${img(b.after, T('После редизайна'), false)}<div class="was">${img(b.before, T('До редизайна'), false)}</div><span class="lb l">${T('До')}</span><span class="lb r">${T('После')}</span><i></i></div></div><input type="range" min="0" max="100" value="50" data-act="cmp" aria-label="${T('Сравнить до и после')}"></div></div>` : x.edit ? `<div class="w">${h2(b)}<p class="empty">Добавьте два изображения: до и после.</p></div>` : ''
  };

  function lum(hex) {
    const n = parseInt(hex.slice(1), 16), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255);
  }
  const onAccent = hex => 1.05 / (lum(hex) + .05) >= 4.4 ? '#ffffff' : '#1a0d08';

  function render(s, o = {}) {
    const meta = VARIANTS.find(v => v.id === (o.variant || s.variant)) || VARIANTS[0];
    const x = { s, v: meta.id, edit: !!o.edit };
    const theme = [o.theme, s.theme?.[meta.id], meta.theme].find(t => t === 'light' || t === 'dark');
    const acc = /^#[0-9a-f]{6}$/i.test(s.accent?.[meta.id] || '') ? s.accent[meta.id] : meta.accent;
    const page = Object.hasOwn(s.pages, o.page || '') ? o.page : 'home';
    const c = s.contacts;
    const list = s.pages[page].filter(b => b.on || o.showHidden);
    // На странице кейса перед контактами: ссылка на следующий, по кругу
    const works = (s.pages.home.find(b => b.type === 'cases' && b.on)?.items || []).filter(i => i.on !== false && /^#/.test(i.link || ''));
    const at = works.findIndex(i => i.link === '#' + page);
    if (at > -1 && works.length > 1 && !o.edit) { const n = (at + 1) % works.length, c = list.findIndex(b => b.type === 'contact'); list.splice(c < 0 ? list.length : c, 0, { id: 'next', type: 'next', on: true, bg: 'base', pad: 's', item: works[n], n }); }
    const has = t => s.pages.home.find(b => b.type === t && b.on);
    const nav = [['cases', T('Работы')], ['about', T('О себе')], ['contact', T('Контакты')]].map(([t, n]) => has(t) ? `<a href="#${esc(has(t).id)}">${n}</a>` : '').join('');
    const body = list.map(b => {
      const html = Object.hasOwn(blocks, b.type) ? blocks[b.type](b, x) : '';
      return html ? `<section class="b b-${esc(b.type)}" ${o.edit ? 'data-id' : 'id'}="${esc(b.id)}" data-bg="${esc(b.bg || 'base')}" data-pad="${esc(b.pad || 'm')}"${b.on ? '' : ' data-off'}>${html}</section>` : '';
    }).join('');
    return `<div class="site v-${meta.id}" data-t="${theme}" style="--acc:${acc};--onacc:${onAccent(acc)};--k:${+s.radius || 0};--fs:${+s.scale || 1}"><div class="page">
      <button type="button" class="skip" data-act="skip">${T('К содержанию')}</button><header class="nav"><div class="w"><a class="logo" href="#">${esc(c.name)}</a><nav aria-label="${T('Разделы')}" id="menu">${nav}</nav>${root.ROOT ? `<a class="ib lang" href="${LANG === 'en' ? '/' : '/en/'}${page === 'home' || page === '404' ? '' : page + '/'}" hreflang="${LANG === 'en' ? 'ru' : 'en'}" lang="${LANG === 'en' ? 'ru' : 'en'}" aria-label="${LANG === 'en' ? 'RU, русская версия' : 'EN, English version'}">${LANG === 'en' ? 'RU' : 'EN'}</a>` : ''}<button type="button" class="ib tt" data-act="theme" aria-label="${T(theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M20 14.500A8.500 8.500 0 019.500 4a8.500 8.500 0 1010.500 10.500z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/></g></svg></button><a class="navcta" href="${tg(c)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4L3 11.300l6.200 2.200M21 4l-3.300 15.500-8.500-6M21 4L9.200 13.500v6l3.300-3.700"/></svg><span>Telegram</span></a><button type="button" class="burger" data-act="menu" aria-expanded="false" aria-controls="menu" aria-label="${T('Меню')}"><i></i></button></div></header>
      <main tabindex="-1">${body}</main><footer class="foot"><div class="w"><span>${esc(c.name)}${c.nameLat ? ` (${esc(c.nameLat)})` : ''}</span><span>${esc(c.role)}</span><span>${T('Обновлено')}: ${esc(s.updated)}</span></div></footer></div></div>`;
  }

  // Поведение внутри страницы: одно делегирование на контейнер.
  function bind(host, on = {}) {
    const swap = on.swap || (fn => fn()); // на живом сайте смена состояния анимируется
    const still = () => { const m = document.documentElement.dataset.motion; return m ? m === 'off' : matchMedia('(prefers-reduced-motion:reduce)').matches; };
    const menu = (nav, open) => { nav.classList.toggle('open', open); nav.querySelector('.burger').setAttribute('aria-expanded', open); };
    const press = btn => btn.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === btn));
    host.addEventListener('click', e => {
      const opened = host.querySelector('.nav.open'); if (opened && !e.target.closest('.burger, .tt')) menu(opened, false);
      const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT') return;
      const site = b.closest('.site'), a = b.dataset.act;
      if (a === 'theme') { const t = site.dataset.t === 'dark' ? 'light' : 'dark'; swap(() => { site.dataset.t = t; b.setAttribute('aria-label', T(t === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему')); on.theme?.(t); }, 'theme', b); }
      if (a === 'skip') { const m = site.querySelector('main'); m.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' }); }
      if (a === 'menu') menu(b.closest('.nav'), !b.closest('.nav').classList.contains('open'));
      if (a === 'copy') { const say = t => { b.textContent = t; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = T('Скопировать ник'); delete b.dataset.ok; }, 2200); }; (navigator.clipboard?.writeText(b.dataset.copy) ?? Promise.reject()).then(() => { b.dataset.ok = '1'; say(T('Скопировано')); }, () => say(T('Не вышло, скопируйте вручную'))); }
      if (a === 'thumb') { press(b); const f = b.closest('.gal').querySelector('figure'), s = f.querySelector('.shot'), own = !b.dataset.src; f.classList.toggle('flatshot', !own); s.hidden = own; s.replaceChildren(); if (!own) { const im = new Image(); im.src = b.dataset.src; im.alt = b.dataset.alt; s.append(im); } }
      if (a === 'filter') swap(() => { press(b); b.closest('.shop').querySelectorAll('.card').forEach(c => { c.hidden = !!b.dataset.tag && !c.dataset.tags.split('|').includes(b.dataset.tag); }); }, 'filter', b);
      if (a === 'view') swap(() => { press(b); b.closest('.shop').querySelector('.cards').dataset.view = b.dataset.view; }, 'view', b);
      if (a === 'pause') b.parentElement.classList.toggle(still() ? 'on' : 'off'); // при выключенных в системе анимациях запуск только по кнопке
      if (a === 'mode') { press(b); b.closest('.demo').querySelectorAll('.modes figure').forEach((f, n) => { const cur = n === +b.dataset.n; f.classList.toggle('cur0', cur); f.inert = !cur; }); }
    });
    host.addEventListener('keydown', e => { const n = host.querySelector('.nav.open'); if (e.key === 'Escape' && n) { menu(n, false); n.querySelector('.burger').focus(); } });
    host.addEventListener('input', e => { if (e.target.dataset?.act === 'cmp') e.target.closest('.cmp').style.setProperty('--p', e.target.value + '%'); });
  }

  const api = { VARIANTS, ART, render, bind, esc, plain };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Site = api;
})(typeof window !== 'undefined' ? window : globalThis);
