// =====================================================
// Thai Phrases — interaction logic
// =====================================================

(function () {
  'use strict';

  // -------- Constants --------
  const BADGES = new Set(['essential', 'useful', 'emergency']);
  const FAV_CATEGORY = '__favorites__';

  // -------- Favorites (localStorage-backed) --------
  const favorites = (function () {
    const KEY = 'thai-phrases:favorites';
    let set = new Set();

    try {
      const raw = localStorage.getItem(KEY);
      if (raw) set = new Set(JSON.parse(raw));
    } catch (e) { /* storage unavailable or corrupt — start empty */ }

    function save() {
      try { localStorage.setItem(KEY, JSON.stringify([...set])); } catch (e) { /* ignore */ }
    }
    function id(categoryKey, item) { return categoryKey + '|' + item.thai; }
    function has(categoryKey, item) { return set.has(id(categoryKey, item)); }
    function toggle(categoryKey, item) {
      const k = id(categoryKey, item);
      if (set.has(k)) set.delete(k); else set.add(k);
      save();
      return set.has(k);
    }
    function count() { return set.size; }

    return { has, toggle, count };
  })();

  // -------- Speech (text-to-speech) --------
  const speech = (function () {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    const supported = !!synth && typeof window.SpeechSynthesisUtterance === 'function';
    let thaiVoice = null;
    let current = null;

    function pickVoice() {
      if (!supported) return;
      const voices = synth.getVoices() || [];
      thaiVoice =
        voices.find((v) => /^th([-_]|$)/i.test(v.lang)) ||
        voices.find((v) => /thai/i.test(v.name)) ||
        null;
    }

    if (supported) {
      pickVoice();
      // Voices often load asynchronously
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', pickVoice);
      } else {
        synth.onvoiceschanged = pickVoice;
      }
    }

    function speak(text, handlers) {
      if (!supported || !text) return false;
      synth.cancel(); // stop anything in flight
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'th-TH';
      if (thaiVoice) u.voice = thaiVoice;
      u.rate = 0.9;
      u.pitch = 1;
      if (handlers) {
        u.onstart = handlers.onstart || null;
        u.onend = handlers.onend || null;
        u.onerror = handlers.onend || null;
      }
      current = u;
      synth.speak(u);
      return true;
    }

    function stop() {
      if (supported) synth.cancel();
      current = null;
    }

    return { supported, speak, stop };
  })();

  // -------- State --------
  const state = {
    currentCategory: 'greetings',
    flashcardOpen: false,
    deck: [],
    deckPos: 0,
    openedFromPos: 0,
    favsDirty: false,
    revealed: false,
    lastFocusedEl: null
  };

  // -------- DOM refs --------
  const $ = (sel) => document.querySelector(sel);
  const categoriesEl = $('#categories');
  const phraseListEl = $('#phraseList');
  const flashcardEl  = $('#flashcard');
  const fcCategoryEl = $('#fcCategory');
  const fcCounterEl  = $('#fcCounter');
  const fcEnglishEl  = $('#fcEnglish');
  const fcThaiEl     = $('#fcThai');
  const fcPronEl     = $('#fcPron');
  const fcTipEl      = $('#fcTip');
  const fcStageEl    = $('#fcStage');
  const fcAudioEl    = $('#fcAudio');
  const fcFavEl      = $('#fcFav');
  const closeBtn     = $('#closeBtn');
  const prevBtn      = $('#prevBtn');
  const nextBtn      = $('#nextBtn');
  const searchInput  = $('#searchInput');
  const searchClear  = $('#searchClear');

  // -------- Render: category nav --------
  function renderCategories() {
    const inner = document.createElement('div');
    inner.className = 'categories__inner';

    // Favorites pseudo-category (always first)
    const favBtn = document.createElement('button');
    favBtn.className = 'category-btn category-btn--fav';
    favBtn.dataset.category = FAV_CATEGORY;
    favBtn.innerHTML =
      `<span class="category-btn__icon" aria-hidden="true">★</span>Saved` +
      `<span class="category-btn__count" id="favCount"></span>`;
    if (state.currentCategory === FAV_CATEGORY) favBtn.classList.add('is-active');
    favBtn.addEventListener('click', () => setCategory(FAV_CATEGORY));
    inner.appendChild(favBtn);

    Object.entries(PHRASES).forEach(([key, cat]) => {
      const btn = document.createElement('button');
      btn.className = 'category-btn';
      btn.dataset.category = key;
      btn.innerHTML = `<span class="category-btn__icon">${cat.icon}</span>${cat.name}`;
      if (key === state.currentCategory) btn.classList.add('is-active');
      btn.addEventListener('click', () => setCategory(key));
      inner.appendChild(btn);
    });

    categoriesEl.innerHTML = '';
    categoriesEl.appendChild(inner);
    updateFavCount();
  }

  function updateFavCount() {
    const el = $('#favCount');
    if (!el) return;
    const n = favorites.count();
    el.textContent = n ? String(n) : '';
  }

  function setCategory(key) {
    state.currentCategory = key;
    if (searchInput) { searchInput.value = ''; updateClearBtn(); }
    document.querySelectorAll('.category-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.category === key);
    });
    renderPhraseList();
  }

  // -------- Data helpers --------
  function normalize(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function deckFromCategory(key) {
    return PHRASES[key].items.map((item) => ({ categoryKey: key, item }));
  }

  function allEntries() {
    const out = [];
    Object.keys(PHRASES).forEach((key) => {
      PHRASES[key].items.forEach((item) => out.push({ categoryKey: key, item }));
    });
    return out;
  }

  function favEntries() {
    return allEntries().filter((e) => favorites.has(e.categoryKey, e.item));
  }

  function deckForCurrent() {
    return state.currentCategory === FAV_CATEGORY
      ? favEntries()
      : deckFromCategory(state.currentCategory);
  }

  // -------- Render: phrase list --------
  function makeRow(entry, deck, pos, showCat) {
    const item = entry.item;
    const row = document.createElement('div');
    row.className = 'phrase-row';
    row.tabIndex = 0;
    row.setAttribute('role', 'button');
    row.setAttribute('aria-label', `Open flashcard: ${item.english}`);

    const badge = BADGES.has(item.badge) ? item.badge : null;
    const badgeHtml = badge
      ? `<span class="phrase-row__badge phrase-row__badge--${badge}">${escapeHtml(badge)}</span>`
      : '';

    const cat = PHRASES[entry.categoryKey];
    const catHtml = showCat
      ? `<div class="phrase-row__cat"><span aria-hidden="true">${cat.icon}</span>${escapeHtml(cat.name)}</div>`
      : '';

    const faved = favorites.has(entry.categoryKey, item);
    row.innerHTML = `
      <div class="phrase-row__main">
        <div class="phrase-row__english">${escapeHtml(item.english)}${badgeHtml}</div>
        <div class="phrase-row__pron">${escapeHtml(item.pron)}</div>
        ${catHtml}
      </div>
      <div class="phrase-row__thai">${escapeHtml(item.thai)}</div>
      <button class="phrase-row__fav${faved ? ' is-faved' : ''}" type="button"
              aria-label="${faved ? 'Remove from favorites' : 'Save to favorites'}" aria-pressed="${faved}">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 18.5 6.2 21.6l1.1-6.5L2.6 9.5l6.5-.9z"/>
        </svg>
      </button>
    `;

    const open = () => openFlashcard(deck, pos);
    row.addEventListener('click', open);
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });

    const favBtn = row.querySelector('.phrase-row__fav');
    favBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const nowFaved = favorites.toggle(entry.categoryKey, item);
      favBtn.classList.toggle('is-faved', nowFaved);
      favBtn.setAttribute('aria-pressed', String(nowFaved));
      favBtn.setAttribute('aria-label', nowFaved ? 'Remove from favorites' : 'Save to favorites');
      updateFavCount();
      // If we're viewing the Saved list, drop the row when un-favorited
      if (state.currentCategory === FAV_CATEGORY && !searchActive() && !nowFaved) renderPhraseList();
    });
    favBtn.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') e.stopPropagation(); });

    return row;
  }

  function renderRows(deck, showCat) {
    phraseListEl.innerHTML = '';
    if (!deck.length) {
      const empty = document.createElement('p');
      empty.className = 'phrase-empty';
      empty.innerHTML = state.currentCategory === FAV_CATEGORY && !searchActive()
        ? 'No saved phrases yet. Tap the <strong>★ star</strong> on any phrase to save it here.'
        : 'No phrases match <strong>that search</strong>. Try another word.';
      phraseListEl.appendChild(empty);
      return;
    }
    deck.forEach((entry, pos) => phraseListEl.appendChild(makeRow(entry, deck, pos, showCat)));
  }

  function searchActive() {
    return !!(searchInput && searchInput.value.trim());
  }

  function renderPhraseList() {
    renderRows(deckForCurrent(), state.currentCategory === FAV_CATEGORY);
  }

  // Re-render whichever list view is currently active (search vs category/favorites)
  function refreshList() {
    if (searchActive()) renderSearchResults(searchInput.value.trim());
    else renderPhraseList();
  }

  function renderSearchResults(query) {
    const nq = normalize(query);
    const matches = allEntries().filter(({ item }) =>
      normalize(item.english).includes(nq) ||
      normalize(item.pron).includes(nq) ||
      item.thai.includes(query)
    );
    renderRows(matches, true);
  }

  function updateClearBtn() {
    if (!searchClear) return;
    searchClear.hidden = searchInput.value.length === 0;
  }

  function handleSearch() {
    const q = searchInput.value.trim();
    updateClearBtn();
    if (q === '') {
      document.querySelectorAll('.category-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.category === state.currentCategory);
      });
      renderPhraseList();
    } else {
      document.querySelectorAll('.category-btn').forEach((b) => b.classList.remove('is-active'));
      renderSearchResults(q);
    }
  }

  // -------- Flashcard --------
  function openFlashcard(deck, pos) {
    state.flashcardOpen = true;
    state.deck = deck;
    state.deckPos = pos;
    state.openedFromPos = pos;
    state.favsDirty = false;
    state.revealed = false;
    state.lastFocusedEl = document.activeElement;
    flashcardEl.hidden = false;
    document.body.style.overflow = 'hidden';
    updateFlashcard();
    // focus stage for keyboard nav once it's painted
    requestAnimationFrame(() => fcStageEl.focus());
  }

  function closeFlashcard() {
    state.flashcardOpen = false;
    flashcardEl.hidden = true;
    flashcardEl.classList.remove('is-revealed');
    fcAudioEl.classList.remove('is-speaking');
    speech.stop();
    document.body.style.overflow = '';

    if (state.favsDirty) {
      // a favorite changed in the card — rebuild the list, then focus the matching row
      const pos = state.openedFromPos;
      refreshList();
      const rows = phraseListEl.querySelectorAll('.phrase-row');
      const target = rows[Math.min(pos, rows.length - 1)];
      if (target) target.focus();
    } else if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === 'function') {
      // nothing changed — restore focus to the exact triggering row
      state.lastFocusedEl.focus();
    }
    state.lastFocusedEl = null;
    state.favsDirty = false;
  }

  // Focusable controls inside the flashcard, in DOM order
  function getFlashcardFocusables() {
    return Array.from(
      flashcardEl.querySelectorAll(
        'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);
  }

  function updateFlashcard() {
    const entry = state.deck[state.deckPos];
    if (!entry) return;
    const cat = PHRASES[entry.categoryKey];
    const item = entry.item;

    fcCategoryEl.textContent = cat.name;
    fcCounterEl.textContent = `${state.deckPos + 1} / ${state.deck.length}`;
    fcEnglishEl.textContent = item.english;
    fcThaiEl.textContent = item.thai;
    fcPronEl.textContent = item.pron;
    fcTipEl.textContent = item.tip || '';

    // reset reveal state
    state.revealed = false;
    flashcardEl.classList.remove('is-revealed');
    fcAudioEl.classList.remove('is-speaking');
    speech.stop();

    // reflect favorite state
    const faved = favorites.has(entry.categoryKey, item);
    fcFavEl.classList.toggle('is-faved', faved);
    fcFavEl.setAttribute('aria-pressed', String(faved));
    fcFavEl.setAttribute('aria-label', faved ? 'Remove from favorites' : 'Save to favorites');

    // disable nav at boundaries
    prevBtn.disabled = state.deckPos === 0;
    nextBtn.disabled = state.deckPos === state.deck.length - 1;
  }

  function toggleReveal() {
    state.revealed = !state.revealed;
    flashcardEl.classList.toggle('is-revealed', state.revealed);
  }

  function currentItem() {
    const entry = state.deck[state.deckPos];
    return entry ? entry.item : null;
  }

  function playCurrentAudio() {
    const item = currentItem();
    if (!item) return;
    speech.speak(item.thai, {
      onstart: () => fcAudioEl.classList.add('is-speaking'),
      onend: () => fcAudioEl.classList.remove('is-speaking')
    });
  }

  function nextPhrase() {
    if (state.deckPos < state.deck.length - 1) {
      state.deckPos++;
      updateFlashcard();
    }
  }

  function prevPhrase() {
    if (state.deckPos > 0) {
      state.deckPos--;
      updateFlashcard();
    }
  }

  // -------- Wire flashcard controls --------
  fcStageEl.addEventListener('click', toggleReveal);
  fcAudioEl.addEventListener('click', (e) => { e.stopPropagation(); playCurrentAudio(); });
  fcFavEl.addEventListener('click', (e) => {
    e.stopPropagation();
    const entry = state.deck[state.deckPos];
    if (!entry) return;
    const nowFaved = favorites.toggle(entry.categoryKey, entry.item);
    fcFavEl.classList.toggle('is-faved', nowFaved);
    fcFavEl.setAttribute('aria-pressed', String(nowFaved));
    fcFavEl.setAttribute('aria-label', nowFaved ? 'Remove from favorites' : 'Save to favorites');
    updateFavCount();
    state.favsDirty = true;
  });
  closeBtn.addEventListener('click', closeFlashcard);
  prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prevPhrase(); });
  nextBtn.addEventListener('click', (e) => { e.stopPropagation(); nextPhrase(); });

  // -------- Keyboard --------
  document.addEventListener('keydown', (e) => {
    if (!state.flashcardOpen) return;

    // Trap Tab within the flashcard dialog
    if (e.key === 'Tab') {
      const focusables = getFlashcardFocusables();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !flashcardEl.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !flashcardEl.contains(active))) {
        e.preventDefault();
        first.focus();
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        closeFlashcard();
        break;
      case 'ArrowRight':
        e.preventDefault();
        nextPhrase();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        prevPhrase();
        break;
      case ' ':
      case 'Enter':
        // only handle if focus is on stage or body, not nav buttons
        if (e.target === fcStageEl || e.target === document.body) {
          e.preventDefault();
          toggleReveal();
        }
        break;
      case 'p':
      case 'P':
        if (speech.supported) {
          e.preventDefault();
          playCurrentAudio();
        }
        break;
    }
  });

  // -------- Utils --------
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // -------- Wire search --------
  if (searchInput) {
    searchInput.addEventListener('input', handleSearch);
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchInput.value) {
        e.stopPropagation();
        searchInput.value = '';
        handleSearch();
      }
    });
  }
  if (searchClear) {
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      handleSearch();
      searchInput.focus();
    });
  }

  // -------- Init --------
  if (speech.supported) fcAudioEl.hidden = false;
  renderCategories();
  renderPhraseList();
})();
