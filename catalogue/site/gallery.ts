/**
 * Runs after the gallery. Without it, covers link straight to previews and every theme still has its details and file.
 * Keep catalogue values in escaped HTML, outside this fixed script. The Worker allows only this script's hash.
 */
export const galleryScript = String.raw`
const one = (selector, root = document) => root.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const search = one('input[type=search]');
const clear = one('#clear');
const toggle = one('#toggle');
const types = all('#types input');
const fold = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const viewport = group => one('input[name=' + group + ']:checked').value;

const cards = all('.theme').map(card => {
  const kits = JSON.parse(card.dataset.kits);
  for (const kit of kits) kit.keywords = fold(kit.keywords);
  return { card, kits, link: one('a.cover', card), text: fold(card.dataset.search) };
});

// Show a matching kit on the card and open that same kit in the preview. Never reorder the themes.
function showCover({ link, match }, device) {
  const src = match?.[device] || match?.desktop;
  if (!link || !src) return;
  const img = one('img', link);
  const phone = src === match.phone;
  if (img.src !== src) {
    img.src = src;
    img.alt = match.name + ' home page on ' + (phone ? 'mobile' : 'desktop');
    img.classList.toggle('phone', phone);
  }
  link.href = match.styles[0]?.[device] || src;
}

function filter() {
  const words = fold(search.value).split(/\s+/).filter(Boolean);
  const selected = types.filter(t => t.checked).map(t => t.value);
  const device = viewport('gallery');
  let count = 0;
  for (const entry of cards) {
    // Theme tags also include the tags of every kit. Match kit keywords and site type on the same kit.
    const kitWords = words.filter(word => !entry.text.includes(word) || entry.kits.some(k => k.keywords.includes(word)));
    entry.match = entry.kits.find(k =>
      (!selected.length || k.types.some(type => selected.includes(type))) && kitWords.every(word => k.keywords.includes(word))
    );
    entry.card.hidden = !entry.match && (selected.length > 0 || kitWords.length > 0);
    if (!entry.card.hidden) {
      count++;
      showCover(entry, device);
    }
  }
  clear.hidden = !search.value;
  one('kbd').hidden = !clear.hidden;
  one('#heading').textContent = words.length || selected.length ? 'Results' : 'All themes';
  one('#count').textContent = '(' + count + ')';
  one('.themes').hidden = count === 0;
  one('#empty').hidden = count > 0;
  one('#types .reset').hidden = !selected.length;
  if (toggle) {
    const label = one('span', toggle);
    label.textContent = selected.length ? 'Filters (' + selected.length + ')' : 'Filters';
    label.classList.toggle('active', selected.length > 0);
  }
}

toggle?.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
});
search.oninput = filter;
types.forEach(t => t.onchange = filter);
for (const input of all('input[name=gallery]')) input.onchange = filter;
clear.onclick = () => {
  search.value = '';
  filter();
  search.focus();
};
one('#types .reset').onclick = () => {
  types.forEach(t => t.checked = false);
  types[0].focus();
  filter();
};
one('#empty .reset').onclick = () => {
  types.forEach(t => t.checked = false);
  clear.click();
};

const dialog = one('dialog');
const kit = one('#kit');
const style = one('#style');
const stage = one('.stage');
const picture = one('#picture');
const status = one('p', stage);
const details = one('#details');
let kits;

document.addEventListener('keydown', event => {
  if (dialog.open || event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.target === search) return;
  event.preventDefault();
  search.focus();
});

function showPicture() {
  const chosen = kits[kit.selectedIndex];
  const look = chosen.styles[style.selectedIndex];
  const src = look[viewport('preview')] || look.desktop || look.phone;
  const phone = src === look.phone;
  picture.hidden = true;
  status.textContent = 'Loading preview…';
  picture.classList.toggle('phone', phone);
  picture.alt = chosen.name + ' home page in ' + look.name + ' on ' + (phone ? 'mobile' : 'desktop');
  picture.src = src;
  stage.scrollTop = 0;
}
picture.onload = () => {
  status.textContent = '';
  picture.hidden = false;
};
picture.onerror = () => { status.textContent = 'This preview is unavailable.'; };
for (const input of all('input[name=preview]')) input.onchange = showPicture;
style.onchange = showPicture;
kit.onchange = () => {
  const choices = kits[kit.selectedIndex].styles;
  style.replaceChildren(...choices.map(s => new Option(s.name)));
  style.parentElement.hidden = choices.length < 2;
  showPicture();
};

for (const entry of cards) {
  const { card, link } = entry;
  const previews = entry.kits.filter(k => k.styles.length);
  if (!link || !previews.length || !dialog.showModal) continue;
  link.setAttribute('aria-haspopup', 'dialog');
  link.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    kits = previews;
    one('#preview-title').textContent = one('h2', card).textContent;
    one('#action').replaceChildren(one('.download', card).cloneNode(true));
    details.replaceChildren(one('summary', details), one('.info', card).cloneNode(true));
    details.open = matchMedia('(min-width: 900px)').matches;
    one('input[name=preview][value=' + viewport('gallery') + ']').checked = true;
    kit.replaceChildren(...kits.map(k => new Option(k.name)));
    kit.selectedIndex = Math.max(0, kits.indexOf(entry.match));
    kit.onchange();
    dialog.showModal();
  };
}
one('#close').onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
dialog.onclose = () => picture.removeAttribute('src');

document.documentElement.classList.add('js');
filter();
`;
