const address = document.querySelector('#address');
const page = document.querySelector('#page');
const tabsHost = document.querySelector('.tab');
const tabTitle = document.querySelector('#tab-title');
let tabs = [{ url: 'orbit://home', title: 'New tab', view: null }];
let activeTab = 0;
function destination(value) {
  const text = value.trim();
  if (!text) return '';
  if (text.startsWith('orbit://')) return text;
  if (/^[a-zA-Z][a-zA-Z\d+.-]*:\/\//.test(text)) return text;
  if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(text)) return `https://${text}`;
  return `https://www.google.com/search?q=${encodeURIComponent(text)}`;
}
function renderHome() {
  page.innerHTML = `<div class="hero"><div class="hero-mark">&#10022;</div><p class="eyebrow">A little space for the web</p><h1>Where to<br><span>next?</span></h1><div id="search-form" class="search-box"><span>&#9906;</span><input id="search" placeholder="Search the web or enter an address" aria-label="Search the web or enter an address" autocomplete="off"><button aria-label="Search">&#8594;</button></div><div class="shortcuts"><button class="shortcut" data-url="https://www.wikipedia.org"><span class="shortcut-icon wiki">W</span><span>Wikipedia</span></button><button class="shortcut" data-url="https://www.youtube.com"><span class="shortcut-icon tube">&#9654;</span><span>YouTube</span></button><button class="shortcut" data-url="https://github.com"><span class="shortcut-icon git">&#8962;</span><span>GitHub</span></button><button class="shortcut" data-url="https://www.google.com"><span class="shortcut-icon google">G</span><span>Google</span></button></div></div><footer><span>Made for exploring</span><span>&#10022; &nbsp; Orbit Browser</span></footer>`;
  const searchForm = document.querySelector('#search-form');
  const searchInput = document.querySelector('#search');
  const searchButton = searchForm.querySelector('button');
  const submitSearch = () => {
    const query = searchInput.value.trim();
    if (!query) { searchInput.focus(); return; }
    navigate(query);
  };
  searchButton.type = 'button';
  searchButton.addEventListener('click', submitSearch);
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); submitSearch(); }
  });
  document.querySelectorAll('.shortcut').forEach(b => b.addEventListener('click', () => navigate(b.dataset.url)));
}
function renderTabs() {
  tabsHost.innerHTML = tabs.map((tab, i) => `<button class="tab-choice ${i === activeTab ? 'active' : ''}" data-tab="${i}" title="${tab.title}"><span class="tab-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2.5 14.8 9.2 21.5 12l-6.7 2.8L12 21.5l-2.8-6.7L2.5 12l6.7-2.8L12 2.5Z"/></svg></span><span class="tab-label">${tab.title}</span>${tabs.length > 1 ? `<span class="tab-close" data-close="${i}" aria-label="Close tab"><svg viewBox="0 0 16 16"><path d="m4 4 8 8M12 4l-8 8"/></svg></span>` : ''}</button>`).join('') + '<button class="tab-add" id="tab-add" aria-label="New tab">+</button>';
  tabsHost.querySelectorAll('.tab-choice').forEach(b => b.addEventListener('click', e => { if (!e.target.closest('[data-close]')) { activeTab = Number(b.dataset.tab); showTab(); } }));
  tabsHost.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); closeTab(Number(b.dataset.close)); }));
  document.querySelector('#tab-add').addEventListener('click', newTab);
}
function loadWebview(url) {
  if (!window.orbitDesktop?.electron) { window.location.assign(url); return; }
  page.innerHTML = `<webview class="webview" src="${url}" allowpopups></webview>`;
  const view = page.querySelector('webview');
  tabs[activeTab].view = view;
  view.addEventListener('did-navigate', e => { if (activeTab < tabs.length && tabs[activeTab].view === view) { address.value = e.url; tabs[activeTab].url = e.url; } });
  view.addEventListener('page-title-updated', e => { const t = tabs.find(x => x.view === view); if (t) { t.title = e.title || new URL(t.url).hostname; tabTitle.textContent = t.title; renderTabs(); } });
  view.addEventListener('did-fail-load', e => { if (e.errorCode !== -3) page.innerHTML = `<div class="destination"><div class="destination-icon">!</div><p class="eyebrow">Could not load page</p><h2>${new URL(url).hostname}</h2><p>${e.errorDescription}</p><button class="retry-button">Try again</button></div>`; page.querySelector('.retry-button')?.addEventListener('click', () => loadWebview(url)); });
}
function showTab() {
  const tab = tabs[activeTab]; tabTitle.textContent = tab.title; address.value = tab.url; renderTabs();
  if (tab.url.startsWith('orbit://')) { tab.view = null; renderHome(); return; }
  loadWebview(tab.url);
}
function navigate(value) {
  const url = destination(value); if (!url) return;
  const title = url.startsWith('orbit://') ? 'New tab' : new URL(url).hostname.replace(/^www\./, '');
  tabs[activeTab] = { url, title, view: null }; showTab();
}
function newTab() { tabs.push({ url: 'orbit://home', title: 'New tab', view: null }); activeTab = tabs.length - 1; showTab(); document.querySelector('#search')?.focus(); }
function closeTab(index) {
  if (tabs.length === 1) tabs[0] = { url: 'orbit://home', title: 'New tab', view: null };
  else { tabs.splice(index, 1); if (activeTab >= tabs.length) activeTab = tabs.length - 1; else if (index < activeTab) activeTab--; }
  showTab();
}
document.querySelector('#address-form').addEventListener('submit', e => { e.preventDefault(); navigate(address.value); });
document.querySelector('#back').addEventListener('click', () => tabs[activeTab].view?.goBack());
document.querySelector('#forward').addEventListener('click', () => tabs[activeTab].view?.goForward());
document.querySelector('#reload').addEventListener('click', () => tabs[activeTab].view?.reload());
document.querySelector('#new-tab').addEventListener('click', newTab);
document.querySelector('#close-tab').addEventListener('click', () => closeTab(activeTab));
document.querySelector('#menu').addEventListener('click', newTab);
showTab();




