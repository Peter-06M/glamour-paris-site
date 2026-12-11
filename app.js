'use strict';

if (new URLSearchParams(location.search).get('static') === '1') {
  document.documentElement.classList.add('static-preview');
}

const products = {
  '01': {name: 'Гель для душа', volume: '250 мл', price: '790 ₽', role: 'Для очищения кожи тела в душе.'},
  '02': {name: 'Молочко для тела', volume: '200 мл', price: '1 090 ₽', role: 'Для ухода за кожей тела.'},
  '03': {name: 'Масло для тела', volume: '100 мл', price: '1 290 ₽', role: 'Масло для ухода за кожей тела.'},
  '04': {name: 'Крем для рук', volume: '50 мл', price: '590 ₽', role: 'Крем для ухода за кожей рук.'}
};

const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
function closeMenu() {
  header.classList.remove('menu-open');
  menuButton.setAttribute('aria-expanded', 'false');
}
menuButton.addEventListener('click', () => {
  const isOpen = header.classList.toggle('menu-open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
document.querySelectorAll('#navigation a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('menu-open')) {
    closeMenu();
    menuButton.focus();
  }
});
document.addEventListener('click', event => { if (!header.contains(event.target)) closeMenu(); });
window.matchMedia('(min-width: 701px)').addEventListener('change', closeMenu);

const dialog = document.querySelector('#product-dialog');
let previousHash = '#hero';
let opener = null;
function syncProduct() {
  const match = location.hash.match(/^#product-(\d{2})$/);
  const id = match && match[1];
  const product = products[id];
  if (!product || !/^\d{2}$/.test(id)) {
    if (dialog.open) dialog.close();
    document.body.style.overflow = '';
    return;
  }
  document.querySelector('#dialog-number').textContent = `GLAMOUR PARIS / №${id}`;
  document.querySelector('#dialog-title').textContent = product.name;
  const image = document.querySelector('#dialog-image');
  image.src = document.querySelector(`.product-link[href="#product-${id}"] img`).src;
  document.querySelector(".bag-status").textContent = "";
  image.alt = `Эскиз упаковки: №${id}, ${product.name.toLowerCase()}`;
  document.querySelector('#dialog-role').textContent = product.role;
  document.querySelector('#dialog-volume').textContent = product.volume;
  document.querySelector('#dialog-price').textContent = product.price;
  if (!dialog.open) dialog.showModal();
  document.body.style.overflow = 'hidden';
}
document.querySelectorAll('a[href^="#product-"]').forEach(link => link.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  opener = link;
  previousHash = /^#product-/.test(location.hash) ? '#collection' : location.hash || '#hero';
  closeMenu();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  syncProduct();
}));
function dismissProduct(toCollection = false) {
  history.replaceState(null, '', toCollection ? '#collection' : previousHash);
  dialog.close();
  document.body.style.overflow = '';
  if (toCollection) {
    const target = document.querySelector('#collection');
    target.scrollIntoView({behavior: 'instant'});
    const first = target.querySelector('a');
    first.focus({preventScroll:true});
  } else if (opener?.isConnected) {
    opener.focus({preventScroll:true});
  }
}
document.querySelector('.close-dialog').addEventListener('click', () => dismissProduct());
document.querySelector('.return-collection').addEventListener('click', () => dismissProduct(true));
dialog.addEventListener('cancel', event => { event.preventDefault(); dismissProduct(); });
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismissProduct();
});
window.addEventListener('hashchange', syncProduct);
syncProduct();

// Navigation background and one-time section transitions.
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 24);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

if ('IntersectionObserver' in window) {
  const sections = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      sections.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('.product-card, .pillar').forEach(section => sections.observe(section));
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const staticPreview = document.documentElement.classList.contains('static-preview');

if (!staticPreview) {
  const manifest = document.querySelector('.manifest');
  const letters = [];
  const reading = document.createElement('span');
  reading.className = 'sr-only';
  reading.textContent = manifest.textContent;
  const display = document.createElement('span');
  display.setAttribute('aria-hidden', 'true');
  display.append(...manifest.childNodes);
  manifest.append(reading, display);
  const walker = document.createTreeWalker(display, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('ru', {granularity:'grapheme'}) : null;
  for (const node of nodes) {
    const fragment = document.createDocumentFragment();
    for (const text of node.textContent.match(/\s+|\S+/g) || []) {
      if (!text.trim()) { fragment.append(text); continue; }
      const word = document.createElement('span');
      word.className = 'manifest-word';
      const graphemes = segmenter ? [...segmenter.segment(text)].map(part => part.segment) : Array.from(text);
      for (const grapheme of graphemes) {
        const letter = document.createElement('span');
        letter.className = 'manifest-letter';
        letter.textContent = grapheme;
        letters.push(letter);
        word.append(letter);
      }
      fragment.append(word);
    }
    node.replaceWith(fragment);
  }
  const highlights = [...display.querySelectorAll('.manifest-accent')].map(element => ({
    element, indices:[...element.querySelectorAll('.manifest-letter')].map(letter => letters.indexOf(letter))
  }));
  let manifestFrame = 0;
  let manifestProgress = 0;
  let manifestTime = 0;
  function paintManifest(now) {
    const rect = manifest.getBoundingClientRect();
    const target = reducedMotion.matches ? 1 :
      Math.max(0, Math.min(1, (innerHeight * .8 - rect.top) / (rect.height + innerHeight * .3)));
    const dt = manifestTime ? Math.min(now - manifestTime, 64) : 16;
    manifestTime = now;
    manifestProgress = reducedMotion.matches ? 1 :
      manifestProgress + (target - manifestProgress) * (1 - Math.exp(-dt / 120));
    if (Math.abs(target - manifestProgress) < .0001) manifestProgress = target;
    const edge = manifestProgress * (letters.length + 7);
    const amounts = letters.map((letter, index) => {
      const t = Math.max(0, Math.min(1, (edge - index) / 7));
      const amount = t * t * (3 - 2 * t);
      letter.style.color = 'rgb(' + [131,117,114].map((c,i) =>
        Math.round(c + ([18,16,16][i] - c) * amount)).join(',') + ')';
      return amount;
    });
    for (const {element, indices} of highlights) {
      const amount = indices.reduce((sum,index) => sum + amounts[index], 0) / indices.length;
      element.style.backgroundColor = 'rgba(220,197,250,' + amount + ')';
    }
    if (manifestProgress !== target) manifestFrame = requestAnimationFrame(paintManifest);
    else { manifestFrame = 0; manifestTime = 0; }
  }
  function queueManifest() {
    if (!manifestFrame) manifestFrame = requestAnimationFrame(paintManifest);
  }
  window.addEventListener('scroll', queueManifest, {passive:true});
  window.addEventListener('resize', queueManifest);
  reducedMotion.addEventListener('change', queueManifest);
  queueManifest();

  const banner = document.querySelector('.offer-banner');
  const wordmark = document.querySelector('.footer-wordmark');
  const footerToggle = document.querySelector('.footer-motion-toggle');
  const bannerToggle = document.querySelector('.banner-toggle');
  let bannerPaused = false;
  bannerToggle.addEventListener('click', () => {
    bannerPaused = !bannerPaused;
    bannerToggle.setAttribute('aria-pressed', String(bannerPaused));
    bannerToggle.setAttribute('aria-label', bannerPaused ? 'Продолжить анимацию фона' : 'Пауза анимации фона');
    bannerToggle.textContent = bannerPaused ? '▶' : 'Ⅱ';
    updateDecorativeMotion();
  });
  let bannerVisible = false;
  let footerVisible = false;
  let footerPaused = false;

  const tracks = [...wordmark.querySelectorAll('.marquee-track')];
  let segmentWidth = 0;
  let phase = 0;
  let marqueeFrame = 0;
  let marqueeTime = 0;
  function measureMarquee() {
    segmentWidth = tracks[0].firstElementChild.getBoundingClientRect().width;
    const textWidth = segmentWidth - parseFloat(getComputedStyle(tracks[0].firstElementChild).paddingRight);
    wordmark.style.setProperty('--marquee-origin', ((wordmark.clientWidth - textWidth) / 2 - segmentWidth) + 'px');
    wordmark.style.setProperty('--marquee-shift', (phase * segmentWidth) + 'px');
  }
  function tickMarquee(now) {
    const dt = marqueeTime ? Math.min(now - marqueeTime, 80) : 0;
    marqueeTime = now;
    phase = (phase + dt / 22000) % 1;
    wordmark.style.setProperty('--marquee-shift', (phase * segmentWidth) + 'px');
    marqueeFrame = requestAnimationFrame(tickMarquee);
  }
  function syncMarquee(play) {
    if (play && !marqueeFrame) marqueeFrame = requestAnimationFrame(tickMarquee);
    if (!play) {
      cancelAnimationFrame(marqueeFrame);
      marqueeFrame = 0;
      marqueeTime = 0;
    }
  }
  new ResizeObserver(measureMarquee).observe(wordmark);
  document.fonts.ready.then(measureMarquee);
  measureMarquee();

  function updateDecorativeMotion() {
    const canPlay = !reducedMotion.matches && !document.hidden && !dialog.open;
    banner.classList.toggle('is-active', canPlay && bannerVisible && !bannerPaused);
    wordmark.classList.toggle('is-playing', canPlay && footerVisible && !footerPaused);
    syncMarquee(canPlay && footerVisible && !footerPaused);
    footerToggle.hidden = bannerToggle.hidden = reducedMotion.matches;
  }

  if ('IntersectionObserver' in window) {
    const decorative = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === wordmark) footerVisible = entry.isIntersecting;
        else bannerVisible = entry.isIntersecting;
      }
      updateDecorativeMotion();
    });
    decorative.observe(wordmark);
    decorative.observe(banner);

    footerToggle.addEventListener('click', () => {
      footerPaused = !footerPaused;
      footerToggle.setAttribute('aria-pressed', String(footerPaused));
      footerToggle.title = footerPaused ? 'Продолжить анимацию логотипа' : 'Пауза анимации логотипа';
      footerToggle.setAttribute('aria-label', footerToggle.title);
      footerToggle.firstElementChild.textContent = footerPaused ? '▶' : 'Ⅱ';
      updateDecorativeMotion();
    });
    document.addEventListener('visibilitychange', updateDecorativeMotion);
    reducedMotion.addEventListener('change', updateDecorativeMotion);
    new MutationObserver(updateDecorativeMotion).observe(dialog, { attributes: true, attributeFilter: ['open'] });
    updateDecorativeMotion();
  }
}

// Both header tools use the same four product cards as the collection.
const toolsDialog = document.querySelector('#tools-dialog');
const searchField = toolsDialog.querySelector('input');
const list = toolsDialog.querySelector('.tools-list');
const toolsNote = toolsDialog.querySelector('.tools-note');
const bagKey = 'glamour-paris-demo-bag-1';
let bag = {};
try {
  const stored = JSON.parse(localStorage.getItem(bagKey)) || {};
  for (const id of Object.keys(products)) {
    if (Number.isSafeInteger(stored[id]) && stored[id] > 0) bag[id] = stored[id];
  }
} catch { /* The demo also works with tab-local storage only. */ }
function saveBag() {
  try { localStorage.setItem(bagKey, JSON.stringify(bag)); } catch {}
}
function renderTools() {
  const searching = !searchField.hidden;
  const query = searchField.value.trim().toLocaleLowerCase('ru');
  list.replaceChildren();
  for (const [id, product] of Object.entries(products)) {
    if (searching ? !(`№${id} ${product.name}`.toLowerCase().includes(query)) : !bag[id]) continue;
    const source = document.querySelector(`.product-link[href="#product-${id}"]`);
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = source.hash;
    link.append(source.querySelector('img').cloneNode(), document.createTextNode(product.name + (searching ? ' №' + id : ' × ' + bag[id])));
    link.addEventListener('click', event => {
      event.preventDefault();
      toolsDialog.close();
      source.click();
      opener = document.querySelector(searching ? '.search-open' : '.bag-open');
    });
    item.append(link);
    if (!searching) {
      const remove = document.createElement('button');
      remove.className = 'remove-item';
      remove.textContent = '−';
      remove.setAttribute('aria-label', 'Убрать одну единицу — ' + product.name);
      remove.onclick = () => {
        if (--bag[id] === 0) delete bag[id];
        saveBag();
        renderTools();
        (list.querySelector('.remove-item') || toolsDialog.querySelector('.tools-close')).focus();
      };
      item.append(remove);
    }
    list.append(item);
  }
  toolsNote.textContent = searching ? (list.children.length ? '' : 'Средства с таким названием или номером нет.') :
    (list.children.length ? 'Демонстрационная подборка. Продажи не осуществляются.' : 'Сумка пуста. Добавьте средство из его карточки.');
}
function openTools(searching) {
  closeMenu();
  searchField.hidden = !searching;
  searchField.value = '';
  toolsDialog.querySelector('h2').textContent = searching ? 'Поиск по коллекции' : 'Демосумка';
  renderTools();
  toolsDialog.showModal();
  (searching ? searchField : toolsDialog.querySelector('.tools-close')).focus();
}
document.querySelector('.add-item').onclick = () => {
  const id = location.hash.slice(-2);
  bag[id] = (bag[id] || 0) + 1;
  saveBag();
  document.querySelector('.bag-status').textContent = `В демосумке: ${bag[id]} шт.`;
};
document.querySelector('.search-open').onclick = () => openTools(true);
document.querySelector('.bag-open').onclick = () => openTools(false);
toolsDialog.querySelector('.tools-close').onclick = () => toolsDialog.close();
searchField.addEventListener('input', renderTools);
